{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),K='cavaco';
let st={songs:{},stat:{}};
try{st={...st,...JSON.parse(localStorage.cavaco1||'{}')}}catch(e){}
const save=()=>{try{localStorage.cavaco1=JSON.stringify(st)}catch(e){}};
for(const k in st.songs){const q=st.songs[k];if(q&&(q.vt||q.fx||q.ouv))for(const z of['vt','fx','ouv','sh','bpm','bs','ok'])delete q[z]}
// calibragens feitas pela versão antiga saem; a cifra e o arquivo ficam, e o app refaz sozinho
if(st.cv!==5){for(const k in st.songs)Object.assign(st.songs[k],{cal:null,et:null,bd:null});st.cv=5;save()}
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
let S,P,seq=null,nm0=[],names=[],start=[],ev=[],total=0,cur=-1,on=false,pos=0,t0=0,ei=0,raf,tm,mode='me',les=null,speed=.6,px=60;
const isEasy=()=>!BASE.some(b=>b.id===S.id)&&S.easy!==false;
let PF,BD,SB=[],FZ=[],ND=[],stage=null,blk=null,W0=0,W1=1e9,first=true,lead=0,segs=[],rep=null,done=false,lf=null,tt0=0,useYT=false;
const nk=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// divide a música em trechos; os repetidos contam uma vez só na trilha
function sections(){
  SB=[];FZ=[];let c=null;const has=P.out.some(l=>l.k==='sec'),cut=(n,i)=>{if(c)c.l1=i;c={n,l0:i,l1:P.out.length,a:-1,b:-1,ly:0};SB.push(c)};cut(has?'Começo':'',0);
  P.out.forEach((l,i)=>{if(l.k==='sec'){cut(l.t.replace(/^\w/,x=>x.toUpperCase()),i);return}if(!has&&l.k==='gap'&&c.b-c.a>=8){cut('',i);return}if(l.k!=='ln')return;
    const g=l.seg.filter(x=>x.c!=null);if(g.length){if(c.a<0)c.a=g[0].c;c.b=g[g.length-1].c+1}if(l.seg.some(x=>/\w/.test(x.t||'')))c.ly=1});
  SB=SB.filter(x=>x.a>=0);const K=[];let k=0;
  for(const x of SB){const sig=P.chords.slice(x.a,x.b).map(easy).join(' '),q=K.find(y=>x.n&&nk(x.n)===nk(y.n)||y.sig===sig);if(q){x.key=q.key;if(!x.n)x.n=q.n}else{if(!x.n)x.n='Parte '+ ++k;x.key=nk(x.n);K.push({...x,sig})}}
  let F=K.filter(x=>x.b-x.a>2&&x.ly&&!/^(intro|final|solo|tab)/.test(x.key));if(!F.length)F=K.filter(x=>x.b-x.a>1);if(!F.length)F=K;
  FZ=[...F.filter(x=>/refr/.test(x.key)),...F.filter(x=>!/refr/.test(x.key))].slice(0,6).map(half);
  const seen=new Set(),mus=!BASE.some(b=>b.id===S.id);ND=[];
  FZ.forEach((f,i)=>{const nw=[...new Set(names.slice(f.a,f.b))].filter(x=>!seen.has(x));nw.forEach(x=>seen.add(x));const add=(ty,x)=>ND.push({id:f.key+':'+ty,ty,f,i,...x});
    if(nw.length)add('a',{nw});add('t');add('m');if(mus)add('v')});
  ND.push({id:'fim',ty:mus?'F':'G',i:FZ.length});
}
// refrão escrito duas vezes seguidas: na trilha basta uma
function half(f){const L=[];for(let i=f.l0;i<f.l1;i++){const l=P.out[i];if(l.k==='ln'){const g=l.seg.filter(x=>x.c!=null);if(g.length)L.push([i,g[0].c,g.map(x=>easy(P.chords[x.c])).join()])}}
  const n=L.length/2;if(n>=3&&n%1===0){let ok=0;for(let i=0;i<n;i++)if(L[i][2].slice(-6)===L[i+n][2].slice(-6)||L[i][2]===L[i+n][2])ok++;if(ok>=n*.7)return{...f,l1:L[n][0],b:L[n][1]}}return f}
