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
  // altura de uma nota só (autocorrelação), para o afinador e as escalas
  function pitch(t,sr){const n=4096,o=t.length-n;let r0=0;for(let i=0;i<n/2;i++)r0+=t[o+i]*t[o+i];if(r0<1e-7)return 0;const a=Math.floor(sr/1300),b=Math.ceil(sr/200),v=[];
    for(let l=a;l<=b;l++){let s=0,z=0;for(let i=0;i<n/2;i++){const x=t[o+i],y=t[o+i+l];s+=x*y;z+=x*x+y*y}v.push(z?2*s/z:0)}
    let mx=0;for(let i=1;i<v.length-1;i++)if(v[i]>v[i-1]&&v[i]>=v[i+1])mx=Math.max(mx,v[i]);if(mx<.8)return 0;for(let i=1;i<v.length-1;i++)if(v[i]>v[i-1]&&v[i]>=v[i+1]&&v[i]>mx*.93){const d=(v[i-1]-v[i+1])/(2*(v[i-1]-2*v[i]+v[i+1]));return sr/(a+i+d)}return 0}
  // medição fina: acha a nota e depois mede só a fundamental, comparando a fase dela em dois instantes (erro bem menor que 1 centésimo de semitom)
  let hw=null;
  function ph(t,o,n,f,sr){let a=0,b=0;const w=2*Math.PI*f/sr,c=Math.cos(w),s=Math.sin(w);let x=1,y=0;for(let i=0;i<n;i++){const v=t[o+i]*hw[i];a+=v*x;b-=v*y;const z=x*c-y*s;y=x*s+y*c;x=z}return[Math.atan2(b,a),Math.hypot(a,b)]}
  function fine(t,sr){let f=pitch(t,sr);if(!f)return 0;const H=2048,n=t.length-H;if(!hw||hw.length!==n)hw=Float32Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)));{const mg=x=>x>sr*.45?0:ph(t,0,n,x,sr)[1];for(const[c,k]of[[f/3,3],[f/2,2],[f,1]]){if(c<190)continue;if(k===1){let o=0,e=0;for(let h=1;h<7;h++)h%2?o+=mg(f*h):e+=mg(f*h);if(o<e*.13&&f<600)f*=2;break}const a=[1,2,3,4,5,6].map(h=>mg(c*h));let on1=0,off=0;a.forEach((v,i)=>(i+1)%k?off+=v:on1+=v);if(a[0]>.06*Math.max(...a)&&off>on1*.24){f=c;break}}}const f0=f;
    for(let k=0;k<2;k++){const[p,m]=ph(t,0,n,f,sr),[q,r]=ph(t,H,n,f,sr);if(m<1e-3||r<m*.15)return f0;let d=q-p-2*Math.PI*f*H/sr;d-=2*Math.PI*Math.round(d/(2*Math.PI));f+=d*sr/(2*Math.PI*H)}
    return Math.abs(1200*Math.log2(f/f0))<45?f:f0}
  let tn=null,nt=null;
  function tick(){
    if(!m)return;const{an,t,s,sr}=m;an.getFloatTimeDomainData(t);let e=0;for(let i=t.length-2048;i<t.length;i++)e+=t[i]*t[i];e=Math.sqrt(e/2048);
    floor=e<floor?floor*.8+e*.2:floor*1.002;low=Math.min(low*1.04,e);if(e>Math.max(.004,low*1.6))armed=armed||performance.now()>m.free;
    if(tn){if(performance.now()<mute){tn(-1);return}tn(e>Math.max(.0018,floor*1.6)?fine(t,sr):0,e);return}
    if(nt!=null){if(performance.now()<mute||!armed||e<Math.max(.004,floor*2)){run=0;return}const f=pitch(t,sr),d=f?69+12*Math.log2(f/440)-nt:9;run=Math.abs(d)<.45?run+1:Math.max(0,run-1);if(run>=3){run=0;armed=false;low=e;m.free=performance.now()+300;cb&&cb()}return}
    if(!want||performance.now()<mute||!armed||e<Math.max(.004,floor*2.2)){run=0;return}
    an.getFloatFrequencyData(s);const j=judge(chroma(s,sr,1),want);run=j.ok?run+1:Math.max(0,run-1);
    if(run>=4){run=0;armed=false;low=e;m.free=performance.now()+350;cb&&cb()}
  }
  return{judge,chroma,on:()=>!!m,
    async start(){if(m)return;const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();
      const an=c.createAnalyser();an.fftSize=N;an.smoothingTimeConstant=0;c.createMediaStreamSource(st).connect(an);m={st,c,an,t:new Float32Array(N),s:new Float32Array(N/2),sr:c.sampleRate,free:0};m.tm=setInterval(tick,60)},
    stop(){if(!m)return;const x=m;m=null;want=null;tn=null;nt=null;clearInterval(x.tm);x.st.getTracks().forEach(t=>t.stop());x.c.close().catch(()=>{})},
    wait(pcs,f){want=pcs;nt=null;tn=null;cb=f;run=0},note(n,f){nt=n;want=null;tn=null;cb=f;run=0},tune(f){tn=f;nt=null;want=null},pitch,fine,quiet(ms){mute=performance.now()+ms}};
})();
