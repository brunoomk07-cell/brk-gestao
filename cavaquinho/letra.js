// Tempo da letra, separado do tempo dos acordes.
// Cada verso começa na hora em que é cantado, e não quando o acorde dele entra: usa a posição de cada acorde em cima
// da sílaba para calcular em que segundo cai o começo do verso. Vale também para versos sem acorde próprio.
function lyricTimes(out,start,seq,end,voz){
  const at=[],L=[];let off=0;
  out.forEach((l,n)=>{if(l.k!=='ln')return;const raw=l.seg.map(g=>g.t||'').join(''),lead=raw.length-raw.trimStart().length,sung=/[\wÀ-ú]/.test(raw),cs=[];let col=0;
    l.seg.forEach(g=>{if(g.c!=null){at[g.c]=off+col;cs.push(g.c)}col+=Math.max((g.t||'').length,g.c!=null?2:0)});
    if(cs.length||L.length)L.push({n,o:off+(sung?lead:0),c0:cs.length?cs[0]:null,c1:cs.length?cs[cs.length-1]:null,sung,len:col});off+=Math.max(col,4)+5});
  const N=at.length,T=[],id=i=>seq?seq[i]:i;let i=0;
  while(i<start.length){if(id(i)<0){T.push({t:start[i],n:-1});i++;continue}
    let j=i;while(j+1<start.length&&id(j+1)===id(j)+1)j++;            // trecho tocado em ordem: do acorde a ao b
    const a=id(i),b=id(j),tm=c=>start[i+c-a],e=start[j+1]??end,rate=Math.min(.24,Math.max(.07,j>i?(tm(b)-tm(a))/Math.max(1,at[b]-at[a]):.14)),lo=i?start[i-1]+.35:0;
    for(let q=0;q<L.length;q++){const l=L[q];let own=l.c1!=null&&l.c1>=a&&l.c0<=b;
      if(l.c0==null){let p=q;while(p>=0&&L[p].c1==null)p--;own=p>=0&&L[p].c1>=a&&L[p].c1<=b}   // verso sem acorde: segue o anterior
      if(!own)continue;
      if(!l.sung){T.push({t:tm(Math.max(a,l.c0)),n:l.n,s:0});continue}
      if(l.c0!=null&&l.c0<a){T.push({t:tm(a),n:l.n});continue}
      let p=-1,s=-1;for(let c=a;c<=b;c++){if(at[c]<=l.o)p=c;else{s=c;break}}
      let t;if(p>=0&&s>=0)t=at[p]===l.o?tm(p):tm(p)+(l.o-at[p])/(at[s]-at[p])*(tm(s)-tm(p));else if(s>=0)t=Math.max(lo,tm(s)-Math.min(3.2,(at[s]-l.o)*rate));else t=tm(p)+Math.min((e-tm(p))*.8,(l.o-at[p])*rate);
      T.push({t,n:l.n,s:1})}
    i=j+1}
  T.sort((x,y)=>x.t-y.t);if(voz){const tx=x=>out[x.n].seg.map(g=>g.t||'').join('').replace(/\s+/g,' ').trim();snap(T,voz,tx);for(let k=1;k<T.length;k++)if(T[k].t<T[k-1].t+.25)T[k].t=T[k-1].t+.25}return T}
// Força da voz ao longo do tempo (um valor a cada VH segundos). Na gravação estéreo a voz fica no centro; na mono, usa só a faixa da voz.
const VN=1024,VHOP=512,VSR=11025,VH=VHOP/VSR;
async function voiceEnv(A,B){
  const N=VN,w=new Float32Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),re=new Float32Array(N),im=new Float32Array(N),k0=Math.ceil(250*N/VSR),k1=Math.floor(3600*N/VSR),T=Math.floor((A.length-N)/VHOP),F=[];
  const fft=()=>{for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let l=2;l<=N;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const n=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=n}}}};
  for(let t=0;t<T;t++){const o=t*VHOP;for(let i=0;i<N;i++){re[i]=(A[o+i]+B[o+i])/2*w[i];im[i]=(A[o+i]-B[o+i])/2*w[i]}fft();   // duas transformadas de uma vez: meio e lados
    const m=new Float32Array(k1-k0);for(let k=k0;k<k1;k++){const a=re[k],b=im[k],c=re[N-k],d=im[N-k],M=Math.hypot(a+c,b-d)/2,S=Math.hypot(b+d,c-a)/2;m[k-k0]=Math.max(0,M-1.2*S)}F.push(m);if(t%400===0)await new Promise(r=>setTimeout(r))}
  // o que dura (voz) passa; a pancada curta (percussão) cai no mínimo entre vizinhos
  const e=new Float32Array(T);for(let t=0;t<T;t++){const a=F[Math.max(0,t-1)],b=F[t],c=F[Math.min(T-1,t+1)];let s=0;for(let k=0;k<b.length;k++){const v=Math.min(a[k],b[k],c[k]);s+=v*v}e[t]=Math.log1p(Math.sqrt(s)*VQ)}
  return e}
const VQ=.6;
// Ajuste fino: versos iguais entram sempre do mesmo jeito, então junta todas as repetições e procura a entrada da voz
function snap(T,e,key=x=>x.n){
  const c=new Float64Array(e.length+1);for(let i=0;i<e.length;i++)c[i+1]=c[i]+e[i];const q=t=>Math.max(0,Math.min(e.length,Math.round(t/VH))),I=(a,b)=>{const x=q(a),y=q(b);return y>x?(c[y]-c[x])/(y-x):0},J=t=>I(t,t+.8)-I(t-.6,t);
  let sd=0;const mu=c[e.length]/e.length;for(const v of e)sd+=(v-mu)**2;sd=Math.sqrt(sd/e.length)||1;const G={};T.forEach(x=>x.n>=0&&x.s!==0&&(G[key(x)]??=[]).push(x));
  for(const k in G){const g=G[k];let b=-9,o=0;for(let d=-1.3;d<=.9;d+=.05){let s=0;for(const x of g)s+=J(x.t+d)/sd;s/=g.length;s-=.35*(d/.8)**2;if(s>b){b=s;o=d}}g.f=b;if(b>.45)for(const x of g){x.t+=o;x.v=1}}
}
if(typeof module!=='undefined')module.exports={lyricTimes,voiceEnv,snap,VH};
