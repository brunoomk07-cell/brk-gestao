// Escuta a gravação e descobre em que segundo cada acorde da cifra entra.
const DEF={OF0:0,OF1:0,BE0:5,BA:.5,PH:2,DW:1.1,HF:.1,LN:3,IN:14,ST:6,AN:9,QS:.74,QM:.66,QA:8,QB:12,QG:2.4,GA:.93,GE:2.2};
const SRA=11025,FN=4096,HOP=2048;
function fftMag(x,off,win,re,im){
  const N=FN;for(let i=0;i<N;i++){re[i]=(x[off+i]||0)*win[i];im[i]=0}
  for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}
  for(let l=2;l<=N;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;
    for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const n=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=n}}}
}
// energia de cada uma das 12 notas ao longo do tempo
function chromaer(){
  const win=new Float32Array(FN),re=new Float32Array(FN),im=new Float32Array(FN),bin=[],low=[];
  for(let i=0;i<FN;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/FN);
  for(let k=1;k<FN/2;k++){const f=k*SRA/FN;if(f<75||f>1700)continue;const m=69+12*Math.log2(f/440),d=m-Math.round(m);bin.push([k,((Math.round(m)%12)+12)%12,Math.exp(-(d*d)/.06)])}
  for(let k=1;k<FN/2;k++){const f=k*SRA/FN;if(f<58||f>250)continue;const m=69+12*Math.log2(f/440),d=m-Math.round(m);low.push([k,((Math.round(m)%12)+12)%12,Math.exp(-(d*d)/.08)])}
  return(x,t)=>{fftMag(x,t*HOP,win,re,im);const c=new Float32Array(24);
    for(const[k,p,w]of bin)c[p]+=w*Math.log1p(30*Math.hypot(re[k],im[k])/FN*8);
    for(const[k,p,w]of low)c[12+p]+=w*Math.log1p(30*Math.hypot(re[k],im[k])/FN*8);
    for(const z of[0,12]){let mn=1e9,n=0;for(let i=z;i<z+12;i++)mn=Math.min(mn,c[i]);for(let i=z;i<z+12;i++){c[i]-=mn;n+=c[i]*c[i]}n=Math.sqrt(n)||1;for(let i=z;i<z+12;i++)c[i]/=n}return c}}
async function chroma(x,step){
  const f=chromaer(),T=Math.max(1,Math.floor((x.length-FN)/HOP)),out=[];
  for(let t=0;t<T;t++){out.push(f(x,t));if(step&&t%60===0){step(t/T);await new Promise(r=>setTimeout(r))}}
  return out;
}
// força dos ataques, para achar a batida (um valor a cada 512 amostras)
async function onsets(x){
  const N=512,out=[];let p=null;const B=[[0,.02],[.02,.1],[.1,.35],[.35,1]];
  for(let o=0;o+1024<=x.length;o+=N){
    let lp=0,hp=0,z=0,l=0;for(let i=0;i<1024;i++){const v=x[o+i];l+=.08*(v-l);lp+=l*l;const h=v-l;z+=Math.abs(h-hp);hp=h}
    const e=[Math.log1p(lp*4),Math.log1p(z*.5)];out.push(p?Math.max(0,e[0]-p[0])*1.2+Math.max(0,e[1]-p[1]):0);p=e;if(o%(N*2000)===0)await new Promise(r=>setTimeout(r))}
  const m=out.map((v,i)=>{let s=0,n=0;for(let k=Math.max(0,i-20);k<Math.min(out.length,i+20);k++){s+=out[k];n++}return Math.max(0,v-s/n)});
  const sd=Math.sqrt(m.reduce((a,b)=>a+b*b,0)/m.length)||1;return m.map(v=>v/sd);
}
// batidas: escolhe o andamento perto do esperado e segue as variações
function beats(on,bpm){
  const f=SRA/512,cand=[];const lo=bpm?bpm*.9:62,hi=bpm?bpm*1.1:108;
  for(let b=lo;b<=hi;b+=.5){const P=60*f/b;let s=0;for(const[m,w]of[[1,1],[2,.8],[4,.6],[.5,.4]]){const d=Math.round(P*m);let c=0;for(let i=d;i<on.length;i++)c+=on[i]*on[i-d];s+=w*c/on.length}cand.push([s*(bpm?Math.exp(-(((b/bpm-1)/.06)**2)/2):Math.exp(-((Math.log2(b/82)/.45)**2)/2)),P])}
  const P=cand.sort((a,b)=>b[0]-a[0])[0][1],n=on.length,D=new Float64Array(n),bk=new Int32Array(n).fill(-1);
  for(let i=0;i<n;i++){let m=0,k=-1;for(let d=Math.round(P*.75);d<=Math.round(P*1.3);d++){if(i-d<0)break;const c=D[i-d]-60*Math.log(d/P)**2;if(c>m){m=c;k=i-d}}D[i]=on[i]+m;bk[i]=k}
  let e=n-1;for(let i=Math.max(0,n-Math.round(P));i<n;i++)if(D[i]>D[e])e=i;const r=[];while(e>=0){r.push(e/f);e=bk[e]}r.reverse();
  while(r.length&&r[0]>P/f*1.2)r.unshift(r[0]-P/f);return{b:r,p:P/f};
}
function tmpl(ch,sh){const v=new Float32Array(24),r=pc(ch)+sh,bs=split(ch).bass,b=(bs?pc(bs)+sh:r)+24;tones(ch).all.forEach((t,i)=>{const w=i===0?1:t===7?.8:t===3||t===4?.95:.55,n=(r+t+24)%12;v[n]+=w;v[(n+7)%12]+=w*.22;v[(n+4)%12]+=w*.08});
  v[12+b%12]+=1;v[12+(r+31)%12]+=.45;v[12+(r+24+(tones(ch).all.includes(3)?3:4))%12]+=.25;
  for(const z of[0,12]){let m=0,n=0;for(let k=z;k<z+12;k++)m+=v[k]/12;for(let k=z;k<z+12;k++){v[k]-=m;n+=v[k]*v[k]}n=Math.sqrt(n);for(let k=z;k<z+12;k++)v[k]/=n}return v}