const slice=f=>({out:P.out.slice(f.l0,f.l1).map(l=>l.k==='ln'?{...l,seg:l.seg.map(g=>g.c!=null?{...g,c:g.c-f.a}:g)}:l),chords:P.chords.slice(f.a,f.b)});
const stars=()=>ND.reduce((n,x)=>n+(S.pr?.[x.id]||0),0),nextN=()=>ND.find(x=>!S.pr?.[x.id]);
function load(id){halt();S=get(id);P=PF=parse(S.raw||'');BD=S.bd;blk=null;names=P.chords.map(c=>isEasy()?easy(c):c);pos=0;cur=-1;sections()}
// batida de samba e pagode ensinada para cavaquinho, a mesma do tamborim (teleco-teco), em 16 partes:
// baixo, baixo, baixo-cima, baixo, baixo, baixo, baixo-cima. [posição, para cima?, força, duração]
const BAT=[[0,0,1,.42],[2,0,.62,.3],[4,0,.85,.2],[5,1,.7,.42],[7,0,.9,.42],[9,0,.72,.42],[11,0,.9,.42],[13,0,.78,.2],[14,1,.72,.42]];
// a mesma levada em 16 partes, com mais movimento de volta (Deixa Acontecer)
const BAT2=[[0,0,1,.24],[1,1,.6,.45],[3,1,.62,.24],[4,0,.92,.45],[6,1,.68,.45],[8,0,.95,.45],[10,1,.64,.24],[11,1,.62,.24],[12,0,.9,.24],[13,1,.62,.45],[15,1,.66,.24]];
const bat=()=>S.id===FAMOSAS[0].id?BAT2:BAT;
function hand(){const B=bat();$('hd').innerHTML=Array.from({length:16},(_,g)=>{const h=B.find(x=>x[0]===g);return`<i data-g="${g}">${h?(h[1]?'↑':'↓'):'·'}<small>${g%4?'':g/4+1}</small></i>`}).join('')}
let hg=-1;function handAt(p){const g=p<0?-1:Math.floor(p*S.bpm/15+.02)%16;if(g===hg)return;hg=g;$('hd').querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i===g))}
function build(){
  const sec=60/S.bpm,q=sec/4;start=[];ev=[];let b=0;
  const own=BASE.some(x=>x.id===S.id),w=weights(P);names.forEach((c,i)=>{start[i]=b*sec;b+=own?S.beats:Math.max(1,(BD?.[i]||w[i])*(S.bs||1))});b=Math.round(b*4)/4;total=b*sec;
  for(let k=-4;k<0;k++)ev.push({s:k*sec,k:'c'});
  let i=0;
  for(let g=0;g<b*4;g++){const s=g*q;while(i+1<names.length&&start[i+1]<=s+.001)i++;const c=names[i],first=Math.abs(start[i]-s)<.001,h=bat().find(x=>x[0]===g%16);
    if(h||first)ev.push({s,k:'s',c,up:first?0:h[1],v:(first?1:h[2])*.42,l:(first?.5:h[3])*sec});
    ev.push({s,k:'p',g:g%8});
    if(g%8===0||g%8===6||first&&g%4===0){const r=pc(c),m=(r<4?48:36)+r;ev.push({s,k:'b',m:m>52?m-12:m,v:g%8===6?.25:.4,l:g%8===6?.25*sec:.8*sec})}
  }
  ev.sort((a,b)=>a.s-b.s);
}
// ---- nível 3: a música original (arquivo do aparelho ou player do YouTube)
let yt=null,M=null,api,murl=null;
const idb=(m,fn)=>new Promise(r=>{try{const o=indexedDB.open('cavaco',1);o.onupgradeneeded=()=>o.result.createObjectStore('a');o.onerror=()=>r();o.onsuccess=()=>{const q=fn(o.result.transaction('a',m).objectStore('a'));q.onsuccess=()=>r(q.result);q.onerror=()=>r()}}catch(e){r()}});
const loadApi=()=>api||(api=new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const e=document.createElement('script');e.src='https://www.youtube.com/iframe_api';e.onerror=()=>{api=null;no()};document.head.append(e);setTimeout(no,12000)}));
const vPlay=()=>!!M&&M.playing(),vNow=()=>M&&!first?M.now():lead;
const manual=()=>mode==='me';
const vMsg=t=>{$('vm').textContent=t;$('vm').hidden=!t};
function killV(){micOff();cancelAnimationFrame(raf);M=null;try{yt?.destroy()}catch(e){}yt=null;const v=$('mv');v.pause();v.removeAttribute('src');v.load();v.hidden=true;if(murl)URL.revokeObjectURL(murl);murl=null;$('vb').hidden=true;$('vf').innerHTML='<div id="yp"></div>'}
// monta a linha do tempo: marcada, encaixada pelo áudio ou estimada pela duração
function timeline(dur){
  if(S.cal){setTl(S.cal.tl);total=dur||S.cal.end;belt();return}
  const w=weights(P);seq=null;names=nm0;
  if(S.et?.length===names.length)start=S.et.slice();
  else{const W=w.reduce((a,b)=>a+b,0),intro=P.out.some(l=>l.k==='sec'&&/intro/i.test(l.t));let a=dur*.05,k=dur*.9/W;
    if(S.bpm&&FAM(S.id)){const q=60/S.bpm,off=intro?1:Math.min(16*q,dur*.08),m=[1,2,.5].sort((x,y)=>Math.abs(W*q*x+off-dur*.95)-Math.abs(W*q*y+off-dur*.95))[0];a=off;k=q*m}
    let p=a;start=w.map(x=>{const t=p;p+=x*k;return t})}
  total=dur||start[start.length-1]+4;belt();
}
// sequência real da gravação: o mesmo trecho da cifra pode aparecer várias vezes
function setTl(tl){seq=tl.map(x=>x[1]);start=tl.map(x=>x[0]);names=seq.map(i=>nm0[i])}
// a pessoa avisa que trocou agora: acerta este acorde; se o próximo aviso der o mesmo atraso, desloca a música toda
function fixNow(){
  const t=vNow();let j=cur;if(t<start[0])j=0;else if(j+1<names.length&&start[j+1]-t<t-start[j])j++;
  const d=t-start[j];noteFix(t,start[j],seq?seq[j]:j);let msg='Acertei este acorde';
  if(lf&&lf.j!==j&&Math.abs(lf.j-j)<13&&Math.abs(d)>.15&&Math.abs(d-lf.d)<.3){start[lf.j]-=lf.d;const m=(d+lf.d)/2;if(useYT&&S.cal){put(S.id,{off:(S.off||0)+m});S=get(S.id)}else for(let i=0;i<start.length;i++)start[i]+=m;lf=null;msg='Acertei a música inteira'}
  else if(S.cal){start[j]=Math.min((start[j+1]??1e9)-.1,Math.max((start[j-1]??-9)+.1,t));lf={j,d}}
  else{for(let i=j;i<start.length;i++)start[i]+=d;for(let i=j-1;i>=0&&start[i]>=start[i+1];i--)start[i]=start[i+1]-.2;lf={j,d}}
  if(S.cal){const c={...S.cal,tl:start.map((x,k)=>[+x.toFixed(2),seq[k]])};put(S.id,{cal:c});S.cal=c}else{put(S.id,{et:start.map(x=>+x.toFixed(2))});S.et=st.songs[S.id].et}
  cur=-1;belt();draw();tip(msg);
}
let tipT;const tip=t=>{$('yS').textContent=t;clearTimeout(tipT);tipT=setTimeout(()=>{if(scr==='play')goUI()},2600)};
// histórico das calibragens, para achar erros depois. Guarda acordes e medidas, nunca a letra nem o som
const VER='5';
function note1(r,how,dur){
  const l={v:VER,d:new Date().toISOString().slice(0,16),id:S.id,n:S.name,how,dur:Math.round(dur||0),ok:!!good(r),ch:P.chords.join(' '),w:weights(P).join(' '),ln:P.out.map(o=>o.k==='sec'?'['+o.t+']':o.k==='ln'?o.seg.filter(g=>g.c!=null).length:'').filter(x=>x!=='').join(' '),fix:[]};
  if(r)Object.assign(l,{fit:+r.fit.toFixed(3),gain:+r.gain.toFixed(3),cover:+r.cover.toFixed(2),bpm:+r.bpm.toFixed(2),sh:r.sh,m:r.m,ph:r.ph,b0:r.b0,q:r.q,tl:r.tl.map(x=>x.join(':')).join(' ')});
  const a=[...(st.log||[]),l].slice(-20);a.slice(0,-5).forEach(x=>delete x.q);st.log=a;save();
}
function noteFix(t,from,i){const l=(st.log||[]).filter(x=>x.id===S.id).pop();if(l){l.fix=[...l.fix,[+t.toFixed(2),+from.toFixed(2),i]].slice(-60);save()}}
async function report(){
  const L=(st.log||[]).filter(x=>x.id===S.id).slice(-3),f=new File([JSON.stringify({app:'Roda de cavaquinho',v:VER,ua:navigator.userAgent,logs:L},null,1)],'calibragem.txt',{type:'text/plain'});
  try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'Calibragem'});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
