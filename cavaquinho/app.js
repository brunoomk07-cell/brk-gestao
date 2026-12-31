{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),K='cavaco';
let st={songs:{},stat:{}};
try{st={...st,...JSON.parse(localStorage.cavaco1||'{}')}}catch(e){}
const save=()=>{try{localStorage.cavaco1=JSON.stringify(st)}catch(e){}};
const doneL=()=>st.stat.les||(st.stat.les=[]);
const SITE=/^http/.test(location.protocol)&&window.top===window;
const BASE=[...ORIG,...AUS],FAM=id=>FAMOSAS.find(x=>x.id===id);
const get=id=>{const b=BASE.find(x=>x.id===id),f=FAM(id),s=st.songs[id];if(!b&&!f&&!s)return null;const o={beats:f?2:4,name:'Sem nome',...f,...b,...s,id};o.bpm=o.bpm||74;return o};
const put=(id,o)=>{st.songs[id]={...st.songs[id],...o};save()};

// ---- som: gravações reais de cordas
let ac,bus,buf=null,live=[];
async function boot(){
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();bus=ac.createDynamicsCompressor();bus.threshold.value=-16;bus.ratio.value=3;bus.connect(ac.destination)}
  if(ac.state!=='running')ac.resume();
  if(!buf){const b={};await Promise.all(Object.entries(SMP).map(async([m,s])=>{const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const a=await new Promise((y,n)=>ac.decodeAudioData(u.buffer,y,n)),d=a.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.03)i++;b[m]={a,o:Math.max(0,i/a.sampleRate-.002)}}));buf=b}
}
function note(m,when,vol,len,cut=9000){
  const k=Object.keys(buf).map(Number).filter(x=>m<60?x<60:x>=60).reduce((p,x)=>Math.abs(x-m)<Math.abs(p-m)?x:p),s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();
  s.buffer=buf[k].a;s.playbackRate.value=2**((m-k)/12+(Math.random()-.5)*.004);f.type='lowpass';f.frequency.value=cut;
  g.gain.setValueAtTime(vol,when);if(len)g.gain.setTargetAtTime(0,when+len,.025);
  s.connect(f).connect(g).connect(bus);s.start(when,buf[k].o);return{s,g};
}
// palhetada: as cordas saem uma depois da outra; a batida seguinte abafa a anterior
function strum(c,when,up,vol,len){
  live.forEach(x=>x.g.gain.setTargetAtTime(0,when,.012));live=[];
  const o=[0,1,2,3];if(up)o.reverse();const s=shape(c);
  o.forEach((k,n)=>live.push(note(OPEN[k]+s[k],when+n*(up?.007:.01),vol*(up?[1,.9,.7,.5]:[.75,.85,.95,1])[n]*(.93+Math.random()*.14),len,up?6500:11000)));
}
let nz;
function tick(when,vol,freq,dec){
  if(!nz){nz=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const a=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();a.buffer=nz;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.0005,when+dec);a.connect(f).connect(g).connect(bus);a.start(when);a.stop(when+dec);
}
function surdo(when,vol){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(92,when);o.frequency.exponentialRampToValueAtTime(58,when+.09);g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.001,when+.3);o.connect(g).connect(bus);o.start(when);o.stop(when+.32)}
const click=when=>tick(when,.5,2400,.04);

const shape=c=>{const a=shapes(c,K),i=st.pos?.[c]||0;return a[i%a.length]};
const hearC=async c=>{await boot();strum(c,ac.currentTime+.04,0,.55,0)};

