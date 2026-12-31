// Motor de sincronização: ouve as palavras cantadas e encaixa a letra da cifra em cima delas.
// 1) espectro mel do áudio (16 kHz); 2) rede neural de português diz a chance de cada sílaba a cada 80 ms;
// 3) percorre a letra inteira, podendo repetir, pular e esperar, e acha o caminho que melhor explica o que foi cantado.
const VS=16000,VF=512,VW=400,VP=160,VM=80,STEP=.08;
let MB=null;
function melBank(){
  if(MB)return MB;const hz=m=>m<15?m*200/3:1000*Math.exp((m-15)*Math.log(6.4)/27),mel=f=>f<1000?f*3/200:15+Math.log(f/1000)*27/Math.log(6.4),hi=mel(8000),pt=Array.from({length:VM+2},(_,i)=>hz(hi*i/(VM+1)));MB=[];
  for(let m=0;m<VM;m++){const[a,b,c]=[pt[m],pt[m+1],pt[m+2]],w=[];for(let k=0;k<=VF/2;k++){const f=k*VS/VF,v=Math.min((f-a)/(b-a),(c-f)/(c-b));if(v>0)w.push([k,v*2/(c-a)])}MB.push(w)}return MB}
function melSpec(x){
  const T=Math.floor(x.length/VP),N=VF,F=new Float32Array(VM*T),re=new Float64Array(N),im=new Float64Array(N),w=Array.from({length:VW},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(VW-1))),B=melBank(),pw=new Float64Array(N/2+1);
  const cs=[],sn=[];for(let l=2;l<=N;l<<=1){cs[l]=Math.cos(2*Math.PI/l);sn[l]=-Math.sin(2*Math.PI/l)}
  for(let t=0;t<T;t++){const o=t*VP+VP/2-VW/2;re.fill(0);im.fill(0);let p=x[Math.max(0,o-1)]||0;for(let i=0;i<VW;i++){const v=x[o+i]||0;re[i]=(v-.97*(i?p:v))*w[i];p=v}
    for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const a=re[i];re[i]=re[j];re[j]=a}}
    for(let l=2;l<=N;l<<=1){const h=l>>1;for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const a=i+k,b=a+h,tr=re[b]*cr-im[b]*ci,ti=re[b]*ci+im[b]*cr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;const n=cr*cs[l]-ci*sn[l];ci=cr*sn[l]+ci*cs[l];cr=n}}}
    for(let k=0;k<=N/2;k++)pw[k]=re[k]*re[k]+im[k]*im[k];for(let m=0;m<VM;m++){let s=0;for(const[k,v]of B[m])s+=v*pw[k];F[m*T+t]=Math.log(s+1.1920929e-7)}}
  for(let m=0;m<VM;m++){let u=0,q=0;for(let t=0;t<T;t++)u+=F[m*T+t];u/=T;for(let t=0;t<T;t++)q+=(F[m*T+t]-u)**2;q=Math.sqrt(q/(T-1))+1e-5;for(let t=0;t<T;t++)F[m*T+t]=(F[m*T+t]-u)/q}
  return{F,T}}
// roda a rede em janelas com sobra dos dois lados e junta
async function hearWords(x,sess,ort,step){
  const W=24*VS,O=3.2*VS,H=W-2*O,out=[],V=129;const total=Math.ceil(x.length/VS/STEP);const L=new Float32Array(total*V).fill(-20);
  for(let a=-O,k=0;a+O<x.length;a+=H,k++){const s=new Float32Array(W);const i0=Math.max(0,a);s.set(x.subarray(i0,Math.min(x.length,a+W)),i0-a);let e=0;for(const v of s)e+=v*v;if(e/W<1e-8)continue;
    const{F,T}=melSpec(s),r=await sess.run({audio_signal:new ort.Tensor('float32',F,[1,VM,T]),length:new ort.Tensor('int64',BigInt64Array.from([BigInt(T)]),[1])}),y=r.logprobs,n=y.dims[1];
    for(let j=0;j<n;j++){if(j<O/VS/STEP&&a>=0||j>=(O+H)/VS/STEP)continue;const g=Math.round(a/VS/STEP)+j;if(g>=0&&g<total)L.set(y.data.subarray(j*V,j*V+V),g*V)}
    step?.(Math.min(1,(a+O+H)/x.length));await new Promise(r=>setTimeout(r))}
  return{L,T:total,V}}