// guarda o que o app aprendeu ouvindo: tempo, ordem dos trechos, tom e andamento
const good=r=>r&&r.fit>.25&&r.gain>.25&&r.cover>.45;
function learnt(r,o={}){put(S.id,{off:0,cal:{tl:r.tl,end:r.end,sh:r.sh,...o.c},bpm:Math.round(r.bpm*10)/10,bd:r.bd,bs:1,et:null,...(o.au?{au:1}:{})});S=get(S.id)}
async function fitAll(x,C,step){const b=FAM(S.id)?.bpm,on=await onsets(x);let r=await fit(P,x,C,{on,bpm:b});if(b&&!good(r)){step?.();const q=await fit(P,x,C,{on});if(q&&(!r||q.fit>r.fit))r=q}return r}
// janela do trecho dentro da gravação: a primeira vez em que ele toca por inteiro
function span(){
  W0=0;W1=1e9;if(!blk||!start.length)return;const at=i=>SB.find(b=>i>=b.a&&i<b.b)?.key,L=blk.b-blk.a;let i=0;
  while(i<start.length){if(at(seq?seq[i]:i)!==blk.key){i++;continue}const i0=i;while(i<start.length&&at(seq?seq[i]:i)===blk.key&&i-i0<L)i++;if(i-i0>=L*.7){W0=start[i0];W1=start[i]??total;return}}
}
function ready(m,dur){M=m;vMsg('');timeline(dur);span();first=true;lead=W0>0?Math.max(0,W0-2.5):0;M.rate(mic?1:speed);bar();goUI();loop()}
const go1=()=>{if(first){first=false;M.play();if(lead>0||M.now()>1)M.seek(lead)}else M.play()};
async function openV(){
  const id=S.id,same=()=>scr==='play'&&mode==='vid'&&S.id===id;$('vb').hidden=false;vMsg('Abrindo...');
  const f=S.au&&await idb('readonly',o=>o.get(id));if(!same())return;
  if(f&&!S.cal&&!S.wm&&S.tv!==VER){const n=stage;show('song');stage=n;listen(f);return}
  useYT=!!(SITE&&S.yt&&S.src!=='au'&&!noYT.has(S.yt));
  if(!useYT){
    if(!f){vMsg('Falta escolher a música.');pick();return}
    const v=$('mv');murl=URL.createObjectURL(f);v.src=murl;v.hidden=false;
    v.onloadedmetadata=()=>{if(!same())return;$('vb').classList.toggle('snd',!v.videoWidth);ready({play:()=>v.play().catch(()=>{}),pause:()=>v.pause(),playing:()=>!v.paused&&!v.ended,now:()=>v.currentTime,seek:t=>v.currentTime=t,rate:x=>v.playbackRate=x},v.duration);if(!v.videoWidth)vMsg('Música do aparelho')};
    v.onplay=v.onpause=()=>goUI();v.onended=()=>finish();v.onerror=()=>{if(v.getAttribute('src'))vMsg('Este arquivo não abriu. Volte e escolha outro.')};return;
  }
  $('vb').classList.remove('snd');
  const bad=t=>{if(!same())return;noYT.add(S.yt);if(f){killV();openPlay('vid',blk);tip('O vídeo não abriu. Tocando pelo arquivo')}else vMsg(t)};
  try{await loadApi()}catch(e){bad('O vídeo não abriu. Confira a internet e tente de novo.');noYT.delete(S.yt);return}
  if(!same())return;let lr=0,lt=0,rt=1;
  yt=new YT.Player('yp',{videoId:S.yt,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0},events:{
    onReady:()=>{if(!same())return;const off=()=>S.off||0,dur=yt.getDuration()||S.cal?.dur||210;
      ready({play:()=>yt.playVideo(),pause:()=>yt.pauseVideo(),playing:()=>yt.getPlayerState()===1,rate:x=>{rt=x;yt.setPlaybackRate(x)},seek:t=>{lr=t+off();lt=performance.now();yt.seekTo(lr,true)},
        now:()=>{const x=yt.getCurrentTime()||0,t=performance.now();if(x!==lr){lr=x;lt=t}return(yt.getPlayerState()===1?lr+Math.min(.5,(t-lt)/1000)*rt:lr)-off()}},dur);
      const live=/ao vivo|\blive\b|\bdvd\b|ac[uú]stic/i.test(yt.getVideoData?.().title||''),dif=S.cal?.dur&&Math.abs(S.cal.dur-dur)>4;
      if((live||dif)&&S.okv!==S.yt)ask('Atenção',dif?'Este vídeo é outra gravação':'Esta gravação parece ser ao vivo',dif?'A duração é diferente da música que o app aprendeu. Os acordes vão sair do tempo.':'Ao vivo o tempo muda, e os acordes podem se perder. Prefira a gravação de estúdio.','Trocar o vídeo',()=>{show('song');pick()},'Usar assim mesmo',()=>{put(S.id,{okv:S.yt});S.okv=S.yt})},
    onStateChange:async e=>{if(e?.data===1&&first){first=false;if(lead>0)M.seek(lead)}if(e?.data!==0){goUI();return}
      if(mic){const ok=await micDone();if(ok)ask('','Pronto! O app aprendeu a música',S.cal.sh?'A gravação está em outro tom, então os nomes dos acordes mudam quando você toca com ela.':'Agora os acordes passam no tempo certo.','Continuar',()=>show('song'),'Fechar',()=>show('song'));
        else ask('','Não consegui acertar o tempo','O som pode ter ficado baixo, ou a cifra é de outra versão da música.','Tentar com o MP3',()=>{show('song');$('mf').click()},'Voltar',()=>show('song'));return}
      finish()},
    onError:()=>bad('Este vídeo não toca fora do YouTube. Abra Opções e troque o vídeo.')}});
}
const noYT=new Set();
// ouve pelo microfone enquanto a música toca e vai acertando o tempo ao vivo; o som não é guardado nem enviado
let mic=null;
function micOff(){if(!mic)return;const m=mic;mic=null;clearInterval(m.tm);try{m.n.disconnect();m.s.disconnect()}catch(e){}m.st.getTracks().forEach(t=>t.stop());m.c.close().catch(()=>{});return m}
async function micOn(){
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();
  const s=c.createMediaStreamSource(st),n=c.createScriptProcessor(4096,1,1),z=c.createGain();z.gain.value=0;
  const dur=yt?.getDuration()||300,x=new Float32Array(Math.ceil((dur+2)*SRA)),R=c.sampleRate/SRA,m={st,c,s,n,x,got:0,dur,top:0,id:S.id,C:[],f:chromaer(),busy:false,last:0};
  let exp=null;
  n.onaudioprocess=e=>{
    if(!vPlay())return exp=null;const d=e.inputBuffer.getChannelData(0),len=d.length/c.sampleRate,t1=vNow()-.12;
    let t0=t1-len;if(exp!=null&&Math.abs(exp-t0)<.35)t0=exp;exp=t0+len;
    const o=Math.round(t0*SRA),k=Math.floor(d.length/R);
    for(let i=0;i<k;i++){const a=Math.floor(i*R),b=Math.max(a+1,Math.floor((i+1)*R));let v=0;for(let q=a;q<b;q++)v+=d[q];if(o+i>=0&&o+i<x.length)x[o+i]=v/(b-a)}
    m.got+=len;m.top=Math.min(x.length,Math.max(m.top,o+k))};
  s.connect(n);n.connect(z).connect(c.destination);m.tm=setInterval(()=>liveFit(m),700);mic=m;
}
const loud=m=>{let e=0,n=0;for(let i=0;i<m.top;i+=50){e+=Math.abs(m.x[i]);n++}return n&&e/n>.0004};
function frames(m){const T=Math.floor((Math.min(m.top,m.dur*SRA)-FN)/HOP);while(m.C.length<T)m.C.push(m.f(m.x,m.C.length))}
// a cada poucos segundos, refaz o encaixe com o que já ouviu e prevê o que vem
async function liveFit(m){
  if(m!==mic||m.busy)return;frames(m);const t=m.top/SRA;if(t<24||t-m.last<10||!loud(m))return;m.busy=true;m.last=t;
  try{const x=m.x.subarray(0,m.top),r=await fit(P,x,m.C.slice(),{bpm:FAM(m.id)?.bpm,part:1});
    if(m===mic&&good(r)){const tl=r.tl.slice(),w=weights(P),q=60/r.bpm*r.m;let[a,i]=tl[tl.length-1];
      while(i+1<P.chords.length&&a<m.dur){a+=(r.bd[i]?r.bd[i]*60/r.bpm:w[i]*q);tl.push([a,++i])}
      nm0=P.chords.map(c=>{const y=r.sh?transpose(c,r.sh):c;return isEasy()?easy(y):y});setTl(tl);total=m.dur;cur=-1;belt();bar();draw();if(!m.hit){m.hit=1;goUI()}}
  }catch(e){}m.busy=false}