// ---- música aberta
let S,P,names=[],start=[],ev=[],total=0,cur=-1,on=false,pos=0,t0=0,ei=0,raf,tm,mode='me',les=null,speed=.6,px=60;
const isEasy=()=>!BASE.some(b=>b.id===S.id)&&S.easy!==false;
function load(id){halt();S=get(id);P=parse(S.raw||'');names=P.chords.map(c=>isEasy()?easy(c):c);pos=0;cur=-1}
const uniq=()=>{const n={};names.forEach(c=>n[c]=(n[c]||0)+1);return Object.keys(n).sort((a,b)=>n[b]-n[a])};
// batida de samba e pagode ensinada para cavaquinho, a mesma do tamborim (teleco-teco), em 16 partes:
// baixo, baixo, baixo-cima, baixo, baixo, baixo, baixo-cima. [posição, para cima?, força, duração]
const BAT=[[0,0,1,.42],[2,0,.62,.3],[4,0,.85,.2],[5,1,.7,.42],[7,0,.9,.42],[9,0,.72,.42],[11,0,.9,.42],[13,0,.78,.2],[14,1,.72,.42]];
function build(){
  setTimeout(()=>TTS?.getVoices());
  const sec=60/S.bpm,q=sec/4;start=[];ev=[];let b=0;
  const own=BASE.some(x=>x.id===S.id),w=weights(P);names.forEach((c,i)=>{start[i]=b*sec;b+=own?S.beats:Math.max(1,w[i]*(S.bs||1))});b=Math.round(b*4)/4;total=b*sec;
  for(let k=-4;k<0;k++)ev.push({s:k*sec,k:'c'});
  let i=0;
  for(let g=0;g<b*4;g++){const s=g*q;while(i+1<names.length&&start[i+1]<=s+.001)i++;const c=names[i],first=Math.abs(start[i]-s)<.001,h=BAT.find(x=>x[0]===g%16);
    if(h||first)ev.push({s,k:'s',c,up:first?0:h[1],v:(first?1:h[2])*.42,l:(first?.5:h[3])*sec});
    ev.push({s,k:'p',g:g%8});
    if(g===0)for(const l of lines())ev.push({s:l.a,k:'v',t:l.t,d:l.b-l.a});
    if(g%8===0||g%8===6||first&&g%4===0){const r=pc(c),m=(r<4?48:36)+r;ev.push({s,k:'b',m:m>52?m-12:m,v:g%8===6?.25:.4,l:g%8===6?.25*sec:.8*sec})}
  }
  ev.sort((a,b)=>a.s-b.s);
}
// ---- nível 3: a música original (arquivo do aparelho ou player do YouTube)
let yt=null,M=null,api,murl=null;
const idb=(m,fn)=>new Promise(r=>{try{const o=indexedDB.open('cavaco',1);o.onupgradeneeded=()=>o.result.createObjectStore('a');o.onerror=()=>r();o.onsuccess=()=>{const q=fn(o.result.transaction('a',m).objectStore('a'));q.onsuccess=()=>r(q.result);q.onerror=()=>r()}}catch(e){r()}});
const loadApi=()=>api||(api=new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const e=document.createElement('script');e.src='https://www.youtube.com/iframe_api';e.onerror=()=>{api=null;no()};document.head.append(e);setTimeout(no,12000)}));
const vPlay=()=>!!M&&M.playing(),vNow=()=>M?M.now():0;
const manual=()=>mode==='me';
const vMsg=t=>{$('vm').textContent=t;$('vm').hidden=!t};
function killV(){micOff();cancelAnimationFrame(raf);M=null;try{yt?.destroy()}catch(e){}yt=null;const v=$('mv');v.pause();v.removeAttribute('src');v.load();v.hidden=true;if(murl)URL.revokeObjectURL(murl);murl=null;$('vb').hidden=true;$('vf').innerHTML='<div id="yp"></div>'}
// monta a linha do tempo: marcada, encaixada pelo áudio ou estimada pela duração
function timeline(dur){
  const w=weights(P);
  if(S.vt?.length===names.length)start=S.vt.slice();
  else{const W=w.reduce((a,b)=>a+b,0),intro=P.out.some(l=>l.k==='sec'&&/intro/i.test(l.t));let a=dur*.05,k=dur*.9/W;
    if(S.bpm&&(FAM(S.id)||S.fx)){const q=60/S.bpm,off=intro?1:Math.min(16*q,dur*.08),m=[1,2,.5].sort((x,y)=>Math.abs(W*q*x+off-dur*.95)-Math.abs(W*q*y+off-dur*.95))[0];a=off;k=q*m}
let p=a;start=w.map(x=>{const t=p;p+=x*k;return t})}
  total=dur||start[start.length-1]+4;belt();
}
// tira da gravação o andamento real e usa no nível 2
function learnBpm(i,j){const w=weights(P);let r=[];for(let k=Math.max(1,i);k<j;k++){const d=S.vt[k+1]-S.vt[k];if(d>.2)r.push(d/w[k])}if(r.length<4)return;r.sort((a,b)=>a-b);let v=60*(S.bs||1)/r[r.length>>1],bs=S.bs||1;while(v>112){v/=2;bs/=2}while(v<56){v*=2;bs*=2}put(S.id,{bpm:Math.round(v),bs});S.bpm=Math.round(v);S.bs=bs}
// a pessoa avisa que trocou agora: acerta este ponto e reajusta o que vem depois
function fixNow(){
  const t=vNow(),w=weights(P);let j=cur;if(t<start[0])j=0;else if(j+1<names.length&&start[j+1]-t<t-start[j])j++;
  const a=(S.fx||[]).filter(x=>x.i<j&&x.t<t),l=a[a.length-1],sum=(x,y)=>w.slice(x,y).reduce((p,q)=>p+q,0);
  let k;if(S.au)k=null;else{const g=(start[names.length-1]-start[0])/Math.max(.1,sum(0,names.length-1));k=l?Math.min(g*2,Math.max(g/2,(t-l.t)/sum(l.i,j))):g}
  const d=t-start[j];
  for(let i=j;i<names.length;i++)start[i]=k?t+sum(j,i)*k:start[i]+d;
  for(let i=j-1;i>=0&&start[i]>=start[i+1];i--)start[i]=start[i+1]-.2;
  a.push({i:j,t});put(S.id,{vt:start.map(x=>+x.toFixed(2)),fx:a});S.vt=st.songs[S.id].vt;S.fx=a;if(!S.au&&a.length>2)learnBpm(a[0].i,j);cur=-1;belt();draw();
}
async function openV(){
  const id=S.id,same=()=>scr==='play'&&mode==='vid'&&S.id===id;$('vb').hidden=false;vMsg('Abrindo...');
  const f=S.au&&await idb('readonly',o=>o.get(id));if(!same())return;
  if(f){
    const v=$('mv');murl=URL.createObjectURL(f);v.src=murl;v.hidden=false;
    v.onloadedmetadata=()=>{if(!same())return;$('vb').classList.toggle('snd',!v.videoWidth);M={play:()=>v.play().catch(()=>{}),pause:()=>v.pause(),playing:()=>!v.paused&&!v.ended,now:()=>v.currentTime,seek:t=>v.currentTime=t};vMsg(v.videoWidth?'':'Música do aparelho');timeline(v.duration);goUI();loop()};
    v.onplay=v.onpause=()=>goUI();v.onended=()=>finish();v.onerror=()=>{if(v.getAttribute('src'))vMsg('Este arquivo não abriu. Volte e escolha outro.')};return;
  }
  $('vb').classList.remove('snd');
  try{await loadApi()}catch(e){if(same())vMsg('O vídeo não abriu. Confira a internet e tente de novo.');return}
  if(!same())return;
  yt=new YT.Player('yp',{videoId:S.yt,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0},events:{
    onReady:()=>{M={play:()=>yt.playVideo(),pause:()=>yt.pauseVideo(),playing:()=>yt.getPlayerState()===1,now:()=>yt.getCurrentTime()||0,seek:t=>yt.seekTo(t,true)};vMsg('');timeline(yt.getDuration()||210);goUI();loop()},
    onStateChange:async e=>{if(e?.data!==0){goUI();return}
      if(mic){const ok=await micDone();if(ok)ask('','Pronto! O app aprendeu a música',S.sh?'Os acordes agora passam no tempo dela. A gravação está em outro tom, então os nomes mudam neste nível.':'Os acordes agora passam no tempo dela. É a sua vez.','Tocar com a música',()=>openPlay('vid'),'Voltar',()=>show('song'));
        else ask('','Não consegui ouvir direito','Aumente o som, tire o fone e tente num lugar silencioso.','Tentar de novo',()=>openPlay('vid'),'Voltar',()=>show('song'));return}
      finish()},
    onError:()=>vMsg('Este vídeo não pode tocar fora do YouTube. Volte e escolha outro.')}});
}
// ouve o vídeo pelo microfone na primeira vez e descobre o tempo dos acordes; o som não é gravado nem enviado
let mic=null;
function micOff(){if(!mic)return;const m=mic;mic=null;try{m.n.disconnect();m.s.disconnect()}catch(e){}m.st.getTracks().forEach(t=>t.stop());m.c.close().catch(()=>{});return m}
async function micOn(){
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();
  const s=c.createMediaStreamSource(st),n=c.createScriptProcessor(4096,1,1),z=c.createGain();z.gain.value=0;
  const dur=yt?.getDuration()||300,x=new Float32Array(Math.ceil((dur+2)*SRA)),R=c.sampleRate/SRA,m={st,c,s,n,x,got:0,dur,id:S.id};
  let exp=null;
  n.onaudioprocess=e=>{
    if(!vPlay())return exp=null;const d=e.inputBuffer.getChannelData(0),len=d.length/c.sampleRate,t1=vNow()-.12;
    let t0=t1-len;if(exp!=null&&Math.abs(exp-t0)<.35)t0=exp;exp=t0+len;
    const o=Math.round(t0*SRA),k=Math.floor(d.length/R);
    for(let i=0;i<k;i++){const a=Math.floor(i*R),b=Math.max(a+1,Math.floor((i+1)*R));let v=0;for(let q=a;q<b;q++)v+=d[q];if(o+i>=0&&o+i<x.length)x[o+i]=v/(b-a)}
    m.got+=len};
  s.connect(n);n.connect(z).connect(c.destination);mic=m;
}
async function micDone(){
  const m=micOff();if(!m||m.id!==S.id||m.got<m.dur*.7)return false;
  let e=0;for(let i=0;i<m.x.length;i+=50)e+=Math.abs(m.x[i]);if(e/(m.x.length/50)<.0004)return false;
  $('dW').showModal();const say=(t,p)=>{$('wT').textContent=t;$('wB').style.width=Math.round(p*100)+'%'};let ok=false;
  try{const C=await chroma(m.x.subarray(0,Math.floor(m.dur*SRA)),p=>say('Acertando o tempo...',p*.5)),r=await alignCh(P.chords,weights(P),C,p=>say('Encaixando os acordes...',.5+p*.5));
    ok=r.gain>.04;if(ok){put(S.id,{vt:r.t.map(t=>+t.toFixed(2)),sh:r.sh,fx:null,ouv:1});S=get(S.id);learnBpm(0,P.chords.length-1)}}catch(e){}
  $('dW').close();return ok;
}
function firstListen(){
  ask('Só na primeira vez','Deixe o app ouvir a música','Aumente o som, deixe o celular parado e não toque ainda. O app ouve a música inteira pelo microfone e acerta os acordes sozinho. Nada é gravado.','Ouvir e acertar',async()=>{
    try{await micOn()}catch(e){ask('','Sem o microfone','Tudo bem: os acordes vão passar num tempo aproximado.','Tocar assim',()=>M?.play(),'Voltar',()=>show('song'));return}
    M?.seek(0);M?.play();goUI()},'Tocar no tempo aproximado',()=>M?.play());
}
// escuta o arquivo e encaixa os acordes
async function listen(f){
  $('dW').showModal();const say=(t,p)=>{$('wT').textContent=t;$('wB').style.width=Math.round(p*100)+'%'};say('Abrindo a música...',.03);
  try{
    const buf0=await f.arrayBuffer(),A=window.OfflineAudioContext||window.webkitOfflineAudioContext,au=await new Promise((y,n)=>new A(1,1,44100).decodeAudioData(buf0,y,n));
    if(au.duration>900)throw 0;
    const o=new A(1,Math.ceil(au.duration*SRA),SRA),b=o.createBufferSource();b.buffer=au;b.connect(o.destination);b.start();const x=(await o.startRendering()).getChannelData(0);
    const ch=P.chords,C=await chroma(x,p=>say('Ouvindo a música...',.1+p*.4)),r=await alignCh(ch,weights(P),C,p=>say('Encaixando os acordes...',.5+p*.5));
    put(S.id,{au:1,vt:r.t.map(t=>+t.toFixed(2)),sh:r.sh,fx:null,ok:r.gain>.06});S=get(S.id);if(S.ok)learnBpm(0,ch.length-1);
  }catch(e){put(S.id,{au:1,vt:null,sh:0,fx:null,ok:false})}
  await idb('readwrite',o=>o.put(f,S.id));$('dW').close();S=get(S.id);
  const g=()=>openPlay('vid');
  if(!S.ok)ask('','Não consegui acertar o tempo sozinho','A cifra pode ser de outra versão da música. Toque assim mesmo e aperte "Trocou agora" quando o acorde passar fora da hora: o app se corrige.','Tocar',g,'Voltar');
  else ask('','Pronto!',S.sh?'Os acordes já estão no tempo. Esta gravação está em outro tom, então os nomes dos acordes mudam neste nível.':'Os acordes já estão no tempo da música.','Tocar com a música',g,'Voltar');
}
// ---- voz guia: o aparelho fala a letra no tempo de cada linha
const TTS=window.speechSynthesis,voz=()=>TTS?.getVoices().filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>/BR/i.test(b.lang)-/BR/i.test(a.lang))[0];
const hasLyr=()=>P.out.some(l=>l.k==='ln'&&l.seg.some(g=>(g.t||'').trim()));
function lines(){const L=[];let last=0;for(const l of P.out){if(l.k!=='ln')continue;const c=l.seg.filter(g=>g.c!=null).map(g=>g.c),t=l.seg.map(g=>g.t||'').join('').replace(/\s+/g,' ').trim();if(!c.length){if(t&&L.length&&L[L.length-1].t)L[L.length-1].t+=', '+t;continue}L.push({t,a:start[c[0]],b:start[c[c.length-1]+1]??total})}return L.filter(l=>l.t)}
function say(t,d){if(!TTS)return;TTS.cancel();const u=new SpeechSynthesisUtterance(t),v=voz();if(v)u.voice=v;u.lang='pt-BR';u.rate=Math.min(1.7,Math.max(.6,t.length/(13*d*.85)));u.pitch=1.1;u.volume=1;TTS.speak(u)}
const now=()=>mode==='vid'?vNow():on?(ac.currentTime-t0)*speed:pos;
const seek=()=>{t0=ac.currentTime+.08-pos/speed;ei=ev.findIndex(e=>e.s>=pos-.005);if(ei<0)ei=ev.length};
async function startA(){await boot();if(pos>=total-.05||pos<=0)pos=-240/S.bpm;on=true;seek();goUI();tm=setInterval(sched,30);loop()}
function halt(){TTS?.cancel();if(mode==='vid')killV();if(on)pos=Math.max(0,now());on=false;clearInterval(tm);cancelAnimationFrame(raf);if(ac)live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.03));live=[];$('cnt').textContent=''}
function sched(){
  const p=now();if(p>=total){halt();pos=0;finish();return}
  while(ei<ev.length&&ev[ei].s<p+.15*speed){const e=ev[ei++],w=Math.max(ac.currentTime+.002,ac.currentTime+(e.s-p)/speed);
    if(e.k==='c')click(w);else if(e.k==='v'){if(st.voz!==0)say(e.t,e.d/speed)}else if(e.k==='s')strum(e.c,w,e.up,e.v,e.l/speed);else if(e.k==='b')note(e.m,w,e.v,e.l/speed,900);
    else{tick(w,[.07,.02,.03,.06,.04,.02,.06,.03][e.g],7500,.05);if(e.g===4)surdo(w,.38)}}
}
function loop(){draw();if(on||mode==='vid'&&M)raf=requestAnimationFrame(loop)}
function draw(){
  const p=now();let i=0;if(manual())i=Math.max(0,cur);else while(i+1<names.length&&start[i+1]<=p+.02)i++;
  $('cnt').textContent=on&&mode!=='vid'&&p<0?Math.min(4,Math.ceil(-p*S.bpm/60)):'';
  $('belt').style.transform=`translateX(${-(manual()?start[i]:p)*px}px)`;if(i!==cur||!$('nn').textContent)setCur(i);
}
function setCur(i){
  cur=i;const c=names[i];$('nn').textContent=c;$('nxn').textContent=names[i+1]||'Fim';neck($('neck'),c,K,shape(c));
  document.querySelectorAll('#play .cur').forEach(e=>e.classList.remove('cur'));document.querySelectorAll('.act').forEach(e=>e.classList.remove('act'));
  document.querySelectorAll(`#play [data-i="${i}"]`).forEach(e=>{e.classList.add('cur');e.closest('.ln')?.classList.add('act')});
  const sh=$('sheet'),e=sh.querySelector('.cur');if(e){const d=e.getBoundingClientRect().top-sh.getBoundingClientRect().top;if(d<6||d>sh.clientHeight*.5)sh.scrollTo({top:sh.scrollTop+d-sh.clientHeight*.12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
}
function goUI(){
  const v=mode==='vid',m=manual();
  $('go').textContent=v?(vPlay()?'Pausar':'Tocar'):m?(cur>=names.length-1?'Terminei':'Próximo acorde'):on?'Parar':pos>0?'Continuar':'Tocar junto';
  $('bk').hidden=!m;$('spd').hidden=m||v;$('fit').hidden=m||v||les!=null||BASE.some(b=>b.id===S.id);$('rv').hidden=!v;$('sw').hidden=v||les!=null;
  $('vz').hidden=m||v||!TTS||!hasLyr();$('vz').textContent=st.voz!==0?'Voz guia: ligada':'Voz guia: desligada';$('lane').hidden=m;$('yS').textContent=m?'Faça o acorde, toque e aperte Próximo':mic?'Ouvindo a música. Só escute desta vez':'Troque quando chegar na linha branca';if(mic)$('rv').hidden=true;$('play').classList.toggle('v',v);
  $('spd').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===speed));$('sw').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===mode));
}
function belt(){
  const g=start.slice(1).map((s,i)=>s-start[i]).sort((a,b)=>a-b);px=Math.max(36,Math.min(130,110/Math.max(.4,g[g.length>>3]||2)));
  $('belt').innerHTML=names.map((c,i)=>`<i data-i="${i}" style="left:${start[i]*px}px;width:${Math.max(8,((start[i+1]??total)-start[i])*px-4)}px">${esc(c)}</i>`).join('');
}
function openPlay(m){
  halt();mode=m;pos=0;cur=-1;names=P.chords.map(c=>{const t=m==='vid'&&S.sh?transpose(c,S.sh):c;return isEasy()?easy(t):t});build();$('yT').textContent=S.name;$('nn').textContent='';belt();
  $('sheet').innerHTML=P.out.map(l=>l.k==='gap'?'<div style="height:10px"></div>':l.k==='sec'?`<div class="sec">${esc(l.t)}</div>`:`<div class="ln">${l.seg.map(g=>`<span class="sg">${g.c!=null?`<button data-i="${g.c}">${esc(names[g.c])}</button>`:l.seg.some(x=>x.c!=null)?'<i></i>':''}<span>${esc(g.t||'')}</span></span>`).join('')}</div>`).join('');
  $('sheet').scrollTop=0;show('play');draw();goUI();if(m==='vid')openV();
}
// ao terminar
function ask(s,t,d,a,fa,b,fb){$('dS').textContent=s;$('dT').textContent=t;$('dD').textContent=d;$('dA').textContent=a;$('dB').textContent=b;$('dA').onclick=()=>{$('dlg').close();fa()};$('dB').onclick=()=>{$('dlg').close();fb&&fb()};$('dlg').showModal()}
function finish(){
  draw();goUI();
  if(les!=null){const i=les;if(!doneL().includes(i))doneL().push(i);save();
    if(i===AULAS.length-1)ask('','Você terminou o curso!','Agora escolha um pagode e siga tocando.','Escolher um pagode',()=>show('home'),'Repetir',startA);
    else ask('','Aula concluída!','Se saiu enrolado, repita. É assim que a mão aprende.','Próxima aula',()=>lesson(i+1),'Repetir',startA);return}
  const v=mode==='vid';put(S.id,{step:Math.max(S.step||0,v?3:2)});S.step=st.songs[S.id].step;
  if(v)ask('Nível 3','Você tocou com a música!','Cada vez que repetir vai sair mais limpo.','Tocar de novo',()=>openPlay('vid'),'Escolher outra',()=>show('home'));
  else if(mode==='me')ask('Nível 2','Muito bem!','Você passou a cifra inteira no seu ritmo. Agora tente com o app marcando, devagar.','Com o app marcando',()=>{speed=.6;openPlay('auto')},'Repetir no meu ritmo',()=>openPlay('me'));
  else ask('Nível 2',speed<1?'Boa!':'Você passou de nível!',speed<1?'Quando estiver fácil, tente um pouco mais rápido.':'Agora toque com a música original.',speed<1?'Mais rápido':'Ir para o nível 3',()=>{if(speed<1){speed=speed<.7?.8:1;openPlay('auto')}else level3()},'Repetir',()=>openPlay('auto'));
}
// ---- aprender acordes um por um
let lc=[],li=0,after;
function learn(list,then){lc=list;li=0;after=then;if(!lc.length){then();return}show('learn');learnUI()}
function learnUI(){
  const c=lc[li],s=shape(c),n=4,{r,bar}=fingers(s),nm=['','indicador','médio','anelar','mindinho'],h=[];
  $('dots').innerHTML=lc.map((_,i)=>`<i class="${i<=li?'on':''}"></i>`).join('');$('cN').textContent=c;diagram($('cD'),c,K,s);
  if(bar)h.push([1,`Deite o indicador na casa ${bar[2]}, da ${n-bar[0]}ª até a ${n-bar[1]}ª corda`]);
  s.map((f,i)=>({f,i,d:r[i]})).filter(x=>x.f>0&&!(bar&&x.f===bar[2])).sort((a,b)=>a.d-b.d).forEach(x=>h.push([x.d,`Dedo ${nm[x.d]}: casa ${x.f}, ${n-x.i}ª corda`]));
  if(!h.length)h.push(['0','Nenhum dedo: toque as quatro cordas soltas']);
  $('cH').innerHTML=h.map(([a,b])=>`<div class="how"><b>${a}</b><span>${b}</span></div>`).join('');
  $('cX').textContent='A 1ª corda é a mais fina. A casa é o espaço entre os ferrinhos.';$('got').textContent=li===lc.length-1?'Consegui, vamos tocar':'Consegui, próximo';
}
$('hear').onclick=()=>hearC(lc[li]);$('got').onclick=()=>{if(li<lc.length-1){li++;learnUI();$('learn').scrollTop=0}else after()};
// ---- aulas
function lesson(i){
  const a=AULAS[i];
  ask(`Aula ${i+1} de ${AULAS.length}`,a.t,a.d,'Começar',()=>{les=i;if(a.tun){show('tuner');return}load(a.id);speed=a.sp<=.7?.6:a.sp<1?.8:1;learn(a.n||[],()=>openPlay('auto'))},'Agora não');
}
$('tOk').onclick=()=>{if(!doneL().includes(0))doneL().push(0);save();lesson(1)};
// ---- telas
const row=s=>`<button class="it" data-o="${esc(s.id)}">${cover(s.id)}<span>${esc(s.name)}<small>${esc(s.artist||'')}</small></span><em>${(s.step||0)>=3?'Tocada':s.raw?'Aprender':'Colar cifra'}</em></button>`;
const R={
  home(){const n=doneL().length,k=AULAS.findIndex((_,i)=>!doneL().includes(i)),i=k<0?0:k;
    $('hero').innerHTML=inst(K)+`<small style="color:#ffe0b8">${n?`Aula ${i+1} de ${AULAS.length}`:'Nunca tocou? Comece aqui'}</small><b>${k<0?'Curso concluído':n?AULAS[i].t:'Curso do zero'}</b><button class="cta" data-l="${i}">${k<0?'Fazer de novo':n?'Continuar':'Começar'}</button><button class="lk" data-go="course" style="color:#fff">Ver as aulas</button>`;
    const m=Object.keys(st.songs).filter(x=>st.songs[x].raw&&!BASE.some(b=>b.id===x)&&!FAM(x)).map(get);
    $('mine').innerHTML=m.length?'<h3>Suas músicas</h3>'+m.map(row).join(''):'';$('fam').innerHTML=FAMOSAS.map(f=>row(get(f.id))).join('');$('rdy').innerHTML=ORIG.map(f=>row(get(f.id))).join('')},
  course(){$('cL').innerHTML=AULAS.map((a,i)=>`<button class="it" data-l="${i}"><span>${i+1}. ${a.t}</span><em>${doneL().includes(i)?'Feita':''}</em></button>`).join('')},
  song(){load(S.id);const w=Math.min(3,S.step||0),u=uniq(),nx=Math.min(3,w+1);$('sT').textContent=S.name;$('sA').textContent=S.artist||'';
    $('ways').innerHTML=[['Treine os acordes',`São ${u.length}: ${u.slice(0,8).join(', ')}${u.length>8?'...':''}`],['Treine com a cifra','No seu ritmo ou com o app marcando'],['Toque com a música',SITE?'Vídeo em cima, acordes no tempo dela':S.au?'Os acordes passam no tempo dela':'Com o vídeo do YouTube, no site do app']].map(([t,d],i)=>`<button class="way${i+1===nx?' nx':''}" data-w="${i+1}"><b class="n">${w>i?ic('ok'):i+1}</b><span><small>Nível ${i+1}</small>${t}<small>${esc(d)}</small></span></button>`).join('');
    const b=BASE.some(x=>x.id===S.id);$('ways').lastChild.hidden=b;$('re').hidden=$('ez').hidden=$('cv').hidden=b;$('ez').textContent=isEasy()?'Usar os acordes completos da cifra':'Usar acordes mais fáceis';$('cv').textContent='Trocar a música do nível 3';$('cv').hidden=b||!(S.au||S.yt&&SITE)},
  tuner(){$('tB').innerHTML=[[74,'Ré (fina)'],[71,'Si'],[67,'Sol'],[62,'Ré (grossa)']].map(([m,t],i)=>`<button data-m="${m}" style="display:flex;justify-content:space-between;align-items:center;min-height:62px;margin-bottom:8px"><span>${i+1}ª corda</span><b style="font-size:22px;color:var(--gold)">${t}</b></button>`).join('')}
};
let scr='';
function level3(){if(S.au||S.yt&&SITE)openPlay('vid');else pick()}
function pick(){$('mY').hidden=!SITE;$('mN').hidden=SITE;$('yl').value=S.yt?'https://youtu.be/'+S.yt:'';$('ye').textContent='';$('dY').showModal()}
function show(id){if(id!=='play'){halt();if(mode==='vid')mode='me'}scr=id;document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);R[id]?.();if(id!=='play')$(id).scrollTop=0}
function back(){if(scr==='play'||scr==='learn'){if(les!=null){les=null;show('home')}else show('song')}else{les=null;try{localStorage.removeItem('cavaco1p')}catch(e){}show('home')}}
function openSong(id){les=null;const s=get(id);if(!s.raw){paste(id);return}load(id);show('song')}
// ---- colar cifra
let pid=null;
const keep=()=>{try{localStorage.cavaco1p=JSON.stringify({id:pid,r:$('raw').value,n:$('fn').value,t:Date.now()})}catch(e){}};
function check(){const p=parse($('raw').value),u=new Set(p.chords.map(easy)),v=$('raw').value.trim();$('found').textContent=!v?'':u.size?`Achei ${u.size} acordes. Pode continuar.`:'Não achei acordes. Copie a cifra inteira, com os acordes em cima da letra.';$('save').disabled=!u.size;keep()}
function link(){$('cc').href=FAM(pid)?.url||'https://www.cifraclub.com.br/?q='+encodeURIComponent($('fn').value)}
function paste(id,r='',n=''){pid=id;const s=id&&get(id);$('pT').textContent=s?s.name:'Colar outra música';$('pA').textContent=s?.artist||'';$('pNm').hidden=!!s;$('fn').value=n;$('raw').value=r;link();$('cc').textContent=FAM(id)?'Abrir a cifra':'Procurar a cifra';show('paste');check()}
$('raw').oninput=check;$('fn').oninput=()=>{link();keep()};
$('pk').innerHTML=['C','D','E','F','G','A','B','Cm','Dm','Em','Fm','Gm','Am','Bm','C7','D7','E7','F7','G7','A7','B7'].map(c=>`<button data-p="${c}">${c}</button>`).join('')+'<button data-p="" aria-label="Apagar o último" style="grid-column:span 4">Apagar o último</button>';
$('pk').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const v=$('raw').value.trimEnd();$('raw').value=b.dataset.p?(v?v+'  ':'')+b.dataset.p:v.replace(/\s*\S+$/,'');check()};
$('save').onclick=()=>{const id=pid||'u'+Date.now(),o=st.songs[id]||{},raw=$('raw').value;st.songs[id]={...o,raw,step:0,bt:null,vt:null,fx:null,sh:0,au:0,...(FAM(id)?{}:{name:$('fn').value.trim()||o.name||'Minha música'})};save();try{localStorage.removeItem('cavaco1p')}catch(e){}openSong(id)};
// ---- botões
$('vz').onclick=()=>{st.voz=st.voz!==0?0:1;save();if(!st.voz)TTS?.cancel();goUI()};
$('rv').onclick=()=>{if(M)fixNow()};
$('sw').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==mode){speed=.6;openPlay(b.dataset.k)}};
$('cv').onclick=pick;$('yx').onclick=()=>$('dY').close();
$('mf').onchange=()=>{const f=$('mf').files[0];$('mf').value='';if(!f)return;$('dY').close();listen(f)};
$('ys').onclick=()=>{const m=$('yl').value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);if(!m){$('ye').textContent='Esse link não parece ser de um vídeo do YouTube.';return}
  const same=S.yt===m[1]&&!S.au;put(S.id,{yt:m[1],src:'yt',au:0,sh:0,ouv:0,...(same?{}:{vt:null,fx:null})});S=get(S.id);$('dY').close();openPlay('vid')};