// trechos em que a música pode recomeçar: seções, estrofes e versos
function blocks(P,LN,IN){const s=[],N=P.chords.length;let big=true,nm='';for(const l of P.out){if(l.k!=='ln'){big=true;if(l.k==='sec')nm=l.t;continue}const c=l.seg.filter(g=>g.c!=null);if(!c.length)continue;s.push({i:c[0].c,big,intro:/intro/i.test(nm)});big=false}
  // voltar no meio de um trecho é raro; voltar para a introdução, mais ainda
  const a=new Float64Array(N).fill(9),z=new Float64Array(N).fill(9),I=new Float64Array(N);s.forEach((x,k)=>{a[x.i]=x.big?0:LN;I[x.i]=x.intro?IN:0;const e=(s[k+1]?.i??N)-1;z[e]=!s[k+1]||s[k+1].big?0:LN});return{a,z,I}}
// Encaixe: percorre a música batida a batida, podendo repetir trechos e passar por partes sem cifra.
// Devolve {tl:[[segundo, índice do acorde]], sh, conf, bpm, bd:[tempos por acorde], end}
async function fit(P,x,C,o={}){
  const {OF0,OF1,BE0,BA,PH,DW,HF,LN,IN,ST,AN,GA,GE}={...DEF,...o};const ch=P.chords,N=ch.length,w0=o.w||weights(P),dt=HOP/SRA,{b:bt,p}=beats(o.on||await onsets(x),o.bpm),T=bt.length-1;if(T<16||N<2)return null;
  // notas de cada batida, descontando o que soa o tempo todo (voz, percussão)
  const avg=new Float32Array(24);C.forEach(c=>c.forEach((v,k)=>avg[k]+=v/C.length));
  const unit=(v,z)=>{let m=0,q=0;for(let k=z;k<z+12;k++)m+=v[k]/12;for(let k=z;k<z+12;k++){v[k]-=m;q+=v[k]*v[k]}q=Math.sqrt(q);for(let k=z;k<z+12;k++)v[k]/=q||1;return q};
  const Q=[];for(let t=0;t<T;t++){const v=new Float32Array(24);let n=0;const i0=Math.max(0,Math.round((bt[t]-OF0)/dt)),i1=Math.min(C.length-1,Math.max(i0,Math.round((bt[t+1]-OF1)/dt)));for(let i=i0;i<=i1;i++){for(let k=0;k<24;k++)v[k]+=C[i][k];n++}for(let k=0;k<24;k++)v[k]=v[k]/(n||1)-.55*avg[k];const q=unit(v,0);unit(v,12);Q.push(q>1e-4?v:null)}
  const VOC=[];for(let r=0;r<12;r++)for(const q of['','m','7'])VOC.push(tmpl(SH[r]+q,0));const BE=BE0,LV=Math.log(VOC.length),dot=(a,b)=>{let s=0;for(let k=0;k<12;k++)s+=a[k]*b[k]+BA*a[12+k]*b[12+k];return s};
  const Z=Q.map(q=>q?Math.log(VOC.reduce((s,v)=>s+Math.exp(BE*dot(v,q)),0)):0),{a:A,z:E,I:IT}=blocks(P,LN,IN);
  const run=(sh,m,ch=P.chords,ph=-1)=>{const DC=(d,w)=>{const a=Math.log(d/w)**2,b=Math.log(2*d/w)**2+HF;return DW*Math.min(a,b)},odd=s=>ph>=0&&(s&1)!==ph?PH:0;
    const u={};ch.forEach(c=>u[c]??=(()=>{const v=o.tp?.[c]||tmpl(c,sh),p=new Float64Array(T+1);for(let t=0;t<T;t++)p[t+1]=p[t]+(Q[t]?Z[t]-BE*dot(v,Q[t]):LV);return p})());
    const g=LV*GA,GI=GE,full=w0.reduce((x,y)=>x+y,0)*m/T,J=full>.75&&!o.part?14:full>.5?7:3.4,D=Array.from({length:T+1},()=>new Float64Array(N).fill(1e9)),B=Array.from({length:T+1},()=>new Int32Array(N)),F=Array.from({length:T+1},()=>new Int32Array(N)),bestE=new Float64Array(T+1).fill(1e9),be=new Int32Array(T+1).fill(-1),G=new Float64Array(T+1),gb=new Int32Array(T+1).fill(-1);
    G[0]=0;const an=new Map();for(const[t,i]of o.an||[]){let b=0;for(let k=0;k<=T;k++)if(Math.abs(bt[k]-t)<Math.abs(bt[b]-t))b=k;if(Math.abs(bt[b]-t)<1)an.set(b,i)}
    for(let t=0;t<=T;t++){
      if(t){G[t]=G[t-1]+g-(o.gb?o.gb[t-1]:0);gb[t]=-2;
        for(let i=0;i<N;i++){const w=Math.max(1,w0[i]*m),hi=Math.min(t,Math.ceil(w*2)+1),pr=u[ch[i]];let mn=1e9,d0=0,fr=0;
          for(let d=1;d<=hi;d++){const s=t-d;let e=i?D[s][i-1]:1e9,f=-1;const st=A[i];if(st<9){const j=bestE[s]+J+st+IT[i];if(j<e){e=j;f=-3}const q=G[s]+st*.6+(s<40?0:IT[i])+(i?1.5+Math.max(0,J-5)*.6+(s<40&&!o.part?ST:0):0);if(q<e){e=q;f=-4}}
            const c=e+pr[t]-pr[s]+DC(d,w)+(an.has(s)?(an.get(s)===i?-AN:AN):odd(s));if(c<mn){mn=c;d0=d;fr=f}}
          D[t][i]=mn;B[t][i]=d0;F[t][i]=fr;
          const q=mn+E[i];if(q<bestE[t]){bestE[t]=q;be[t]=i}}
        if(bestE[t]+GI<G[t]){G[t]=bestE[t]+GI;gb[t]=be[t]}}
    }
    // termina no fim de um trecho, no meio (música incompleta) ou em parte sem cifra
    let c=G[T],k=-1;for(let i=0;i<N;i++){const v=D[T][i]+(o.part?0:1.5);if(v<c){c=v;k=i}}
    return{c,k,D,B,F,be,gb,u,sh,m}};
  // tom: primeiro uma triagem pelo conjunto da música
  const tot=new Float32Array(12);Q.forEach(q=>q&&q.forEach((v,k)=>tot[k]+=v));const sc=[];for(let sh=0;sh<12;sh++){let s=0;for(let t=0;t<T;t++)if(Q[t]){let b=-9;for(const c of new Set(ch))b=Math.max(b,dot(tmpl(c,sh),Q[t]));s+=b}sc.push([s,sh])}
  const cand=o.sh!=null?[o.sh]:[...new Set([0,...sc.sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1])])];
  let R=null;for(const sh of cand)for(const m of o.m?[o.m]:[1,.5,2]){const r=run(sh,m);r.c+=sh?3:0;r.c+=m===1?0:3;if(!R||r.c<R.c)R=r;await new Promise(q=>setTimeout(q))}
  // compasso: as trocas caem quase sempre no mesmo lado da batida
  if(PH){const a=[0,1].map(ph=>run(R.sh,R.m,ch,ph));for(const m of[1,.5])if(m!==R.m)for(const ph of[0,1])a.push(run(R.sh,m,ch,ph));R=a.reduce((x,y)=>y.c<x.c?y:x);R.ph=a.indexOf(R)%2}
  // prova real: com os mesmos acordes embaralhados, o encaixe tem que ficar bem pior
  let nul=1e9;if(!o.fast)for(const st of[3,7]){const k=ch.map((_,i)=>ch[(i*st+st)%N]);if(new Set(k).size>1)nul=Math.min(nul,run(R.sh,R.m,k,R.ph??-1).c)}
  const S=[];let t=T,k=R.k;while(t>0){if(k===-1){const q=R.gb[t];if(q===-2)t--;else if(q>=0)k=q;else break;continue}
    const d=R.B[t][k],f=R.F[t][k];S.push([t-d,k,d]);t-=d;if(f===-1)k=k-1;else if(f===-3)k=R.be[t];else k=-1}
  S.reverse();let cost=0,n=0;for(const[s,i,d]of S){cost+=R.u[ch[i]][s+d]-R.u[ch[i]][s];n+=d}
  const bd=ch.map((_,i)=>{const v=S.filter(x=>x[1]===i).map(x=>x[2]).sort((a,b)=>a-b);return v.length?v[v.length>>1]:0});
  return{Q,S,T,p:60/p,tl:rests(S,bt),end:S.length?bt[S[S.length-1][0]+S[S.length-1][2]]:0,sh:R.sh,m:R.m,conf:n?1-cost/n/LV:0,gain:(nul-R.c)/T,ph:R.ph,q:Q.map(v=>v?Array.from(v,a=>String.fromCharCode(77+Math.round(Math.max(-1,Math.min(1,a))*12))).join(''):'').join(' '),b0:+bt[0].toFixed(2),fit:1-R.c/T/LV,cover:n/T,bpm:60/p,bd};
}
// linha do tempo com as esperas: -1 marca parte da gravação que não está na cifra
function rests(S,bt){const o=[];let e=0;S.forEach(([s,i,d])=>{if(s-e>=(e?12:5))o.push([e?+bt[e].toFixed(2):0,-1]);o.push([+bt[s].toFixed(2),i]);e=s+d});if(S.length&&bt.length-1-e>=12)o.push([+bt[e].toFixed(2),-1]);return o}
// quanto cada batida soa como as outras vezes do mesmo acorde NESTA gravação; o que não é da música destoa
function strange(P,r,W=20){
  const ch=P.chords,T=r.T,at=new Int32Array(T).fill(-1),dot=(a,b)=>{let s=0;for(let k=0;k<24;k++)s+=(k<12?1:.5)*a[k]*b[k];return s};for(const[s,i,d]of r.S)at.fill(i,s,s+d);
  const by={};for(let t=0;t<T;t++)if(at[t]>=0&&r.Q[t])(by[ch[at[t]]]??=[]).push(t);
  const own=new Float64Array(T).fill(NaN);for(const k in by)for(const t of by[k]){const m=new Float64Array(24);let n=0;for(const u of by[k])if(Math.abs(u-t)>W){n++;for(let z=0;z<24;z++)m[z]+=r.Q[u][z]}if(n>3)own[t]=dot(m,r.Q[t])/n}
  const sm=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){let s=0,n=0;for(let u=Math.max(0,t-6);u<=Math.min(T-1,t+6);u++)if(own[u]===own[u]&&(at[u]>=0)){s+=own[u];n++}if(n>4)sm[t]=s/n}
  const v=[...sm].filter(x=>x===x).sort((a,b)=>a-b);return{sm,med:v[v.length>>1]||0,lo:v[Math.floor(v.length*.25)]||0}}