// ---- alinhador
const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// junta maiúsculas, acentos e pontuação: o que importa é a sílaba
function foldTokens(tok){const U=[],id=new Map(),m=new Int16Array(tok.length);tok.forEach((w,i)=>{const s=fold(w.replace(/▁/g,' '));if(!/^ ?[a-z]*$/.test(s)||s===''){m[i]=0;return}if(!id.has(s)){id.set(s,U.length+1);U.push(s)}m[i]=id.get(s)});return{U:['',...U],m}}
function foldPost(R,m,n){const{L,T,V}=R,P=new Float32Array(T*n);for(let t=0;t<T;t++){const a=new Float64Array(n);for(let k=0;k<V;k++)a[m[k]]+=Math.exp(L[t*V+k]);let mx=1e-9;for(let k=0;k<n;k++)mx=Math.max(mx,a[k]);for(let k=0;k<n;k++)P[t*n+k]=Math.log(Math.max(1e-9,a[k])/mx)}return P}
// letra de cada verso, limpa, guardando a coluna original de cada letra
function versos(out){const V=[];let big=true,sec='';out.forEach((l,n)=>{if(l.k!=='ln'){big=true;if(l.k==='sec')sec=l.t;return}const raw=l.seg.map(g=>g.t||'').join('');let s=' ',col=[0];for(let i=0;i<raw.length;i++){const c=fold(raw[i]);if(/^[a-z]$/.test(c)){s+=c;col.push(i)}else if(/[_\-'’`]/.test(raw[i]))continue;else if(s[s.length-1]!==' '){s+=' ';col.push(i)}}s=s.replace(/ $/,'');if(s.replace(/ /g,'').length<3)return;V.push({n,s,col,big,sec});big=false});return V}
// custos: φ = ouvir algo que não está na letra; pisos evitam que uma palavra mal ouvida derrube o verso
const VTOK="<unk> ▁d ▁e ra ▁p ▁a ▁c os nt es er ▁s ▁de ▁m as ão do ar ▁n qu is in or um ▁t re ▁o ia ▁co ▁f ▁um ta em ▁v ▁qu ent da ▁es ro en an ▁A al ▁E ic el to ▁que ei ara am ▁ a e o s r i n m t d u c l p . v g h b ã f , q á ç é A E z ê O ? j C S í P x M ó U N V T D B F Q I R õ ú ô L G J â à H É k y w W K Á Y Z X ü À Í Ó Ú Â Ô <blk>".split(' ');
const AQ={PHI:3,FL:-4,FLB:-3,JS:5,JL:11,SK:7};
const packW=R=>{const{U,m}=foldTokens(VTOK),P=foldPost(R,m,U.length);return{wT:R.T,w:Uint8Array.from(P,v=>Math.min(255,Math.round(-v*20)))}};
function align(R,out,o={}){
  const{PHI,FL,FLB,JS,JL,SK}={...AQ,...o},{U,m}=foldTokens(VTOK),nU=U.length,P=R.w?Float32Array.from(R.w,v=>-v/20):foldPost(R,m,nU),T=R.w?R.wT:R.T,V=versos(out),N=V.length;if(!N)return[];
  // estados: para cada verso, silêncios b[p] e sílabas (p, token)
  const st=[],B=[],E=[],inA=[];V.forEach((v,n)=>{const C=v.s.length,b=[],ends=Array.from({length:C+1},()=>[]);for(let p=0;p<=C;p++){b.push(st.length);st.push({n,p,u:0})}const arcs=[];for(let p=0;p<C;p++)for(let u=1;u<nU;u++)if(v.s.startsWith(U[u],p))arcs.push([p,u]);
    for(const[p,u]of arcs){const i=st.length;st.push({n,p,u,q:p+U[u].length});ends[p+U[u].length].push(i)}B.push(b);E.push(ends)});
  const S=st.length,pred=st.map((x,i)=>{const e=E[x.n][x.p],r=e.filter(j=>!x.u||st[j].u!==x.u);return Int32Array.from(x.u?[B[x.n][x.p],...r]:r)}),NEG=-1e9;
  let D=new Float64Array(S).fill(NEG),D2=new Float64Array(S);const bp=new Int32Array(S*T),G=new Float64Array(N+1).fill(NEG),gb=new Int32Array((N+1)*T).fill(-1),from=new Int16Array(N*T);G[0]=0; // G[n+1]: terminou o verso n e espera
  const jump=(a,b)=>b===a+1?0:V[b].big?JS+(b<=a?.4:0)+b*.004:(b>a&&b<=a+3?SK:JL);
  for(let t=0;t<T;t++){const o1=t*nU,bl=P[o1];
    // de onde cada verso pode começar
    const stx=new Float64Array(N);let g1=-1;for(let n=0;n<N;n++){let b=G[n],f=n;for(let k=0;k<=N;k++){if(G[k]<=NEG/2)continue;const c=G[k]-jump(k-1,n);if(c>b){b=c;f=k}}stx[n]=b;from[t*N+n]=f}
    for(let i=0;i<S;i++){const x=st[i],e=x.u?Math.max(FL,P[o1+x.u]):Math.max(FLB,bl)-.03;let b=D[i],k=i;const p=pred[i];for(let j=0;j<p.length;j++)if(D[p[j]]>b){b=D[p[j]];k=p[j]}if(x.u&&x.p===0&&stx[x.n]>b){b=stx[x.n];k=-2}D2[i]=b+e;bp[t*S+i]=k}
    // esperas entre versos
    for(let n=N;n>=0;n--){let b=G[n],k=-1;if(n>0){const C=V[n-1].s.length;for(const j of[B[n-1][C],...E[n-1][C]])if(D[j]>b){b=D[j];k=j}}G[n]=b+Math.max(bl,-PHI);gb[t*(N+1)+n]=k}
    [D,D2]=[D2,D]}
  // volta pelo melhor caminho
  let g=0;for(let n=0;n<=N;n++)if(G[n]>G[g])g=n;let t=T-1,cur=-1;const occ=[];let o0=null;for(let n=0;n<N;n++){const C=V[n].s.length;for(const j of E[n][C])if(D[j]>G[g]){G[g]=D[j];cur=j}}
  while(t>=0){if(cur<0){const k=gb[t*(N+1)+g];if(k>=0){cur=k}t--;continue}
    const x=st[cur];if(!o0||o0.v!==x.n)o0={v:x.n,ch:new Float64Array(V[x.n].s.length).fill(-1),e:0,f:0,t1:t*STEP};if(x.u){for(let q=x.p;q<x.q;q++)o0.ch[q]=t*STEP;o0.e+=Math.max(FL,P[t*nU+x.u])}o0.f++;
    const k=bp[t*S+cur];if(k===-2){occ.push(o0);o0=null;g=from[t*N+x.n];cur=-1;t--;continue}cur=k;t--}
  occ.reverse();return occ.map(q=>{const v=V[q.v];let last=q.t1;for(let i=q.ch.length-1;i>=0;i--){if(q.ch[i]<0)q.ch[i]=last;last=q.ch[i]}return{n:v.n,v:q.v,t0:q.ch[1]??q.ch[0],t1:q.t1,ch:Array.from(q.ch),col:v.col,s:v.s,conf:q.e/v.s.length}})}
if(typeof module!=='undefined')module.exports={melSpec,hearWords,align,packW,VTOK,versos,fold,foldTokens,STEP,VS};