async function micDone(){
  const m=micOff();if(!m||m.id!==S.id||m.got<m.dur*.6||!loud(m))return false;
  $('dW').showModal();$('wT').textContent='Guardando o tempo da música...';$('wB').style.width='70%';let ok=false;
  try{frames(m);const r=await fitAll(m.x.subarray(0,Math.floor(m.dur*SRA)),m.C);ok=good(r);note1(r,'microfone',m.dur);if(ok)learnt(r,{c:{dur:m.dur,how:'mic'}})}catch(e){}
  $('dW').close();return ok;
}
// antes de tocar com a música, o app precisa aprender o tempo dela
function prep(go){ask('Só uma vez por música','Falta aprender o tempo da música','Escolha o MP3 da mesma gravação de estúdio. O app analisa em segundos, em silêncio, e depois toca pelo vídeo.','Escolher o MP3',()=>$('mf').click(),SITE&&S.yt?'Não tenho: ouvir pelo microfone':'Agora não',()=>{if(!(SITE&&S.yt))return;stage=null;S.wm=1;openPlay('vid')},'Tocar com o tempo aproximado',()=>{S.skip=1;go()})}
async function micStart(){try{await micOn()}catch(e){S.wm=0;ask('','Sem o microfone','Libere o microfone no navegador ou use o MP3 da música.','Escolher o MP3',()=>{show('song');$('mf').click()},'Voltar',()=>show('song'));return}M?.rate(1);first=true;lead=0;go1();goUI()}
// escuta o arquivo em silêncio e encaixa os acordes
async function listen(f){
  const n0=stage;put(S.id,{tv:VER});
  $('dW').showModal();const say=(t,p)=>{$('wT').textContent=t;$('wB').style.width=Math.round(p*100)+'%'};say('Abrindo a música...',.05);let ok=false;
  try{
    const buf0=await f.arrayBuffer(),A=window.OfflineAudioContext||window.webkitOfflineAudioContext,au=await new Promise((y,n)=>new A(1,1,44100).decodeAudioData(buf0,y,n));
    if(au.duration>900)throw 0;
    const o=new A(1,Math.ceil(au.duration*SRA),SRA),b=o.createBufferSource();b.buffer=au;b.connect(o.destination);b.start();const x=(await o.startRendering()).getChannelData(0);
    const C=await chroma(x,p=>say('Analisando em silêncio...',.1+p*.6));say('Encaixando os acordes...',.8);
    const r=await fitAll(x,C);ok=good(r);note1(r,'mudo',au.duration);if(ok)learnt(r,{au:1,c:{dur:au.duration,how:'mudo'}});
  }catch(e){}
  if(!ok)put(S.id,{au:1,cal:null,et:null});
  await idb('readwrite',o=>o.put(f,S.id));$('dW').close();S=get(S.id);
  if(scr==='song')show('song');const g=()=>n0?runN(n0,1):show('song');
  if(!ok)ask('','Esta cifra não combinou com a gravação','Pode ser de outra versão da música. Dá para tocar com o tempo aproximado ou colar outra cifra.','Tocar assim mesmo',()=>{S.skip=1;g()},'Colar outra cifra',()=>paste(S.id));
  else ask('','Pronto!',S.cal.sh?'Os acordes estão no tempo da música. A gravação está em outro tom, então os nomes mudam neste nível.':'Os acordes estão no tempo da música, com as repetições.','Continuar',g,'Voltar');
}
const now=()=>mode==='vid'?vNow():on?(ac.currentTime-t0)*speed:pos;
const seek=()=>{t0=ac.currentTime+.08-pos/speed;ei=ev.findIndex(e=>e.s>=pos-.005);if(ei<0)ei=ev.length};
async function startA(){await boot();done=false;if(pos>=total-.05||pos<=0)pos=-240/S.bpm;on=true;seek();goUI();tm=setInterval(sched,30);loop()}
function halt(){if(mode==='vid')killV();if(on)pos=Math.max(0,now());on=false;clearInterval(tm);cancelAnimationFrame(raf);if(ac)live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.03));live=[];$('cnt').textContent=''}
function sched(){
  const p=now();if(rep&&p>=rep[1]){go2(rep[0]);return}if(p>=total){halt();pos=0;finish();return}
  while(ei<ev.length&&ev[ei].s<p+.15*speed){const e=ev[ei++],w=Math.max(ac.currentTime+.002,ac.currentTime+(e.s-p)/speed);
    if(e.k==='c')click(w);else if(e.k==='s')strum(e.c,w,e.up,e.v,e.l/speed);else if(e.k==='b')note(e.m,w,e.v,e.l/speed,900);
    else{tick(w,[.07,.02,.03,.06,.04,.02,.06,.03][e.g],7500,.05);if(e.g===4)surdo(w,.38)}}
}
function loop(){draw();if(on||mode==='vid'&&M)raf=requestAnimationFrame(loop)}
// linha do tempo: trechos coloridos, arrastar para voltar ou avançar
const mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},lim=()=>mode==='vid'?[blk?Math.max(0,W0-2.5):0,Math.min(W1,total)]:[0,total];
function bar(){
  const[a,b]=lim();segs=[];if(!start.length||mode==='me')return;const B=mode==='vid'||!blk?SB:null;
  if(B)start.forEach((t,i)=>{const k=B.find(x=>{const q=seq?seq[i]:i;return q>=x.a&&q<x.b}),l=segs[segs.length-1],back=i&&seq&&seq[i]!==seq[i-1]+1;if(l&&l.x===k&&!back)return;if(l)l.b=t;segs.push({a:t,b:total,x:k,n:k?.n||''})});
  else segs=[{a:0,b:total,n:blk.n}];
  const H=['#ff8a1f','#2f8f86','#c9862b','#4d74b8','#a3517f','#6b7d3a'],id=[...new Set(SB.map(x=>x.key))];
  $('tb').innerHTML=segs.filter(s=>s.b>a&&s.a<b).map(s=>{const l=Math.max(a,s.a),w=(Math.min(b,s.b)-l)/(b-a)*100;return`<i style="left:${(l-a)/(b-a)*100}%;width:calc(${w}% - 2px);background:${H[Math.max(0,id.indexOf(s.x?.key))%6]}">${w>17?esc(s.n):''}</i>`}).join('')+'<b id="th"></b>';
  $('tr').min=a;$('tr').max=b;$('tz').textContent=mmss(b-a);
}
const segAt=p=>segs.find(s=>p>=s.a-.05&&p<s.b);
function go2(t){const[a,b]=lim();t=Math.max(a,Math.min(b-.3,t));done=false;if(mode==='vid'){if(!M)return;if(first)lead=t;else M.seek(t)}else{pos=t;if(on){live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.02));live=[];seek()}}cur=-1;draw()}
function tline(p){const[a,b]=lim(),x=Math.max(0,Math.min(1,(p-a)/(b-a||1)));const th=$('th');if(th)th.style.left=x*100+'%';if(document.activeElement!==$('tr')||!drag)$('tr').value=p;const t=mmss(p-a);if($('ta').textContent!==t){$('ta').textContent=t;const n=(rep?'Repetindo: ':'')+(segAt(p)?.n||'');$('tn').textContent=n;$('tr').setAttribute('aria-valuetext',t+' '+n)}}
let drag=false;
function draw(){
  const p=now();if(mode==='auto')handAt(on?p:-1);let i=0;if(manual())i=Math.max(0,cur);else while(i+1<names.length&&start[i+1]<=p+.02)i++;if(!manual())tline(p);
  if(mode==='vid'&&M&&!first&&!mic){if(rep&&p>=rep[1]){go2(rep[0]);return}if(blk&&p>=W1&&!done){done=true;M.pause();finish();return}}
  $('cnt').textContent=on&&mode!=='vid'&&p<0?Math.min(4,Math.ceil(-p*S.bpm/60)):'';
  $('belt').style.transform=`translateX(${-(manual()?start[i]:p)*px}px)`;if(i!==cur||!$('nn').textContent)setCur(i);
}
function setCur(i){
  cur=i;const c=names[i];$('nn').textContent=c;$('nxn').textContent=names[i+1]||'Fim';neck($('neck'),c,K,shape(c));
  document.querySelectorAll('#play .cur').forEach(e=>e.classList.remove('cur'));document.querySelectorAll('.act').forEach(e=>e.classList.remove('act'));
  document.querySelectorAll(`#belt [data-b="${i}"],#sheet [data-i="${seq?seq[i]:i}"]`).forEach(e=>{e.classList.add('cur');e.closest('.ln')?.classList.add('act')});
  const sh=$('sheet'),e=sh.querySelector('.cur');if(e){const d=e.getBoundingClientRect().top-sh.getBoundingClientRect().top;if(d<6||d>sh.clientHeight*.5)sh.scrollTo({top:sh.scrollTop+d-sh.clientHeight*.12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
}
const SPN={.6:'Devagar',.75:'Devagar',.8:'Médio',1:'Normal'};
function goUI(){
  const v=mode==='vid',m=manual(),g=$('go'),pl=v?vPlay():on;
  g.innerHTML=m?(cur>=names.length-1?'Terminei':'Próximo acorde'):ic(pl?'pause':'play');g.setAttribute('aria-label',m?g.textContent:pl?'Pausar':'Tocar');g.classList.toggle('rd',!m);
  $('bk').hidden=!m;$('tl').hidden=m||!!mic;for(const k of['sp','b5','f5','lp'])$(k).hidden=m||!!mic;$('rv').hidden=!v||!!mic;$('ep').hidden=!m||EAR.on()||!navigator.mediaDevices?.getUserMedia;
  $('sp').textContent=SPN[speed]||'Normal';$('lp').classList.toggle('on',!!rep);$('lp').setAttribute('aria-pressed',!!rep);$('lane').hidden=m;$('hd').hidden=m||v;
  $('yS').textContent=m?(EAR.on()?'Toque o acorde. Eu ouço e passo para o próximo':'Faça o acorde, toque e aperte Próximo'):mic?(mic.hit?'Tempo encontrado. Pode tocar junto':'Ouvindo para achar o tempo...'):S.wm&&v?'Aperte tocar e deixe o som sair pelo celular':'Troque quando chegar na linha branca';$('play').classList.toggle('v',!m);$('play').classList.toggle('vi',v);
}
function belt(){
  if(mode==='vid')$('sheet').querySelectorAll('[data-i]').forEach(b=>b.textContent=nm0[+b.dataset.i]);
  const g=start.slice(1).map((s,i)=>s-start[i]).sort((a,b)=>a-b);px=Math.max(36,Math.min(130,110/Math.max(.4,g[g.length>>3]||2)));
  $('belt').innerHTML=names.map((c,i)=>`<i data-b="${i}" style="left:${start[i]*px}px;width:${Math.max(8,((start[i+1]??total)-start[i])*px-4)}px">${esc(c)}</i>`).join('');
}
function openPlay(m,f=null){
  halt();mode=m;blk=f;P=f&&m!=='vid'?(P=PF,slice(f)):PF;BD=f&&m!=='vid'?S.bd?.slice(f.a,f.b):S.bd;pos=0;cur=-1;seq=null;rep=null;done=false;lf=null;tt0=0;first=true;lead=0;W0=0;W1=1e9;
  nm0=names=P.chords.map(c=>{const t=m==='vid'&&S.cal?.sh?transpose(c,S.cal.sh):c;return isEasy()?easy(t):t});build();hand();hg=-1;$('yT').textContent=f?f.n:S.name;$('nn').textContent='';belt();
  $('sheet').innerHTML=P.out.map(l=>l.k==='gap'?'<div style="height:10px"></div>':l.k==='sec'?`<div class="sec">${esc(l.t)}</div>`:`<div class="ln">${l.seg.map(g=>`<span class="sg">${g.c!=null?`<button data-i="${g.c}">${esc(names[g.c])}</button>`:l.seg.some(x=>x.c!=null)?'<i></i>':''}<span>${esc(g.t||'')}</span></span>`).join('')}</div>`).join('');
  $('sheet').scrollTop=0;show('play');bar();draw();goUI();if(m==='vid')openV();if(m==='me')earGo();else EAR.stop();
}
// ---- o app ouve o cavaquinho e confere o acorde
const pcs=c=>shape(c).map((f,k)=>(OPEN[k]+f)%12);
function earSet(){if(!EAR.on())return;if(scr==='learn'){const c=lc[li];EAR.wait(pcs(c),()=>{EAR.wait(null);$('eo').textContent='Isso! Saiu o '+c;$('eo').className='ok';setTimeout(()=>{if(scr==='learn'&&lc[li]===c)$('got').click()},900)})}
  else if(scr==='play'&&mode==='me')EAR.wait(pcs(names[cur]),()=>step(1))}
async function earGo(ask1){if(!st.ear&&!ask1)return;try{await EAR.start();st.ear=1;save()}catch(e){st.ear=0;save();if(ask1)ask('','Sem o microfone','Libere o microfone para este site no navegador. Dá para seguir sem ele, apertando o botão.','Entendi',()=>{},'Fechar')}if(scr==='learn')earUI();else if(scr==='play'){goUI();earSet()}else EAR.stop()}
function earUI(){const o=EAR.on();$('eb').hidden=o||!navigator.mediaDevices?.getUserMedia;$('eo').hidden=!o;$('eo').className='';$('eo').textContent='Toque o acorde. Estou ouvindo...';earSet()}
function step(ear){if(cur>=names.length-1){finish();return}if(!tt0)tt0=performance.now();setCur(cur+1);goUI();if(!ear){EAR.quiet(1500);hearC(names[cur])}earSet()}
// ao terminar
function ask(s,t,d,a,fa,b,fb,c,fc){$('dG').hidden=true;$('dC').hidden=!c;$('dC').textContent=c||'';$('dC').onclick=()=>{$('dlg').close();fc()};$('dS').textContent=s;$('dS').hidden=!s;$('dT').textContent=t;$('dD').textContent=d;$('dA').textContent=a;$('dB').textContent=b;$('dA').onclick=()=>{$('dlg').close();fa()};$('dB').onclick=()=>{$('dlg').close();fb&&fb()};$('dlg').showModal()}
function finish(){
  if(mode!=='me'&&!on)draw();
  if(les!=null){goUI();const i=les;if(!doneL().includes(i))doneL().push(i);streak();
    if(i===AULAS.length-1)ask('','Você terminou o curso!','Agora escolha um pagode e siga tocando.','Escolher um pagode',()=>show('home'),'Repetir',startA);
    else ask('','Aula concluída!','Se saiu enrolado, repita. É assim que a mão aprende.','Próxima aula',()=>lesson(i+1),'Repetir',startA);return}
  if(!stage){goUI();show('song');return}
  const n=stage;let k=1,d='';
  if(n.ty==='t'){const s=tt0?(performance.now()-tt0)/1000/Math.max(1,names.length-2):9;k=s<=2.5?3:s<=5?2:1;d=`Cada troca levou ${s.toFixed(1).replace('.',',')} segundos. ${k<3?`Abaixo de ${k<2?5:'2,5'} vale ${k+1} estrelas.`:'Mão rápida!'}`}
  else{k=speed>=1?3:speed>=.75?2:1;d=k<3?'Na próxima, suba a velocidade para ganhar mais estrelas.':n.ty==='F'||n.ty==='G'?'Do começo ao fim, na velocidade de verdade.':'Na velocidade de verdade!'}
  award(n,k,d);
}
function streak(){const f=x=>new Date(x-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),t=f(Date.now()),y=f(Date.now()-864e5),d=st.days||{n:0};if(d.l!==t)st.days={l:t,n:d.l===y?d.n+1:1};save()}
function award(n,k,d){
  const b=S.pr?.[n.id]||0;put(S.id,{pr:{...S.pr,[n.id]:Math.max(b,k)}});S=get(S.id);streak();if(scr==='play')goUI();
  const x=nextN(),last=n.id==='fim',end=n.f&&!ND.some(y=>y.f===n.f&&!S.pr[y.id]);
  ask(n.f?`Fase ${n.i+1}: ${n.f.n}`:'Desafio final',last?'Você tocou a música!':end?'Fase vencida!':'Desafio vencido!',d,x&&x.id!==n.id?'Próximo: '+ttl(x):'Ver a trilha',()=>x&&x.id!==n.id?runN(x):show('song'),n.ty==='a'?'Ver a trilha':k<3?'Tentar mais estrelas':'Repetir',()=>{if(n.ty==='a'){show('song');return}if(k<3&&n.ty!=='t')speed=mode==='vid'?1:speed<.7?.8:1;runN(n,0,1)},n.ty==='a'?'':'Ver a trilha',()=>show('song'));
  $('dG').innerHTML=[1,2,3].map(i=>`<i class="${i<=k?'on':''}" style="animation-delay:${i*.18}s">${ic('star')}</i>`).join('');$('dG').hidden=false;$('dG').setAttribute('aria-label',k+' de 3 estrelas');
}
const LB={a:'Acordes',t:'Trocas',m:'Ritmo',v:'Música',F:'A música inteira',G:'A música inteira'},ttl=n=>n.f?{a:'acordes',t:'trocas',m:'ritmo',v:'tocar com a música'}[n.ty]+' · '+n.f.n:'a música inteira';
function runN(n,skip,keepSp){
  stage=n;les=null;st.last=S.id;save();P=PF;
  if(n.ty==='a'){learn(n.nw,()=>award(n,3,'Os dedos já sabem onde ir.'));return}
  if(n.ty==='t'){openPlay('me',n.f);return}
  if(n.ty==='m'||n.ty==='G'){if(!keepSp)speed=.6;openPlay('auto',n.f);return}
  if(!(SITE&&S.yt)&&!S.au){pick();return}
  const g=()=>{if(!keepSp)speed=n.ty==='F'?1:.75;openPlay('vid',n.f)};if(!S.cal&&!skip&&!S.skip&&!(S.au&&S.tv!==VER))prep(g);else g();
}
// ---- aprender acordes um por um
let lc=[],li=0,after;
function learn(list,then){lc=list;li=0;after=then;if(!lc.length){then();return}show('learn');learnUI();earGo()}
function learnUI(){
  const c=lc[li],s=shape(c),n=4,{r,bar}=fingers(s),nm=['','indicador','médio','anelar','mindinho'],h=[];
  $('dots').innerHTML=lc.map((_,i)=>`<i class="${i<=li?'on':''}"></i>`).join('');$('cN').textContent=c;diagram($('cD'),c,K,s);
  if(bar)h.push([1,`Deite o indicador na casa ${bar[2]}, da ${n-bar[0]}ª até a ${n-bar[1]}ª corda`]);
  s.map((f,i)=>({f,i,d:r[i]})).filter(x=>x.f>0&&!(bar&&x.f===bar[2])).sort((a,b)=>a.d-b.d).forEach(x=>h.push([x.d,`Dedo ${nm[x.d]}: casa ${x.f}, ${n-x.i}ª corda`]));
  if(!h.length)h.push(['0','Nenhum dedo: toque as quatro cordas soltas']);
  $('cH').innerHTML=h.map(([a,b])=>`<div class="how"><b>${a}</b><span>${b}</span></div>`).join('');
  $('cX').textContent='A 1ª corda é a mais fina. A casa é o espaço entre os ferrinhos.';$('got').textContent=li===lc.length-1?'Consegui':'Consegui, próximo';earUI();
}
$('eb').onclick=$('ep').onclick=()=>earGo(1);$('hear').onclick=()=>{EAR.quiet(2600);hearC(lc[li])};$('got').onclick=()=>{if(li<lc.length-1){li++;learnUI();$('learn').scrollTop=0}else{EAR.wait(null);after()}};
// ---- aulas
function lesson(i){
  const a=AULAS[i];
  ask(`Aula ${i+1} de ${AULAS.length}`,a.t,a.d,'Começar',()=>{les=i;if(a.tun){show('tuner');return}load(a.id);speed=a.sp<=.7?.6:a.sp<1?.8:1;learn(a.n||[],()=>openPlay('auto'))},'Agora não');stage=null;
}
$('tOk').onclick=()=>{if(!doneL().includes(0))doneL().push(0);save();lesson(1)};
// ---- telas
const row=s=>{const n=Object.values(s.pr||{}).reduce((a,b)=>a+b,0);return`<button class="it" data-o="${esc(s.id)}">${cover(s.id)}<span>${esc(s.name)}<small>${esc(s.artist||'')}</small></span><em>${n?n+' ★':s.raw?'Começar':'Colar cifra'}</em></button>`};
const stx=k=>'★★★'.slice(0,k)+'☆☆☆'.slice(k);
const R={
  home(){const n=doneL().length,k=AULAS.findIndex((_,i)=>!doneL().includes(i)),i=k<0?0:k,L=st.last&&st.songs[st.last]?.raw?get(st.last):null,tot=Object.values(st.songs).reduce((a,s)=>a+Object.values(s.pr||{}).reduce((x,y)=>x+y,0),0);
    $('pts').innerHTML=tot||st.days?`<span>${tot} ★</span><span>${st.days?.n||0} ${st.days?.n===1?'dia':'dias'} seguidos</span>`.replace('1 dia seguidos','1 dia seguido'):'';
    if(L){load(L.id);const x=nextN();$('hero').innerHTML=inst(K)+`<small style="color:#ffe0b8">Continue de onde parou</small><b>${esc(L.name)}</b><button class="cta" data-o="${esc(L.id)}">${x?esc(cap(ttl(x))):'Tocar de novo'}</button>`}
    else $('hero').innerHTML=inst(K)+`<small style="color:#ffe0b8">${n?`Aula ${i+1} de ${AULAS.length}`:'Nunca tocou? Comece aqui'}</small><b>${n?AULAS[i].t:'Curso do zero'}</b><button class="cta" data-l="${i}">${n?'Continuar':'Começar'}</button>`;
    $('crs').hidden=!L;$('crs').innerHTML=`<span>Curso do zero<small>${n} de ${AULAS.length} aulas</small></span><em>${n?'Continuar':'Ver aulas'}</em>`;
    const m=Object.keys(st.songs).filter(x=>st.songs[x].raw&&!BASE.some(b=>b.id===x)&&!FAM(x)).map(get),f=FAMOSAS.map(x=>get(x.id));
    $('fam').innerHTML=[...m,...f.filter(x=>x.raw),...f.filter(x=>!x.raw)].map(row).join('');$('rdy').innerHTML=ORIG.map(f=>row(get(f.id))).join('')},
  course(){$('cL').innerHTML=AULAS.map((a,i)=>`<button class="it" data-l="${i}"><span>${i+1}. ${a.t}</span><em>${doneL().includes(i)?'Feita':''}</em></button>`).join('')},
  song(){load(S.id);stage=null;const x=nextN(),mx=ND.length*3,s0=stars();$('sT').textContent=S.name;$('sA').textContent=S.artist||'';$('pb').style.width=s0/mx*100+'%';$('pt').textContent=`${s0} de ${mx} ★`;
    const node=n=>{const k=S.pr?.[n.id]||0;return`<button class="no${k?' ok':n===x?' nx':''}" data-n="${esc(n.id)}"><span class="bo">${n.ty==='m'?'<b>↓↑</b>':ic({a:'hand',t:'loop',v:'play',F:'cup',G:'cup'}[n.ty])}</span><span>${LB[n.ty]}</span><small aria-label="${k} de 3 estrelas">${stx(k)}</small></button>`};
    $('ways').innerHTML=FZ.map((f,i)=>`<div class="fz"><small>Fase ${i+1}</small><h2>${esc(f.n)}</h2><div class="nd">${ND.filter(n=>n.f===f).map(node).join('')}</div></div>`).join('')+`<div class="fz fi"><small>Desafio final</small><div class="nd">${node(ND[ND.length-1])}</div></div>`;
    $('ct').textContent=x?(s0?'Continuar: ':'Começar: ')+ttl(x):'Tocar a música';$('ct').onclick=()=>runN(x||ND[ND.length-1]);$('og').hidden=BASE.some(b=>b.id===S.id)},
  tuner(){$('tB').innerHTML=[[74,'Ré (fina)'],[71,'Si'],[67,'Sol'],[62,'Ré (grossa)']].map(([m,t],i)=>`<button data-m="${m}" style="display:flex;justify-content:space-between;align-items:center;min-height:62px;margin-bottom:8px"><span>${i+1}ª corda</span><b style="font-size:22px;color:var(--gold)">${t}</b></button>`).join('')}
};
let scr='';
const cap=t=>t[0].toUpperCase()+t.slice(1);
function pick(){$('mY').hidden=!SITE;$('mN').hidden=SITE;$('yl').value=S.yt?'https://youtu.be/'+S.yt:'';$('ye').textContent='';$('dY').showModal()}
function show(id){if(id!=='play'){halt();if(mode==='vid')mode='me'}if(id!=='play'&&id!=='learn')EAR.stop();scr=id;document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);R[id]?.();if(id!=='play')$(id).scrollTop=0}
function back(){if(scr==='play'||scr==='learn'){if(les!=null){les=null;show('home')}else show('song')}else{les=null;try{localStorage.removeItem('cavaco1p')}catch(e){}show('home')}}
function openSong(id){les=null;const s=get(id);if(!s.raw){paste(id);return}load(id);show('song')}
// ---- colar cifra
let pid=null;
const keep=()=>{try{localStorage.cavaco1p=JSON.stringify({id:pid,r:$('raw').value,n:$('fn').value,t:Date.now()})}catch(e){}};
function check(){const p=parse($('raw').value),u=new Set(p.chords.map(easy)),v=$('raw').value.trim();$('found').textContent=!v?'':u.size?`Achei ${u.size} acordes. Pode continuar.`:'Não achei acordes. Copie a cifra inteira, com os acordes em cima da letra.';$('save').disabled=!u.size;keep()}
function link(){$('cc').href=FAM(pid)?.url||'https://www.cifraclub.com.br/?q='+encodeURIComponent($('fn').value)}
function paste(id,r='',n=''){pid=id;const s=id&&get(id);$('pT').textContent=s?s.name:'Colar outra música';$('pA').textContent=s?.artist||'';$('pNm').hidden=!!s;$('pV').hidden=!!FAM(id)||!SITE;$('pl').value=s?.yt?'https://youtu.be/'+s.yt:'';$('ple').textContent='';$('fn').value=n;$('raw').value=r;link();$('cc').textContent=FAM(id)?'Abrir a cifra':'Procurar a cifra';show('paste');check()}
$('raw').oninput=check;$('fn').oninput=()=>{link();keep()};
$('pk').innerHTML=['C','D','E','F','G','A','B','Cm','Dm','Em','Fm','Gm','Am','Bm','C7','D7','E7','F7','G7','A7','B7'].map(c=>`<button data-p="${c}">${c}</button>`).join('')+'<button data-p="" aria-label="Apagar o último" style="grid-column:span 4">Apagar o último</button>';
$('pk').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const v=$('raw').value.trimEnd();$('raw').value=b.dataset.p?(v?v+'  ':'')+b.dataset.p:v.replace(/\s*\S+$/,'');check()};
const YID=t=>t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
$('save').onclick=()=>{const id=pid||'u'+Date.now(),o=st.songs[id]||{},raw=$('raw').value,l=$('pl').value.trim(),y=!FAM(id)&&l?YID(l):null;if(!FAM(id)&&l&&!y){$('ple').textContent='Esse link não parece ser de um vídeo do YouTube.';$('pl').focus();return}
  st.songs[id]={...o,raw,pr:{},cal:null,et:null,bd:null,bs:1,tv:null,bpm:FAM(id)?.bpm,...(y?{yt:y,off:0}:{}),...(FAM(id)?{}:{name:$('fn').value.trim()||o.name||'Minha música'})};save();try{localStorage.removeItem('cavaco1p')}catch(e){}openSong(id)};
// ---- botões
$('rv').onclick=()=>{if(M&&!first)fixNow()};
$('og').onclick=()=>{$('ez').textContent=isEasy()?'Usar os acordes completos da cifra':'Usar acordes mais fáceis';$('rc').hidden=!S.cal;$('cv').hidden=!SITE&&!S.au;$('sc').hidden=!(S.au&&S.yt&&SITE);$('sc').textContent=S.src==='au'?'Tocar pelo vídeo do YouTube':'Tocar pelo arquivo, sem vídeo';$('rp').hidden=!(st.log||[]).some(x=>x.id===S.id);$('dO').showModal()};
$('dO').onclick=e=>{if(e.target.closest('button')||e.target===$('dO'))$('dO').close()};
$('rp').onclick=report;$('cv').onclick=pick;$('re').onclick=()=>paste(S.id,S.raw);$('sc').onclick=()=>{put(S.id,{src:S.src==='au'?'yt':'au'});show('song')};
$('rc').onclick=()=>{put(S.id,{cal:null,et:null,bd:null,off:0,tv:VER});S=get(S.id);show('song');prep(()=>runN(ND[ND.length-1],1))};
$('ez').onclick=()=>{put(S.id,{easy:!isEasy()});show('song')};
$('yx').onclick=()=>$('dY').close();
$('mf').onchange=()=>{const f=$('mf').files[0];$('mf').value='';if(!f)return;$('dY').close();listen(f)};
$('ys').onclick=()=>{const y=YID($('yl').value);if(!y){$('ye').textContent='Esse link não parece ser de um vídeo do YouTube.';return}
  const keep1=S.yt===y||S.cal?.how==='mudo';put(S.id,{yt:y,src:'yt',okv:null,...(S.yt===y?{}:{off:0}),...(keep1?{}:{cal:null,et:null,bd:null})});noYT.delete(y);S=get(S.id);$('dY').close();const n=stage;show('song');if(n&&(n.ty==='v'||n.ty==='F'))runN(n)};
$('other').onclick=()=>paste(null);
$('go').onclick=()=>{
  if(mode==='vid'){if(!M)return;if(vPlay())M.pause();else if(S.wm&&!mic&&useYT){S.wm=0;micStart()}else{if(done){done=false;go2(lim()[0])}go1()}return}
  if(mode==='me')step();else if(on){halt();goUI()}else startA()};
$('bk').onclick=()=>{setCur(Math.max(0,cur-1));goUI();EAR.quiet(1500);hearC(names[cur]);earSet()};
$('b5').onclick=()=>go2(now()-5);$('f5').onclick=()=>go2(now()+5);
$('tr').oninput=()=>{drag=true;go2(+$('tr').value)};$('tr').onchange=()=>{drag=false};
$('sp').onclick=()=>{const L=mode==='vid'?[.75,1]:[.6,.8,1],p=now();speed=L[(L.indexOf(speed)+1)%L.length];if(mode==='vid')M?.rate(speed);else if(on){pos=p;seek()}goUI()};
$('lp').onclick=()=>{const s=segAt(now())||segs[0];rep=rep||!s?null:[Math.max(lim()[0],s.a),Math.min(lim()[1],s.b)-.05];$('ta').textContent='';draw();goUI();tip(rep?'Vou repetir este trecho':'Repetição desligada')};
$('nb').onclick=()=>{if(!on&&mode!=='vid'){EAR.quiet(1500);hearC(names[Math.max(0,cur)])}};
$('sheet').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(mode==='me'){setCur(i);goUI();EAR.quiet(1500);hearC(names[i]);earSet();return}if(mic)return;const t=now(),k=start.map((x,q)=>[x,q]).filter(([,q])=>(seq?seq[q]:q)===i).sort((a,b)=>Math.abs(a[0]-t)-Math.abs(b[0]-t))[0];if(k)go2(k[0])};
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;
  if(t('[data-back]'))back();else if(b=t('[data-go]'))show(b.dataset.go);else if(b=t('[data-l]'))lesson(+b.dataset.l);else if(b=t('[data-o]'))openSong(b.dataset.o);
  else if(b=t('[data-m]'))boot().then(()=>note(+b.dataset.m,ac.currentTime+.03,.8,0,12000));
  else if(b=t('[data-n]')){const n=ND.find(x=>x.id===b.dataset.n),x=nextN();if(!n)return;if(S.pr?.[n.id]||n===x||!x)runN(n);else ask('','Pular para este desafio?','Os anteriores preparam a mão para ele. O recomendado agora é: '+ttl(x)+'.','Seguir a trilha',()=>runN(x),'Pular mesmo assim',()=>runN(n))}});
document.querySelectorAll('[data-back]').forEach(b=>b.innerHTML=ic('back'));$('og').innerHTML=ic('gear');
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on){halt();goUI()}EAR.stop()}else if(scr==='learn'||scr==='play'&&mode==='me')earGo()});
const ro=new ResizeObserver(()=>{if(scr==='play'&&names[cur])neck($('neck'),names[cur],K,shape(names[cur]))});ro.observe($('neck'));
if(SITE&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let inst0=null;const alone=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iphone|ipad/i.test(navigator.userAgent);
if(SITE&&!alone&&ios)$('ins').hidden=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst0=e;$('ins').hidden=false});addEventListener('appinstalled',()=>$('ins').hidden=true);
$('ins').onclick=()=>{if(inst0){inst0.prompt();inst0=null;$('ins').hidden=true}else ask('','Instalar no iPhone','No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.','Entendi',()=>{},'Fechar')};
let d=null;try{d=JSON.parse(localStorage.cavaco1p||'null')}catch(e){}
if(d&&Date.now()-d.t<36e5&&(!d.id||get(d.id)))paste(d.id,d.r,d.n);else show('home');
}