// Autocorreção: refaz a análise de vários jeitos independentes, compara os resultados e fica com o que os outros mais confirmam.
// (repetir em cima do próprio resultado só reforça o erro; o que ajuda é ter opiniões diferentes, mais audições e as marcas da pessoa)
const VAR=[{},{OF0:-.05,OF1:.05},{BA:.8},{PH:1},{OF0:.05,OF1:0,PH:1.5},{BA:.3,DW:.8},{BE0:4,LN:4}];
async function refine(P,x,C,o={},step){
  const{QS,QM,QA,QB,QG}={...DEF,...o};
  o={...o,on:o.on||await onsets(x)};const r0=await fit(P,x,C,o);if(!r0||!r0.S.length)return r0;
  const R=[r0],N=o.n||VAR.length;for(let k=1;k<N;k++){step?.(k/N);const r=await fit(P,x,C,{...o,...VAR[k],fast:1,sh:r0.sh});if(r?.S.length)R.push(r)}
  // qual acorde da cifra cada análise pôs em cada batida
  const T=r0.T,L=R.map(r=>{const a=new Int16Array(T).fill(-1);for(const[s,i,d]of r.S)a.fill(i,s,s+d);return a}),ch=P.chords,A=R.map((_,a)=>{let s=0;for(let b=0;b<R.length;b++)if(b!==a)for(let t=0;t<T;t++){const p=L[a][t],q=L[b][t];s+=p===q?1:p>=0&&q>=0&&Math.abs(p-q)<2?.6:p>=0&&q>=0&&ch[p]===ch[q]?.3:0}return s/T/(R.length-1||1)});
  const k=A.indexOf(Math.max(...A));let b=R[k];b.gain=r0.gain;b.fit=r0.fit;b.agree=A[k];b.log=A.map(v=>v.toFixed(2)).join(' ')+' ->'+k;
  // trechos que não são da cifra (fala, solo, introdução de outra coisa): manda esperar e encaixa o resto de novo
  const gb=new Float64Array(T);let any=0;for(let p=0;p<3;p++){const w=strange(P,b),lim=w.med*QS;let i=0,nw=0;while(i<T){const lm=i<24?lim:w.med*QM;if(!(w.sm[i]<lm)){i++;continue}let j=i;while(j<T&&(w.sm[j]<lm||!(w.sm[j]===w.sm[j])))j++;if(j-i>=(i<24?QA:QB)){for(let u=Math.max(0,i<16?0:i-2);u<Math.min(T,j+2);u++){if(!gb[u])nw++;gb[u]=QG}}i=j}
    if(!nw)break;any+=nw;const c=await fit(P,x,C,{...o,...VAR[k],fast:1,sh:r0.sh,gb});if(!c?.S.length||c.cover<.3)break;b=c}
  b.gain=r0.gain;b.fit=r0.fit;b.agree=A[k];b.wait=any;
  // concordância por batida, para saber onde ainda há dúvida
  return b}
