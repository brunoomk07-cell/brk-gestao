// Escuta a gravação e descobre em que segundo cada acorde da cifra entra.
const SRA=11025,FN=4096,HOP=2048;
function fftMag(x,off,win,re,im){
  const N=FN;for(let i=0;i<N;i++){re[i]=(x[off+i]||0)*win[i];im[i]=0}
  for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}
  for(let l=2;l<=N;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;
    for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const n=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=n}}}
}
// energia de cada uma das 12 notas ao longo do tempo
async function chroma(x,step){
  const win=new Float32Array(FN),re=new Float32Array(FN),im=new Float32Array(FN),T=Math.max(1,Math.floor((x.length-FN)/HOP)),bin=[],out=[];
  for(let i=0;i<FN;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/FN);
  for(let k=1;k<FN/2;k++){const f=k*SRA/FN;if(f<75||f>1700)continue;const m=69+12*Math.log2(f/440),d=m-Math.round(m);bin.push([k,((Math.round(m)%12)+12)%12,Math.exp(-(d*d)/.06)])}
  for(let t=0;t<T;t++){fftMag(x,t*HOP,win,re,im);const c=new Float32Array(12);
    for(const[k,p,w]of bin)c[p]+=w*Math.log1p(30*Math.hypot(re[k],im[k])/FN*8);
    const mn=Math.min(...c);let n=0;for(let i=0;i<12;i++){c[i]-=mn;n+=c[i]*c[i]}n=Math.sqrt(n)||1;for(let i=0;i<12;i++)c[i]/=n;out.push(c);
    if(step&&t%60===0){step(t/T);await new Promise(r=>setTimeout(r))}}
  return out;
}
function tmpl(ch,sh){const v=new Float32Array(12),r=pc(ch)+sh;tones(ch).all.forEach((t,i)=>v[(r+t+24)%12]=i===0?1:t===7?.8:t===3||t===4?.9:.5);let n=0;for(const a of v)n+=a*a;n=Math.sqrt(n);return v.map(a=>a/n)}
// ch: acordes; w: duração relativa esperada; C: chroma. Devolve {t:[segundos], sh:mudança de tom}
async function alignCh(ch,w,C,step){
  const dt=HOP/SRA,T=C.length,N=ch.length,u=[...new Set(ch)],W=w.reduce((a,b)=>a+b,0);
  // tom da gravação: compara as notas da música inteira com as dos acordes
  const tot=new Float32Array(12);C.forEach(c=>c.forEach((v,i)=>tot[i]+=v));const mean=tot.reduce((a,b)=>a+b)/12;
  const sc=[];for(let sh=0;sh<12;sh++){const h=new Float32Array(12);ch.forEach((c,i)=>tmpl(c,sh).forEach((v,k)=>h[k]+=v*w[i]));const mh=h.reduce((a,b)=>a+b)/12;let a=0,b=0,d=0;for(let k=0;k<12;k++){a+=(h[k]-mh)*(tot[k]-mean);b+=(h[k]-mh)**2;d+=(tot[k]-mean)**2}sc.push({sh,s:a/Math.sqrt(b*d||1)+(sh===0?.04:0)})}
  const cand=sc.sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.sh);if(!cand.includes(0))cand.push(0);
  let best=null,k=0;const scales=[1,.8,.62,.48],tot2=cand.length*scales.length;
  for(const sh of cand){
    const tp=u.map(c=>tmpl(c,sh)),E=tp.map(v=>{const p=new Float64Array(T+1);for(let t=0;t<T;t++){let d=0;for(let i=0;i<12;i++)d+=v[i]*C[t][i];p[t+1]=p[t]+1-d}return p});
    const G=new Float64Array(T+1);for(let t=0;t<T;t++){let m=0;for(const p of E)m+=p[t+1]-p[t];G[t+1]=G[t]+m/E.length+.015}
    const id=ch.map(c=>u.indexOf(c));
    for(const sca of scales){
      if(step)step(k++/tot2);await new Promise(r=>setTimeout(r));
      const per=T*.96*sca/W;let prev=new Float64Array(T+1);for(let t=0;t<=T;t++)prev[t]=G[t];const bk=[];
      for(let n=0;n<N;n++){const cur=new Float64Array(T+1).fill(1e9),b=new Int32Array(T+1),ex=Math.max(3,w[n]*per),lo=Math.max(2,Math.floor(ex*.35)),hi=Math.ceil(ex*2.6),e=E[id[n]],pen=[];for(let d=lo;d<=hi;d++)pen[d]=.9*Math.log(d/ex)**2;
        for(let t=lo;t<=T;t++){let m=1e9,a=0;for(let d=lo;d<=hi&&d<=t;d++){const c=prev[t-d]+e[t]-e[t-d]+pen[d];if(c<m){m=c;a=d}}cur[t]=m;b[t]=a}
        bk.push(b);prev=cur}
      let m=1e9,at=T;for(let t=0;t<=T;t++){const c=prev[t]+G[T]-G[t];if(c<m){m=c;at=t}}
      if(sh)m+=T*.006;
      if(!best||m<best.m){const r=[];let t=at;for(let n=N-1;n>=0;n--){t-=bk[n][t];r[n]=t*dt+FN/SRA/2*.55}best={m,t:r,sh,end:at*dt,gain:(G[T]-m)/T}}
    }
  }
  return best;
}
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
if(typeof module!=='undefined')module.exports={chroma,alignCh,weights,SRA};