$('other').onclick=()=>paste(null);$('re').onclick=()=>paste(S.id,S.raw);
$('ez').onclick=()=>{put(S.id,{easy:!isEasy()});load(S.id);show('song')};
$('go').onclick=async()=>{
  if(mode==='vid'){if(M){if(vPlay())M.pause();else if(yt&&!S.vt&&!mic&&!S.nm&&navigator.mediaDevices?.getUserMedia){S.nm=1;firstListen()}else M.play()}return}
  if(mode==='me'){if(cur>=names.length-1){finish();return}setCur(cur+1);goUI();hearC(names[cur])}else if(on){halt();goUI()}else{if(TTS&&st.voz!==0){const u=new SpeechSynthesisUtterance(' ');u.volume=0;TTS.speak(u)}startA()}};
$('bk').onclick=()=>{setCur(Math.max(0,cur-1));goUI();hearC(names[cur])};
$('nb').onclick=()=>{if(!on&&mode!=='vid')hearC(names[Math.max(0,cur)])};
$('sheet').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(mode==='vid'){if(M)M.seek(Math.max(0,start[i]));return}if(mode==='me'){setCur(i);goUI();hearC(names[i])}else{pos=start[i];if(on)seek();draw();goUI()}};
$('spd').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(on)pos=now();speed=+b.dataset.v;if(on)seek();goUI()};
$('fit').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const n=Math.min(4,Math.max(.25,(S.bs||1)*+b.dataset.f));halt();put(S.id,{bs:n});S.bs=n;openPlay('auto');startA()};
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;
  if(t('[data-back]'))back();else if(b=t('[data-go]'))show(b.dataset.go);else if(b=t('[data-l]'))lesson(+b.dataset.l);else if(b=t('[data-o]'))openSong(b.dataset.o);
  else if(b=t('[data-m]'))boot().then(()=>note(+b.dataset.m,ac.currentTime+.03,.8,0,12000));
  else if(b=t('[data-w]')){const w=+b.dataset.w;if(w===1)learn(uniq(),()=>{put(S.id,{step:Math.max(S.step||0,1)});openPlay('me')});else if(w===2)openPlay('me');else level3()}});
document.querySelectorAll('[data-back]').forEach(b=>b.innerHTML=ic('back'));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on){halt();goUI()}});
const ro=new ResizeObserver(()=>{if(scr==='play'&&names[cur])neck($('neck'),names[cur],K,shape(names[cur]))});ro.observe($('neck'));
if(SITE&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let inst0=null;const alone=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iphone|ipad/i.test(navigator.userAgent);
if(SITE&&!alone&&ios)$('ins').hidden=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst0=e;$('ins').hidden=false});addEventListener('appinstalled',()=>$('ins').hidden=true);
$('ins').onclick=()=>{if(inst0){inst0.prompt();inst0=null;$('ins').hidden=true}else ask('','Instalar no iPhone','No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.','Entendi',()=>{},'Fechar')};
let d=null;try{d=JSON.parse(localStorage.cavaco1p||'null')}catch(e){}
if(d&&Date.now()-d.t<36e5&&(!d.id||get(d.id)))paste(d.id,d.r,d.n);else show('home');
}