// duração de cada acorde, em tempos, pela posição na letra: um verso cantado dura 8 tempos (4 se for curto)
function weights(P){
  const w=P.chords.map(()=>4);
  for(const l of P.out){
    if(l.k!=='ln')continue;const s=l.seg.filter(g=>g.c!=null);if(!s.length)continue;
    const txt=l.seg.map(g=>g.t||'').join('').replace(/\s+/g,' ').trim().length,n=s.length;
    if(txt<4){s.forEach(g=>w[g.c]=n>4?2:4);continue}
    let T=txt<16?4:txt>46?16:8;while(T<n)T*=2;const u=T/n>=2?2:1,len=s.map(g=>Math.max(1,(g.t||'').length)),z=len.reduce((x,y)=>x+y,0);
    const b=len.map(x=>Math.max(u,Math.round(x/z*T/u)*u));let d=b.reduce((x,y)=>x+y,0)-T;
    while(d>0){const k=b.indexOf(Math.max(...b));if(b[k]<=u)break;b[k]-=u;d-=u}
    while(d<0){const k=b.indexOf(Math.min(...b));b[k]+=u;d+=u}
    s.forEach((g,k)=>w[g.c]=b[k]);
  }
  return w}
if(typeof module!=='undefined')module.exports={chroma,fit,weights,SRA};
