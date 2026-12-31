// Ouve o cavaquinho pelo microfone e diz se o acorde pedido soou. Nada é gravado nem enviado.
const EAR=(()=>{
  let m=null,want=null,cb=null,armed=true,run=0,low=1,floor=.002,mute=0;
  const N=8192;
  const unit=v=>{let a=0,n=0;for(const x of v)a+=x/12;for(let i=0;i<12;i++){v[i]-=a;n+=v[i]*v[i]}n=Math.sqrt(n)||1;return v.map(x=>x/n)};
  const tp=pcs=>{const v=Array(12).fill(0);pcs.forEach(p=>{v[p]+=1;v[(p+7)%12]+=.18;v[(p+4)%12]+=.06});return unit(v)};
  const RIV=[];for(let r=0;r<12;r++)for(const q of[[0,4,7],[0,3,7],[0,4,7,10],[0,3,7,10]])RIV.push(q.map(x=>(x+r)%12));
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),key=p=>[...new Set(p)].sort((a,b)=>a-b).join();
  // espectro -> nota mais provável de cada altura, só na região do cavaquinho
  function chroma(sp,sr,db){const v=Array(12).fill(0);for(let k=Math.ceil(250*N/sr);k<1500*N/sr;k++){const f=k*sr/N,x=69+12*Math.log2(f/440),d=x-Math.round(x);if(Math.abs(d)>.35)continue;const a=db?10**(sp[k]/20):sp[k];v[((Math.round(x)%12)+12)%12]+=Math.sqrt(a)*Math.exp(-d*d/.05)*(f<900?1:.6)}return unit(v)}
  function judge(c,pcs){const k=key(pcs),me=dot(c,tp([...new Set(pcs)]));let best=-1;for(const r of RIV){const kk=key(r);if(kk===k||r.every(x=>pcs.includes(x))||[...new Set(pcs)].every(x=>r.includes(x)))continue;best=Math.max(best,dot(c,tp(r)))}return{me,best,ok:me>.55&&me>best-.02}}
  function tick(){
    if(!m)return;const{an,t,s,sr}=m;an.getFloatTimeDomainData(t);let e=0;for(let i=t.length-2048;i<t.length;i++)e+=t[i]*t[i];e=Math.sqrt(e/2048);
    floor=e<floor?floor*.8+e*.2:floor*1.002;low=Math.min(low*1.04,e);if(e>Math.max(.004,low*1.6))armed=armed||performance.now()>m.free;
    if(!want||performance.now()<mute||!armed||e<Math.max(.004,floor*2.2)){run=0;return}
    an.getFloatFrequencyData(s);const j=judge(chroma(s,sr,1),want);run=j.ok?run+1:Math.max(0,run-1);
    if(run>=4){run=0;armed=false;low=e;m.free=performance.now()+350;cb&&cb()}
  }
  return{judge,chroma,on:()=>!!m,
    async start(){if(m)return;const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();
      const an=c.createAnalyser();an.fftSize=N;an.smoothingTimeConstant=0;c.createMediaStreamSource(st).connect(an);m={st,c,an,t:new Float32Array(N),s:new Float32Array(N/2),sr:c.sampleRate,free:0};m.tm=setInterval(tick,60)},
    stop(){if(!m)return;const x=m;m=null;want=null;clearInterval(x.tm);x.st.getTracks().forEach(t=>t.stop());x.c.close().catch(()=>{})},
    wait(pcs,f){want=pcs;cb=f;run=0},quiet(ms){mute=performance.now()+ms}};
})();
