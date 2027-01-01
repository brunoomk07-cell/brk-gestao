{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),K='cavaco';
let st={songs:{},stat:{}};
try{st={...st,...JSON.parse(localStorage.cavaco1||'{}')}}catch(e){}
let syncT=null;const save=()=>{try{localStorage.cavaco1=JSON.stringify(st)}catch(e){}if(CT.on()){clearTimeout(syncT);syncT=setTimeout(sync,5000)}};
for(const k in st.songs){const q=st.songs[k];if(q&&(q.vt||q.fx||q.ouv))for(const z of['vt','fx','ouv','sh','bpm','bs','ok'])delete q[z]}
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
    const a=await new Promise((y,n)=>ac.decodeAudioData(u.buffer,y,n)),d=a.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.03)i++;b[m]={a,o:Math.max(0,i/a.sampleRate-.002),p:SMPAF[m]}}));buf=b;await ownS()}
}
// sons gravados do cavaquinho da própria pessoa entram no lugar dos sons de fábrica
async function ownS(){if(!buf)return;const L=st.som===0?null:await idb('readonly',o=>o.get('som'));if(L?.length>=4){for(const k in buf)if(+k>=60)delete buf[k];for(const x of L){const a=ac.createBuffer(1,x.d.length,x.sr),c=a.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=x.d[i]/32767;buf[x.m]={a,o:0,p:x.p}}}}
function note(m,when,vol,len,cut=9000){
  const k=Object.keys(buf).map(Number).filter(x=>m<60?x<60:x>=60).reduce((p,x)=>Math.abs(x-m)<Math.abs(p-m)?x:p),s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();
  s.buffer=buf[k].a;s.playbackRate.value=2**((m-(buf[k].p??k))/12+(Math.random()-.5)*.004);f.type='lowpass';f.frequency.value=cut;
  g.gain.setValueAtTime(vol,when);if(len)g.gain.setTargetAtTime(0,when+len,.025);
  s.connect(f).connect(g).connect(bus);s.start(when,buf[k].o);return{s,g};
}
// palhetada: as cordas saem uma depois da outra; a batida seguinte abafa a anterior
function strum(c,when,up,vol,len,k0){
  live.forEach(x=>x.g.gain.setTargetAtTime(0,when,.012));live=[];
  if(k0==='x'){live=[];[0,1,2,3].forEach((k,n)=>note(OPEN[k]+5,when+n*.006,vol*.5,.018,1500));tick(when,vol*.55,1700,.05);return}
  const o=k0==='g'?[0,1]:[0,1,2,3];if(up)o.reverse();const s=shape(c);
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
  FZ=[...F.filter(x=>/refr/.test(x.key)),...F.filter(x=>!/refr/.test(x.key))].slice(0,6).map(half);trail();
}
// monta os desafios: cada fase vai do acorde solto até tocar o trecho com a gravação
const lnsOf=f=>{const L=[];for(let i=f.l0;i<f.l1;i++){const l=P.out[i];if(l.k==='ln'){const g=l.seg.filter(x=>x.c!=null);if(g.length)L.push([i,g[0].c,g[g.length-1].c+1])}}return L};
const move=(a,b)=>{const x=shape(a),y=shape(b);return x.reduce((s,f,i)=>s+(f===y[i]?0:1+Math.abs(f-y[i])*.4),0)};
function trail(){
  const seen=new Set(),pairs=new Set(),mus=!BASE.some(b=>b.id===S.id);ND=[['k1','Conhecer'],['k2','Afinar'],['k3','Ler o desenho'],['k4','As cordas'],['k5','A batida']].map(([id,lb])=>({id,ty:id,lb,w:1,i:-1}));
  FZ.forEach((f,i)=>{
    const all=names.slice(f.a,f.b),uq=[...new Set(all)],nw=uq.filter(x=>!seen.has(x));nw.forEach(x=>seen.add(x));
    const add=(ty,x={},id=ty)=>ND.push({id:f.key+':'+id,ty,f,i,lb:LB[ty],...x});
    if(nw.length)add('a',{nw});
    if(seen.size>2)add('q',{ch:[...new Set([...uq,...seen])].slice(0,8)});
    const pr=[];for(let k=f.a;k+1<f.b;k++){const a=names[k],b=names[k+1],q=[a,b].sort().join();if(a!==b&&!pairs.has(q)&&!pr.some(z=>z.q===q))pr.push({q,a:P.chords[k],b:P.chords[k+1],x:a,y:b,m:move(a,b)})}
    pr.sort((a,b)=>b.m-a.m).slice(0,2).forEach((z,k)=>{pairs.add(z.q);add('p',{pair:z,lb:z.x+' e '+z.y},'p'+k)});
    add('r',{lv:Math.min(i,2)});
    const L=lnsOf(f),sg=new Set();let c=0;if(L.length>2)for(let k=0;k<L.length&&c<4;k+=2){const e=L[Math.min(k+1,L.length-1)],sq=names.slice(L[k][1],e[2]).join();if(sg.has(sq))continue;sg.add(sq);c++;add('f',{lb:'Frase '+c,b:{n:f.n+' · frase '+c,key:f.key,l0:L[k][0],l1:e[0]+1,a:L[k][1],b:e[2]}},'f'+(c-1))}
    add('t');if(uq.length>1)add('o',{ch:uq});add('m');add('d');if(mus)add('v');
    if(i)add('j',{b:{n:FZ.slice(0,i+1).map(x=>x.n).join(' + '),jn:FZ.slice(Math.max(0,i-1),i+1)}});
  });
  if(mus){ND.push({id:'todo',ty:'G',lb:'Com o app',i:FZ.length});ND.push({id:'fim7',ty:'F',sp:.75,lb:'Devagar',i:FZ.length})}
  ND.push({id:'fim',ty:mus?'F':'G',lb:'A música inteira',i:FZ.length});
}
const LB={a:'Acordes',q:'Memória',p:'Dupla',r:'Batida',f:'Frase',t:'Trocas',o:'Ouvido',m:'Ritmo',d:'Sem olhar',v:'Música',j:'Juntar'};
// refrão escrito duas vezes seguidas: na trilha basta uma
function half(f){const L=[];for(let i=f.l0;i<f.l1;i++){const l=P.out[i];if(l.k==='ln'){const g=l.seg.filter(x=>x.c!=null);if(g.length)L.push([i,g[0].c,g.map(x=>easy(P.chords[x.c])).join()])}}
  const n=L.length/2;if(n>=3&&n%1===0){let ok=0;for(let i=0;i<n;i++)if(L[i][2].slice(-6)===L[i+n][2].slice(-6)||L[i][2]===L[i+n][2])ok++;if(ok>=n*.7)return{...f,l1:L[n][0],b:L[n][1]}}return f}
const slice=f=>f.P||(f.jn?join(f.jn.map(slice)):cutP(f)),join=A=>A.reduce((p,q)=>({out:[...p.out,...q.out.map(l=>l.k==='ln'?{...l,seg:l.seg.map(g=>g.c!=null?{...g,c:g.c+p.chords.length}:g)}:l)],chords:[...p.chords,...q.chords]}),{out:[],chords:[]}),bds=f=>!S.bd||f.P?null:f.jn?f.jn.flatMap(x=>S.bd.slice(x.a,x.b)):S.bd.slice(f.a,f.b);
const cutP=f=>({out:P.out.slice(f.l0,f.l1).map(l=>l.k==='ln'?{...l,seg:l.seg.map(g=>g.c!=null?{...g,c:g.c-f.a}:g)}:l),chords:P.chords.slice(f.a,f.b)});
const got=x=>(x.w?st.p0:S.pr)?.[x.id]||0,stars=()=>ND.reduce((n,x)=>n+(x.w?0:got(x)),0),newbie=()=>!st.skd&&!Object.keys(S.pr||{}).length&&!Object.values(st.songs).some(s=>Object.keys(s.pr||{}).length>2)&&doneL().length<3,nextN=()=>{const nb=newbie();return ND.find(x=>!got(x)&&(!x.w||nb))};
function load(id){halt();BTO=null;S=get(id);P=PF=parse(S.raw||'');BD=S.bd;blk=null;names=P.chords.map(c=>isEasy()?easy(c):c);pos=0;cur=-1;sections()}
// batida de samba e pagode ensinada para cavaquinho, a mesma do tamborim (teleco-teco), em 16 partes:
// baixo, baixo, baixo-cima, baixo, baixo, baixo, baixo-cima. [posição, para cima?, força, duração]
const BAT=[[0,0,1,.42],[2,0,.62,.3],[4,0,.85,.2],[5,1,.7,.42],[7,0,.9,.42],[9,0,.72,.42],[11,0,.9,.42],[13,0,.78,.2],[14,1,.72,.42]];
const PT=[[[0,0],[4,0],[8,0],[12,0]],[[0,0],[4,0],[6,1],[8,0],[12,0],[14,1]],[[0,0],[3,1],[4,0],[6,1],[8,0],[11,1],[12,0],[14,1]]];
// a mesma levada em 16 partes, com mais movimento de volta (Deixa Acontecer)
const BAT2=[[0,0,1,.24],[1,1,.6,.45],[3,1,.62,.24],[4,0,.92,.45],[6,1,.68,.45],[8,0,.95,.45],[10,1,.64,.24],[11,1,.62,.24],[12,0,.9,.24],[13,1,.62,.45],[15,1,.66,.24]];
let BTO=null;const bat=()=>BTO?BTO:S.id===FAMOSAS[0].id?BAT2:BAT;
function hand(){const B=bat();$('hd').innerHTML=Array.from({length:16},(_,g)=>{const h=B.find(x=>x[0]===g);return`<i data-g="${g}" class="${h?.[4]?'q'+h[4]:''}">${seta(h)}<small>${g%4?'':g/4+1}</small></i>`}).join('')}
let hg=-1;function handAt(p){const g=p<0?-1:Math.floor(p*S.bpm/15+.02)%16;if(g===hg)return;hg=g;$('hd').querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i===g))}
let aT0=0,goAt=null;
function build(){
  const sec=60/S.bpm,q=sec/4;start=[];ev=[];let b=0;
  const own=BASE.some(x=>x.id===S.id),w=weights(P);names.forEach((c,i)=>{start[i]=b*sec;b+=own?S.beats:Math.max(1,(BD?.[i]||w[i])*(S.bs||1))});b=Math.round(b*4)/4;total=b*sec;
  // música inteira já aprendida: usa a ordem e as durações da gravação original
  if(mode==='auto'&&!blk&&S.cal?.tl?.length){const L=S.cal.tl,z=L.findIndex(x=>x[1]>=0),T0=L[z][0];seq=[];start=[];for(const[t,i]of L.slice(z)){const q0=Math.round((t-T0)/sec);if(start.length&&q0*sec<=start[start.length-1]+.001)continue;start.push(q0*sec);seq.push(i)}names=seq.map(i=>i<0?WT:nm0[i]);b=Math.round(((S.cal.end||L[L.length-1][0]+2)-T0)/sec);b=Math.max(b,Math.round(start[start.length-1]/sec)+2);total=b*sec;aT0=T0}
  for(let k=-4;k<0;k++)ev.push({s:k*sec,k:'c'});
  let i=0;
  for(let g=0;g<b*4;g++){const s=g*q;while(i+1<names.length&&start[i+1]<=s+.001)i++;const c=names[i],first=Math.abs(start[i]-s)<.001,h=bat().find(x=>x[0]===g%16);
    if(c===WT)continue;
    if(h||first)ev.push({s,k:'s',c,up:first&&!h?0:h[1],v:(first&&!h?1:h[2])*.42,l:(first&&!h?.5:h[3])*sec,t:h?.[4]});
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
function killV(){const mm=micOff();if(mm)saveMic(mm).then(async x=>{if(!x||st.songs[x.id]?.fila)return;for(let i=0;i<40&&busyR.has(x.id);i++)await new Promise(r=>setTimeout(r,500));if(scr==='song'&&S?.id===x.id)selfFix(x.id)}).catch(()=>{});cancelAnimationFrame(raf);M=null;try{yt?.destroy()}catch(e){}yt=null;const v=$('mv');v.pause();v.removeAttribute('src');v.load();v.hidden=true;if(murl)URL.revokeObjectURL(murl);murl=null;$('vb').hidden=true;$('vf').innerHTML='<div id="yp"></div>'}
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
function setTl(tl){seq=tl.map(x=>x[1]);start=tl.map(x=>x[0]);names=seq.map(i=>i<0?WT:nm0[i])}
const WT='Espere',isW=i=>!!seq&&seq[i]<0;
// a pessoa avisa que trocou agora: acerta este acorde; se o próximo aviso der o mesmo atraso, desloca a música toda
function fixNow(){
  const t=vNow();let j=cur;if(t<start[0])j=0;else if(j+1<names.length&&(isW(j)||start[j+1]-t<t-start[j]))j++;if(isW(j)&&j)j--;
  const d=t-start[j];noteFix(t,start[j],seq?seq[j]:j);let msg='Acertei este acorde';
  if(lf&&lf.j!==j&&Math.abs(lf.j-j)<13&&Math.abs(d)>.15&&Math.abs(d-lf.d)<.3){start[lf.j]-=lf.d;const m=(d+lf.d)/2;if(useYT&&S.cal){put(S.id,{off:(S.off||0)+m});S=get(S.id)}else for(let i=0;i<start.length;i++)start[i]+=m;lf=null;msg='Acertei a música inteira'}
  else if(S.cal){start[j]=Math.min((start[j+1]??1e9)-.1,Math.max((start[j-1]??-9)+.1,t));lf={j,d}}
  else{for(let i=j;i<start.length;i++)start[i]+=d;for(let i=j-1;i>=0&&start[i]>=start[i+1];i--)start[i]=start[i+1]-.2;lf={j,d}}
  mark(t-.12,seq?seq[j]:j);if(S.cal){const c={...S.cal,tl:start.map((x,k)=>[+x.toFixed(2),seq[k]])};put(S.id,{cal:c});S.cal=c}else{put(S.id,{et:start.map(x=>+x.toFixed(2))});S.et=st.songs[S.id].et}
  cur=-1;belt();draw();tip(msg);
}
// marcas da pessoa valem como certeza na próxima revisão
function mark(t,i){const a=(S.an||[]).filter(x=>Math.abs(x[0]-t)>1.2);a.push([+t.toFixed(2),i]);put(S.id,{an:a.slice(-40),rv:1});S.an=a}
// o app se perdeu: a pessoa toca no acorde certo da letra, e ele segue dali enquanto revisa o resto
let where=false;
const secN=i=>SB.find(b=>i>=b.a&&i<b.b)?.n||'outra parte',say1=t=>{if(mode==='vid'&&vPlay())tip(t)};
// avisa com antecedência quando a gravação vai voltar para uma parte já tocada
let warned=-1;
function ahead(p){const j=cur+1;if(!seq||j>=seq.length||warned===j||isW(j)||isW(cur)||inRest(p)||seq[j]===seq[cur]+1||start[j]-p>4||start[j]-p<.5)return;warned=j;say1((seq[j]<seq[cur]?'Já vai voltar: ':'Já vem: ')+secN(seq[j]))}
function lost(){where=!where;$('play').classList.toggle('wh',where);if(where){clearTimeout(tipT);$('yS').textContent='Toque no acorde da letra que está tocando agora'}else goUI()}
async function here(i){
  const t=vNow(),id=S.id;where=false;$('play').classList.remove('wh');noteFix(t,-1,i);mark(t,i);if(!S.cal){const d=t-(start[seq?seq.indexOf(i):i]??t);for(let k=0;k<start.length;k++)start[k]+=d;belt();bar();cur=-1;return}
  const b=60/(S.bpm||80),w=weights(PF),tl=S.cal.tl.filter(x=>x[0]<t-.2);let a=t;for(let k=i;k<PF.chords.length&&a<total;k++){tl.push([+a.toFixed(2),k]);a+=(S.bd?.[k]||w[k])*b}
  setTl(tl);S.cal={...S.cal,tl};put(id,{cal:S.cal});belt();bar();cur=-1;tip('Certo, sigo daqui. Vou revisar o resto');
  const r=await revise(id);if(r?.ok&&scr==='play'&&mode==='vid'&&S.id===id){const c=get(id);S.cal=c.cal;S.bd=c.bd;S.rv=0;nm0=PF.chords.map(x=>{const y=S.cal.sh?transpose(x,S.cal.sh):x;return isEasy()?easy(y):y});setTl(S.cal.tl);belt();bar();cur=-1;tip('Música revisada')}
}
let tipT;const tip=t=>{$('yS').textContent=t;clearTimeout(tipT);tipT=setTimeout(()=>{if(scr==='play')goUI()},2600)};
// histórico das calibragens, para achar erros depois. Guarda acordes e medidas, nunca a letra nem o som
const VER='14',NAV=['home','songs','tools','perfil'];
function note1(r,how,dur){
  const l={v:VER,d:new Date().toISOString().slice(0,16),id:S.id,n:S.name,how,dur:Math.round(dur||0),ok:!!good(r),ch:P.chords.join(' '),w:weights(P).join(' '),ln:P.out.map(o=>o.k==='sec'?'['+o.t+']':o.k==='ln'?o.seg.filter(g=>g.c!=null).length:'').filter(x=>x!=='').join(' '),fix:[]};
  if(r)Object.assign(l,{fit:+r.fit.toFixed(3),gain:+r.gain.toFixed(3),cover:+r.cover.toFixed(2),bpm:+r.bpm.toFixed(2),sh:r.sh,m:r.m,ph:r.ph,b0:r.b0,q:r.q,tl:r.tl.map(x=>x.join(':')).join(' ')});
  const a=[...(st.log||[]),l].slice(-20);a.slice(0,-5).forEach(x=>delete x.q);st.log=a;save();
}
function noteFix(t,from,i){const l=(st.log||[]).filter(x=>x.id===S.id).pop();if(l){l.fix=[...l.fix,[+t.toFixed(2),+from.toFixed(2),i]].slice(-60);save()}}
// um zip simples: o relatório fica pequeno e dá para mandar por qualquer conversa
async function zip1(name,text){
  const d=new TextEncoder().encode(text),n=new TextEncoder().encode(name),z=typeof CompressionStream!=='undefined',c=z?new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()):d;
  let r=~0;const T=Array.from({length:256},(_,k)=>{for(let q=0;q<8;q++)k=k&1?k>>>1^0xEDB88320:k>>>1;return k>>>0});for(const b of d)r=T[(r^b)&255]^r>>>8;r=~r>>>0;
  const h=(sig,ex)=>{const b=new DataView(new ArrayBuffer(ex?46:30));let o=0;const u4=v=>{b.setUint32(o,v,true);o+=4},u2=v=>{b.setUint16(o,v,true);o+=2};u4(sig);if(ex)u2(20);u2(20);u2(2048);u2(z?8:0);u2(0);u2(0x5C21);u4(r);u4(c.length);u4(d.length);u2(n.length);u2(0);if(ex){u2(0);u2(0);u2(0);u4(0);u4(0)}return new Uint8Array(b.buffer)};
  const a=h(0x04034b50),x=h(0x02014b50,1),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,1,true);e.setUint16(10,1,true);e.setUint32(12,x.length+n.length,true);e.setUint32(16,a.length+n.length+c.length,true);
  return new Blob([a,n,c,x,n,new Uint8Array(e.buffer)],{type:'application/zip'})}
async function report(){
  const b64=a=>{let s='';for(let i=0;i<a.length;i+=8190)s+=btoa(String.fromCharCode(...a.subarray(i,i+8190)));return s},songs=[];
  for(const id of Object.keys(st.songs)){const s=st.songs[id];if(!s.raw)continue;const E1=await idb('readonly',o=>o.get(EK(id)))||[],Q=parse(s.raw),bw=E1.filter(e=>e.w).sort((a,b)=>(b.g||0)-(a.g||0))[0];songs.push({id,n:get(id).name,yt:get(id).yt,cal:s.cal,an:s.an,off:s.off,cifra:s.raw,chords:Q.chords,audicoes:E1.map(e=>({how:e.how,bg:e.bg,d:e.d,dur:e.dur,g:e.g,T:e.T,m:e.m,vm:e.vm,C:b64(e.C),on:b64(e.on),v:e.v&&b64(e.v),...(e===bw?{w:b64(e.w),wT:e.wT}:{}),temPalavras:!!e.w}))})}
  const f=new File([await zip1('relatorio-cavaquinho.json',JSON.stringify({app:'Roda de cavaquinho',v:VER,ua:navigator.userAgent,erroVoz:st.we,letra:st.ll,logs:(st.log||[]).slice(-20),songs}))],'relatorio-cavaquinho.zip',{type:'application/zip'});
  try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'Relatório do cavaquinho'});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
// ---- raio X: o que o app entendeu de cada música e onde ainda tem dúvida
function xray(id){
  const s=get(id),c=s.cal,Q=parse(s.raw).out,tx=n=>Q[n].seg.map(g=>g.t||'').join('').toLowerCase().replace(/[^a-zà-ú]/g,''),sg=[...new Set(Q.map((l,n)=>l.k==='ln'?tx(n):'').filter(x=>x.length>3))];
  if(s.fila)return{k:1,t:'Gravação guardada. Ouvindo a letra, deixe o app aberto',d:[]};if(!c?.tl?.length)return{k:0,t:'Falta ouvir a música',rec:1,d:[]};if(busyR.has(id)||needs(id))return{k:1,t:'Revisando...',d:[]};
  const end=c.dur||c.end,d=[],oc=c.oc||[],hd=new Set(oc.map(q=>tx(q.n))),miss=sg.filter(x=>!hd.has(x)).length,w=(t,x,g)=>d.push({t,x,g});
  if(!oc.length)return{k:1,t:'Falta ouvir a letra',rec:1,d:[{t:null,x:'Toque em Gravar agora e deixe a música tocar inteira, com o som alto e sem fone. No fim eu mostro o resultado.',g:1}]};
  const pr={};oc.forEach((q,i)=>{const p=oc[i-1];if(p&&q.a-p.a<14)(pr[tx(p.n)+'|'+tx(q.n)]??=[]).push([q.a-p.a,i])});const okR=new Set();for(const k in pr){const v=pr[k].map(x=>x[0]).sort((a,b)=>a-b),m=v[v.length>>1];if(v.length>1)for(const[x,i]of pr[k])if(Math.abs(x-m)<=.5)okR.add(oc[i])}const dv=q=>q.c<-.8&&!okR.has(q)&&(q.c<-1.05||q.b-q.a>3);
  const R1=c.rest||[],f=oc[0].a,l=oc[oc.length-1].b,c0=(c.tl.find(x=>x[1]>=0)||[0])[0];
  if(f>5)w(Math.max(0,c0-3),c0>4?`Começo: acordes entram em ${mmss(c0)}, letra em ${mmss(f)}`:`Começo: introdução até ${mmss(f)}`);
  for(const[a,b,v]of R1)if(a>f&&b<l+1)w(Math.max(0,a-3),`${v?'Canto que não está na cifra':'Instrumental'} de ${mmss(a)} a ${mmss(b)}`,v);
  oc.filter(dv).slice(0,6).forEach(q=>w(Math.max(0,q.a-2),`Confira o verso em ${mmss(q.a)}`,1));
  if(end-l>6)w(Math.max(0,l-3),`Final: a letra acaba em ${mmss(l)}, a música em ${mmss(end)}`);
  if(miss)w(null,`${miss} de ${sg.length} versos diferentes da cifra não foram reconhecidos na gravação`,1);const pc=1-miss/(sg.length||1),bad=oc.filter(dv).length/oc.length;
  if(c.est)return{k:3,t:`Encaixada pelos acordes: ${oc.length} versos`,d};return{k:pc>=.85&&bad<.12?3:pc>=.6?2:1,t:pc>=.85&&bad<.12?`Encaixada: ${oc.length} versos no tempo`:pc>=.6?'Quase lá: confira os pontos amarelos':'Com dúvida: a letra colada pode ser de outra versão',d};
}
function rxUI(){const L=Object.keys(st.songs).filter(k=>st.songs[k].raw),op=new Set([...document.querySelectorAll('#rxL details[open]')].map(e=>e.dataset.x));
  $('rxL').innerHTML=L.map(id=>{const x=xray(id);return`<details class="fz rx" data-x="${esc(id)}" ${op.has(id)?'open':''}><summary><span><h2>${esc(get(id).name)}</h2><small>${esc(x.t)}</small></span><b class="k${x.k}" aria-hidden="true">${['–','?','≈','✓'][x.k]}</b></summary>${x.d.map(q=>q.t!=null?`<button class="it${q.g?' du':''}" data-xs="${esc(id)}" data-t="${q.t}"><span>${esc(q.x)}</span><em>Ouvir</em></button>`:`<p class="${q.g?'du':''}">${esc(q.x)}</p>`).join('')}${x.rec&&SITE?`<button class="cta" data-xr="${esc(id)}">Gravar agora</button>`:''}<button class="lk" data-xo="${esc(id)}">Abrir a música</button></details>`}).join('')||'<p style="color:var(--mut)">Nenhuma música com cifra ainda.</p>';$('rxS').hidden=!L.length}
// guarda o que o app aprendeu ouvindo: tempo, ordem dos trechos, tom e andamento
const good=r=>r&&r.fit>.16&&r.gain>.22&&r.cover>.45;
// janela do trecho dentro da gravação: a primeira vez em que ele toca por inteiro
function span(){
  W0=0;W1=1e9;if(!blk||!start.length)return;const at=i=>SB.find(b=>i>=b.a&&i<b.b)?.key,L=blk.b-blk.a;let i=0;
  while(i<start.length){if(at(seq?seq[i]:i)!==blk.key){i++;continue}const i0=i;while(i<start.length&&at(seq?seq[i]:i)===blk.key&&i-i0<L)i++;if(i-i0>=L*.7){W0=start[i0];W1=start[i]??total;return}}
}
function ready(m,dur){M=m;vMsg('');timeline(dur);span();first=true;lead=goAt??(W0>0?Math.max(0,W0-2.5):0);goAt=null;M.rate(mic?1:speed);cur=-1;bar();goUI();loop()}
const again=()=>useYT&&!mic&&!blk&&speed===1&&S.cal?.how==='mic'&&st.lst!==0;
const go1=()=>{if(again())micOn(1).then(()=>goUI()).catch(()=>{st.lst=0;save()});if(first){first=false;M.play();if(lead>0||M.now()>1)M.seek(lead)}else M.play()};
async function openV(){
  const id=S.id,same=()=>scr==='play'&&mode==='vid'&&S.id===id;$('vb').hidden=false;vMsg('Abrindo...');
  if(SITE&&S.yt&&S.src!=='au'&&!localStorage.cavacoPv){const y=await new Promise(y=>{const D=$('dP');D.onclose=()=>y(D.returnValue==='ok');D.returnValue='';D.showModal()});if(!same())return;if(!y){show('song');return}localStorage.cavacoPv=today()}
  const f=S.au&&await idb('readonly',o=>o.get(id));VZ=await loadV(id);if(!same())return;
  if(f&&!S.wm&&!S.cal&&S.tv!==VER){const n=stage;show('song');stage=n;listen(f);return}
  useYT=!!(SITE&&S.yt&&S.src!=='au'&&!noYT.has(S.yt));
  if(!useYT){
    if(!f){vMsg('Falta escolher a música.');pick();return}
    const v=$('mv');murl=URL.createObjectURL(f);v.src=murl;v.hidden=false;
    v.onloadedmetadata=()=>{if(!same())return;$('vb').classList.toggle('snd',!v.videoWidth);ready({play:()=>v.play().catch(()=>{}),pause:()=>v.pause(),playing:()=>!v.paused&&!v.ended,now:()=>v.currentTime,seek:t=>v.currentTime=t,rate:x=>v.playbackRate=x},v.duration);if(!v.videoWidth)vMsg('Música do aparelho')};
    v.onplay=v.onpause=()=>goUI();v.onended=()=>{if(!done){done=true;finish()}};v.onerror=()=>{if(v.getAttribute('src'))vMsg('Este arquivo não abriu. Volte e escolha outro.')};return;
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
      if(mic&&!mic.bg){const ok=await micDone();if(ok)ask('','Pronto! O app aprendeu a música',S.cal.sh?'A gravação está em outro tom, então os nomes dos acordes mudam quando você toca com ela.':'Agora os acordes passam no tempo certo.','Continuar',()=>show('song'),'Fechar',()=>show('song'));
        else ask('','Não consegui acertar o tempo','Guardei o que ouvi. Toque mais uma vez, num lugar mais quieto e com o som alto: eu junto as duas audições.','Ouvir de novo',()=>{show('song');stage=null;S.wm=1;openPlay('vid')},'Usar o MP3',()=>{show('song');$('mf').click()},'Voltar',()=>show('song'));return}
      if(!done){done=true;finish()}},
    onError:()=>bad('Este vídeo não toca fora do YouTube. Abra Opções e troque o vídeo.')}});
}
const noYT=new Set();
// ouve pelo microfone enquanto a música toca e vai acertando o tempo ao vivo; o som não é guardado nem enviado
let mic=null;
function micOff(){if(!mic)return;const m=mic;mic=null;clearInterval(m.tm);try{m.n.disconnect();m.s.disconnect()}catch(e){}m.st.getTracks().forEach(t=>t.stop());m.c.close().catch(()=>{});return m}
async function micOn(bg=0){
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();
  const s=c.createMediaStreamSource(st),n=c.createScriptProcessor(4096,1,1),z=c.createGain();z.gain.value=0;
  const dur=yt?.getDuration()||300,x=new Float32Array(Math.ceil((dur+2)*SRA)),R=c.sampleRate/SRA,m={bg,x16:new Float32Array(Math.ceil((dur+2)*VS)),st,c,s,n,x,got:0,dur,top:0,id:S.id,C:[],f:chromaer(),busy:false,last:0};
  let exp=null;
  n.onaudioprocess=e=>{
    if(!vPlay()||speed!==1&&m.bg)return exp=null;const d=e.inputBuffer.getChannelData(0),len=d.length/c.sampleRate,t1=vNow()-.12;
    let t0=t1-len;if(exp!=null&&Math.abs(exp-t0)<.35)t0=exp;exp=t0+len;
    const o=Math.round(t0*SRA),k=Math.floor(d.length/R);
    for(let i=0;i<k;i++){const a=Math.floor(i*R),b=Math.max(a+1,Math.floor((i+1)*R));let v=0;for(let q=a;q<b;q++)v+=d[q];if(o+i>=0&&o+i<x.length)x[o+i]=v/(b-a)}
    const R2=c.sampleRate/VS,k2=Math.floor(d.length/R2),o2=Math.round(t0*VS);for(let i=0;i<k2;i++){const a=Math.floor(i*R2),b=Math.max(a+1,Math.floor((i+1)*R2));let v=0;for(let q=a;q<b;q++)v+=d[q];if(o2+i>=0&&o2+i<m.x16.length)m.x16[o2+i]=v/(b-a)}
    m.got+=len;m.top=Math.min(x.length,Math.max(m.top,o+k))};
  s.connect(n);n.connect(z).connect(c.destination);m.tm=setInterval(()=>liveFit(m),700);mic=m;
}
const loud=m=>{let e=0,n=0;for(let i=0;i<m.top;i+=50){e+=Math.abs(m.x[i]);n++}return n&&e/n>.0004};
function frames(m){const T=Math.floor((Math.min(m.top,m.dur*SRA)-FN)/HOP);while(m.C.length<T)m.C.push(m.f(m.x,m.C.length))}
// a cada poucos segundos, refaz o encaixe com o que já ouviu e prevê o que vem
async function liveFit(m){
  if(m!==mic||m.busy)return;frames(m);if(m.bg)return;const t=m.top/SRA;if(t<24||t-m.last<10||!loud(m))return;m.busy=true;m.last=t;
  try{const x=m.x.subarray(0,m.top),r=await fit(P,x,m.C.slice(),{bpm:FAM(m.id)?.bpm,part:1});
    if(m===mic&&good(r)){const tl=r.tl.slice(),w=weights(P),q=60/r.bpm*r.m;let[a,i]=tl[tl.length-1];
      while(i>=0&&i+1<P.chords.length&&a<m.dur){a+=(r.bd[i]?r.bd[i]*60/r.bpm:w[i]*q);tl.push([a,++i])}
      nm0=P.chords.map(c=>{const y=r.sh?transpose(c,r.sh):c;return isEasy()?easy(y):y});setTl(tl);total=m.dur;cur=-1;belt();bar();draw();if(!m.hit){m.hit=1;goUI()}}
  }catch(e){}m.busy=false}
// guarda o mapa do que ouviu (notas e ataques de cada instante, não o som) para se corrigir quantas vezes precisar
const EK=id=>id+'#ouv',pack=(C,on)=>{const a=new Uint8Array(C.length*24);C.forEach((c,t)=>{for(let k=0;k<24;k++)a[t*24+k]=Math.round(c[k]*255)});let m=0;for(const v of on)m=Math.max(m,v);m=m||1;return{T:C.length,C:a,m,on:Uint8Array.from(on,v=>Math.round(v/m*255))}};
const packV=v=>{let m=0;for(const x of v)m=Math.max(m,x);m=m||1;return{v:Uint8Array.from(v,x=>Math.round(x/m*255)),vm:m}};
let VZ=null,LT=[],lnow=-2;
const loadV=async id=>{const L=await idb('readonly',o=>o.get(EK(id)))||[],e=L.find(x=>x.v);return e?Float32Array.from(e.v,x=>x/255*e.vm):null};
async function keepEar(id,C,on,o){const L=(await idb('readonly',s=>s.get(EK(id)))||[]).filter(e=>o.how!=='mudo'&&e.how!=='mudo'||e.how==='mudo'&&o.how==='mic');L.push({...pack(C,on),d:today(),g:0,...o});while(L.length>5)L.splice(L[0].how==='mudo'?1:0,1);await idb('readwrite',s=>s.put(L,EK(id)));return L}
const unC=e=>Array.from({length:e.T},(_,t)=>Float32Array.from(e.C.subarray(t*24,t*24+24),v=>v/255)),unO=e=>Array.from(e.on,v=>v/255*e.m);
function mixE(L){const T=Math.max(...L.map(e=>e.T)),C=[],N=Math.max(...L.map(e=>e.on.length)),on=[];const w=L.map(e=>(e.g||.2)**2*(e.bg?.5:1));
  for(let t=0;t<T;t++){const v=new Float32Array(24);let n=0;L.forEach((e,k)=>{if(t>=e.T)return;let s=0;for(let z=0;z<24;z++)s+=e.C[t*24+z];if(!s)return;n+=w[k];for(let z=0;z<24;z++)v[z]+=w[k]*e.C[t*24+z]/255});if(n)for(let z=0;z<24;z++)v[z]/=n;C.push(v)}
  for(let i=0;i<N;i++){let a=0,n=0;L.forEach((e,k)=>{if(i<e.on.length&&e.on[i]){a+=w[k]*e.on[i]/255*e.m;n+=w[k]}});on.push(n?a/n:0)}return{C,on}}
// junta as palavras de várias audições: o que uma não entendeu, a outra pode ter entendido
function mixW(L){const G=L.filter(e=>e.w);if(!G.length)return null;if(G.length===1)return{w:G[0].w,wT:G[0].wT};const T=Math.max(...G.map(e=>e.wT)),n=G[0].w.length/G[0].wT,w=new Uint8Array(T*n).fill(200);for(let t=0;t<T;t++){const H=G.filter(e=>t<e.wT);for(let k=0;k<n;k++){let s=0;for(const e of H)s+=e.w[t*n+k];w[t*n+k]=H.length?s/H.length:200}}return{w,wT:T}}
// ---- ouvido de letra: rede neural que roda no próprio aparelho
let ow=null;
let wq1=Promise.resolve();
function words(x,say,only){const r=wq1.then(()=>words1(x,say,only));wq1=r.catch(()=>{});return r}
function words1(x,say,only){return new Promise((y,n)=>{try{ow??=new Worker('ouvir.js')}catch(e){n(e);return}ow.onmessage=e=>{const d=e.data;if(d.k==='fim')y({w:d.w,wT:d.wT});else if(d.k==='pronto')y({});else if(d.k==='erro'){ow.terminate();ow=null;n(Error(d.e))}else say?.(d.k,d.p)};ow.onerror=e=>{ow?.terminate();ow=null;n(Error(e.message||'ouvido'))};only?ow.postMessage({only:1}):ow.postMessage({x},[x.buffer])})}
const wSay=(k,p)=>k==='baixar'?`Baixando o ouvido de letra: ${Math.round(p*100)}% de 131 MB`:k==='abrir'?'Preparando o ouvido de letra...':`Ouvindo as palavras do cantor: ${Math.round(p*100)}%`;
const askW=()=>new Promise(y=>{if(!SITE||st.wd!=null){y(SITE&&st.wd===1);return}ask('Só uma vez','Baixar o ouvido de letra?','Com ele o app entende as palavras cantadas e encaixa cada verso na hora certa. São 131 MB, e fica guardado no aparelho. Use o Wi-Fi.','Baixar',()=>{st.wd=1;save();y(true)},'Agora não',()=>{y(false)})});
async function wordsOf(x,say){if(!await askW())return{};try{return await words(x,say)}catch(e){st.we=String(e).slice(0,140);save();return{}}}
let wk=null,wq=new Map(),wn=0;
function solve(raw,C,on,o,pr,W){
  const here=async()=>{const P=parse(raw),r=await refine(P,null,C,{...o,on},pr);return r&&W?withWords(P,r,W):r};
  try{if(!wk){wk=new Worker('work.js');wk.onmessage=e=>{const q=wq.get(e.data.id);if(e.data.p!=null){q?.p?.(e.data.p);return}wq.delete(e.data.id);q?.(e.data.r)};wk.onerror=()=>{const Q=[...wq.values()];wq.clear();wk=0;Q.forEach(q=>q(undefined))}}}catch(e){wk=0}
  if(!wk)return here();const id=++wn;return new Promise(y=>{y.p=pr;wq.set(id,y);wk.postMessage({id,raw,C,on,o,W})}).then(r=>r===undefined?here():r)}
// revisa o tempo com tudo o que já ouviu e com as marcas da pessoa; compara as análises e fica com a mais segura
const busyR=new Set();
async function revise(id,step){
  if(busyR.has(id))return null;const s=get(id);if(!s?.raw)return null;const L=await idb('readonly',o=>o.get(EK(id)));if(!L?.length)return null;busyR.add(id);
  try{
    const chs=parse(s.raw).chords,o={bpm:FAM(id)?.bpm,an:(s.an||[]).filter(a=>a[1]<chs.length)},A=[];let k=0;const tot=L.length>1?L.length+1:1;
    for(const e of L){const k0=k++,r=await solve(s.raw,unC(e),unO(e),{...o,n:L.length>1?3:7},q=>step?.((k0+q)/tot,k0+1,L.length),e.w?{w:e.w,wT:e.wT}:null);step?.(k/tot,k,L.length);if(r){e.g=Math.max(.05,r.gain);A.push([r,e])}}
    if(L.length>1){const m=mixE(L),r=await solve(s.raw,m.C,m.on,{...o,n:7},q=>step?.((k+q)/tot,0,L.length),mixW(L));step?.(1,0,L.length);if(r)A.push([r,{how:'junto',dur:L[0].dur,b:.04+(r.oc?.5:0)}]);await idb('readwrite',x=>x.put(L,EK(id)))}
    const sc=a=>a[0].gain+(a[1].b||0)+(a[0].oc?1+a[0].oc.length*.01:0);A.sort((a,b)=>sc(b)-sc(a));const t=A[0];if(!t)return null;const ok=good(t[0]),S0=S;
    const P0=P,Sx=s;P=parse(s.raw);S=Sx;note1(t[0],'revisão: '+(t[1].how||'')+' de '+L.length,t[1].dur);S=S0;P=P0;
    if(ok){const r=t[0];put(id,{cal:{tl:r.tl,end:r.end,sh:r.sh,oc:r.oc||null,rest:r.rest||null,dur:L[0].dur,how:L.some(e=>e.how==='mudo')?'mudo':'mic',n:L.length,agree:r.agree},bpm:Math.round(r.bpm*10)/10,bd:r.bd,bs:1,et:null})}
    put(id,{rv:0,alg:VER});if(S?.id===id&&scr!=='play')S=get(id);if(scr==='raiox')setTimeout(rxUI,50);return{ok,r:t[0],n:L.length,old:s.cal?.tl}
  }finally{busyR.delete(id)}
}
// ---- aviso de autocorreção: mostra o que está fazendo e o que mudou
let updT=null;
function upd(o){const e=$('upd');clearTimeout(updT);if(!o){e.hidden=true;return}e.hidden=false;e.classList.toggle('ok',!!o.ok);$('uT').textContent=o.t;$('uD').textContent=o.d||'';$('uW').hidden=o.p==null;if(o.p!=null)$('uB').style.width=Math.round(o.p*100)+'%';$('uX').hidden=!o.ok;place()}
function place(){const e=$('upd'),h=$(scr==='song'?'song':scr==='songs'?'songs':'home').querySelector(scr==='song'?'.top':scr==='songs'?'h1':'#hh');if(h&&h.nextElementSibling!==e)h.after(e)}
const doing=(p,a,n)=>p<.12?'Ouvindo de novo o que guardei...':a&&n>1?`Conferindo a audição ${a} de ${n}...`:p<.7?'Comparando vários jeitos de encaixar os acordes...':'Procurando esperas e partes que voltam...';
const span1=t=>t<60?t+' s':mmss(t);
function changes(old,tl,end,re){
  const at=(L,t)=>{let k=-2;for(const[s,i]of L){if(s>t+.05)break;k=i}return k};let d=0,n=0;if(old)for(let t=0;t<end;t+=.5){n++;if(at(old,t)!==at(tl,t))d++}
  const w=tl.map((x,i)=>x[1]<0?[x[0],(tl[i+1]?.[0]??end)-x[0]]:null).filter(Boolean),b=tl.filter((x,i)=>i&&x[1]>=0&&tl[i-1][1]>=0&&x[1]<=tl[i-1][1]).length,pc=n?Math.round(d/n*100):0,o=[];
  if(old)o.push(pc<1?'O tempo já estava certo, quase nada mudou.':`Mudei ${pc}% da música.`);
  const m1=(re||[]).filter(z=>!z[2]&&z[0]>1&&z[1]<end-3);if(m1.length)o.push(m1.length===1?'Achei 1 parte instrumental no meio.':`Achei ${m1.length} partes instrumentais no meio.`);const w0=w.find(x=>x[0]<1),w1=w.filter(x=>x[0]>=1&&x[0]+x[1]<end-3);if(w0)o.push(`A cifra só começa depois de ${span1(Math.round(w0[1]))}: vou avisar a hora.`);if(w1.length)o.push(w1.length===1?'Achei 1 trecho no meio sem acordes.':`Achei ${w1.length} trechos no meio sem acordes.`);if(b)o.push(b===1?'1 parte volta sem estar escrita na cifra.':`${b} partes voltam sem estar escritas na cifra.`);return o.join(' ')}
async function hearFile(f,say){
  const buf0=await f.arrayBuffer(),A=window.OfflineAudioContext||window.webkitOfflineAudioContext,au=await new Promise((y,n)=>new A(1,1,44100).decodeAudioData(buf0,y,n));if(au.duration>900)throw 0;
  const o=new A(2,Math.ceil(au.duration*SRA),SRA),b=o.createBufferSource();b.buffer=au;b.connect(o.destination);b.start();const rd=await o.startRendering(),l=rd.getChannelData(0),d=rd.getChannelData(1),x=l.map((v,i)=>(v+d[i])/2);
  const C=await chroma(x,p=>say(p));const o2=new A(1,Math.ceil(au.duration*VS),VS),b2=o2.createBufferSource();b2.buffer=au;b2.connect(o2.destination);b2.start();const x16=new Float32Array((await o2.startRendering()).getChannelData(0));
  const base={C,on:await onsets(x),v:await voiceEnv(l,d),dur:au.duration};return{...base,W:await wordsOf(x16,(k,p)=>say(k==='ouvir'?p:0,wSay(k,p)))}}
// revisa uma música mostrando o aviso
async function selfFix(id,force){
  const s=get(id);if(!s?.raw||!force&&!needs(id)||busyR.has(id))return;const T='Estou me corrigindo',nm=s.name;upd({t:T,d:nm+': '+doing(0),p:.03});
  try{
    let L=await idb('readonly',o=>o.get(EK(id)))||[];
    if(!L.some(e=>e.w||e.v&&st.wd!==1)&&s.au){const f=await idb('readonly',o=>o.get(id));if(f){const h=await hearFile(f,(p,m)=>upd({t:T,d:nm+': '+(m||'ouvindo o MP3 em silêncio...'),p:m?p:.03+p*.4}));L=await keepEar(id,h.C,h.on,{how:'mudo',dur:h.dur,...packV(h.v),...h.W})}}
    if(!L.length){put(id,{alg:VER,rv:0});upd(null);return}
    const r=await revise(id,(p,a,n)=>upd({t:T,d:nm+': '+doing(p,a,n),p:.4+p*.6}));put(id,{alg:VER,rv:0,tv:VER});if(!r){upd(null);return}
    if(scr==='song'&&S?.id===id)load(id);const c=get(id).cal;
    upd(r.ok?{ok:1,t:'Pronto, revisei '+nm,d:changes(r.old,c.tl,c.dur||c.end,c.rest)+(r.n>1?` Usei ${r.n} audições.`:'')+(s.an?.length?` Respeitei ${s.an.length} ${s.an.length===1?'marca sua':'marcas suas'}.`:'')}:{ok:1,t:'Ainda estou em dúvida em '+nm,d:'O que ouvi não bastou. Toque com a música mais uma vez, com o som alto, e eu junto as audições.'});
  }catch(e){upd(null);put(id,{alg:VER})}
}
const needs=id=>{const s=st.songs[id];return!!(s?.raw&&(s.rv||(s.cal||s.au)&&s.alg!==VER))};
// ao abrir o app, revisa sozinho tudo o que tem novidade
async function autoFix(){for(const id in PRONTAS){const s=st.songs[id];if(s?.raw&&(!s.cal||s.cal.how==='pronta'||!s.cal.oc?.length&&!s.an?.length)&&s.alg!==VER)useMap(id)}for(const id of Object.keys(st.songs).filter(needs)){while(scr==='play'||scr==='game'||scr==='learn')await new Promise(r=>setTimeout(r,1500));await selfFix(id)}}
// Primeiro guarda o que ouviu; só depois vai entender a letra, que demora. Se o app fechar no meio, retoma ao abrir.
const QK=id=>id+'#fila';
async function saveMic(m,say){
  if(!m||m.got<40||!loud(m))return null;frames(m);const sx=m.x.subarray(0,m.top),u=Date.now(),on=await onsets(sx),V=m.bg?{}:packV(await voiceEnv(sx,sx)),lt=!(m.bg&&st.wd!==1);
  await keepEar(m.id,m.C,on,{how:'mic',dur:m.dur,bg:m.bg?1:0,u,...V});
  if(lt){const k=Math.min(m.x16.length,Math.ceil(m.top/SRA*VS)),x=new Int16Array(k);let mx=1e-6;for(let i=0;i<k;i++)mx=Math.max(mx,Math.abs(m.x16[i]));for(let i=0;i<k;i++)x[i]=m.x16[i]/mx*32000;await idb('readwrite',o=>o.put({x,mx,u},QK(m.id)));put(m.id,{fila:1});if(m.bg)queue();else await unq(m.id,say)}
  put(m.id,{rv:1});return m}
// entende a letra de uma gravação guardada e junta ao mapa dela
async function unq(id,say){
  const q=await idb('readonly',o=>o.get(QK(id)));if(!q){put(id,{fila:0});return}
  const W=await wordsOf(Float32Array.from(q.x,v=>v/32000*q.mx),say);if(!W.w){const n=(st.songs[id]?.fila||1)+1;put(id,{fila:n>3?0:n});if(n>3)await idb('readwrite',o=>o.delete(QK(id)));return}
  const L=await idb('readonly',o=>o.get(EK(id)))||[],e=L.find(x=>x.u===q.u);if(e){Object.assign(e,W);await idb('readwrite',o=>o.put(L,EK(id)))}
  const q2=await idb('readonly',o=>o.get(QK(id)));if(q2?.u===q.u){await idb('readwrite',o=>o.delete(QK(id)));put(id,{fila:0,rv:1})}}
let qOn=false;const calm=async()=>{while(['play','game','learn'].includes(scr))await new Promise(r=>setTimeout(r,1000))};
async function queue(){
  if(qOn)return;qOn=true;const tried={};try{for(;;){const id=Object.keys(st.songs).find(k=>st.songs[k].fila&&!tried[k]);if(!id)break;tried[id]=1;await calm();const nm=get(id).name,T='Ouvindo a letra';upd({t:T,d:nm+': deixe o app aberto',p:0});
    await unq(id,(k,p)=>upd({t:T,d:nm+': '+(k==='ouvir'?Math.round(p*100)+'%. Deixe o app aberto':wSay(k,p)),p:p||0}));if(scr==='raiox')rxUI();await calm();await selfFix(id);if(scr==='raiox')rxUI()}}catch(e){upd(null)}qOn=false}
async function micDone(){
  const m=micOff();if(!m||m.id!==S.id)return false;$('dW').showModal();$('wT').textContent='Guardando o que ouvi e conferindo o encaixe...';$('wB').style.width='15%';let ok=false;
  try{if(await saveMic(m,(k,p)=>{$('wT').textContent=wSay(k,p);$('wB').style.width=Math.round((p||0)*100)+'%'})){const r=await revise(m.id,(p,a,n)=>{$('wT').textContent=doing(p,a,n);$('wB').style.width=15+p*80+'%'});ok=!!r?.ok;S=get(m.id)}}catch(e){}
  $('dW').close();return ok;
}
// antes de tocar com a música, o app precisa aprender o tempo dela
function prep(go){ask('Só uma vez por música','Falta aprender o tempo da música','Escolha o MP3 da mesma gravação de estúdio. O app analisa em segundos, em silêncio, e depois toca pelo vídeo.','Escolher o MP3',()=>$('mf').click(),SITE&&S.yt?'Não tenho: ouvir pelo microfone':'Agora não',()=>{if(!(SITE&&S.yt))return;stage=null;S.wm=1;openPlay('vid')},'Tocar com o tempo aproximado',()=>{S.skip=1;go()})}
async function micStart(){try{await micOn()}catch(e){S.wm=0;ask('','Sem o microfone','Libere o microfone no navegador ou use o MP3 da música.','Escolher o MP3',()=>{show('song');$('mf').click()},'Voltar',()=>show('song'));return}M?.rate(1);first=true;lead=0;go1();goUI()}
// escuta o arquivo em silêncio e encaixa os acordes
async function listen(f){
  let sum1='';const n0=stage;put(S.id,{tv:VER});
  $('dW').showModal();const say=(t,p)=>{$('wT').textContent=t;$('wB').style.width=Math.round(p*100)+'%'};say('Abrindo a música...',.05);let ok=false;
  try{
    const h=await hearFile(f,(p,m)=>say(m||'Ouvindo o MP3 em silêncio...',m?p:.05+p*.45));
    await keepEar(S.id,h.C,h.on,{how:'mudo',dur:h.dur,...packV(h.v),...h.W});put(S.id,{au:1});const r=await revise(S.id,(p,a,n)=>say(doing(p,a,n),.5+p*.5));if(r?.ok){const c=get(S.id).cal;sum1=changes(null,c.tl,c.dur||c.end);put(S.id,{alg:VER,rv:0})}
ok=!!r?.ok;
  }catch(e){}
  if(!ok)put(S.id,{au:1,cal:null,et:null});
  await idb('readwrite',o=>o.put(f,S.id));$('dW').close();S=get(S.id);
  if(scr==='song')show('song');const g=()=>n0?runN(n0,1):show('song');
  if(!ok)ask('','Esta cifra não combinou com a gravação','Pode ser de outra versão da música. Dá para tocar com o tempo aproximado ou colar outra cifra.','Tocar assim mesmo',()=>{S.skip=1;g()},'Colar outra cifra',()=>paste(S.id));
  else ask('','Pronto!',S.cal.sh?'Os acordes estão no tempo da música. A gravação está em outro tom, então os nomes mudam neste nível.':'Os acordes estão no tempo da música. '+sum1,'Continuar',g,'Voltar');
}
const now=()=>mode==='vid'?vNow():on?(ac.currentTime-t0)*speed:pos;
const seek=()=>{t0=ac.currentTime+.08-pos/speed;ei=ev.findIndex(e=>e.s>=pos-.005);if(ei<0)ei=ev.length};
async function startA(){await boot();done=false;if(pos>=total-.05||pos<=0)pos=-240/S.bpm;on=true;seek();goUI();tm=setInterval(sched,30);loop()}
function halt(){if(mode==='vid')killV();if(on)pos=Math.max(0,now());on=false;clearInterval(tm);cancelAnimationFrame(raf);if(ac)live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.03));live=[];$('cnt').textContent=''}
function sched(){
  const p=now();if(rep&&p>=rep[1]){go2(rep[0]);return}if(p>=total){halt();pos=0;finish();return}
  while(ei<ev.length&&ev[ei].s<p+.15*speed){const e=ev[ei++],w=Math.max(ac.currentTime+.002,ac.currentTime+(e.s-p)/speed);
    if(e.k==='c')click(w);else if(e.k==='s')strum(e.c,w,e.up,e.v,e.l/speed,e.t);else if(e.k==='b')note(e.m,w,e.v,e.l/speed,900);
    else{tick(w,[.07,.02,.03,.06,.04,.02,.06,.03][e.g],7500,.05);if(e.g===4)surdo(w,.38)}}
}
function loop(){draw();if(on||mode==='vid'&&M)raf=requestAnimationFrame(loop)}
// linha do tempo: trechos coloridos, arrastar para voltar ou avançar
const mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},lim=()=>mode==='vid'?[blk?Math.max(0,W0-2.5):0,Math.min(W1,total)]:[0,total];
function bar(){
  const[a,b]=lim();segs=[];if(!start.length||mode==='me')return;const B=mode==='vid'||!blk?SB:null;
  if(B)start.forEach((t,i)=>{const k=B.find(x=>{const q=seq?seq[i]:i;return q>=x.a&&q<x.b}),l=segs[segs.length-1],back=i&&seq&&seq[i]!==seq[i-1]+1;if(l&&l.x===k&&!back)return;if(l)l.b=t;segs.push({a:t,b:total,x:k,n:k?.n||(seq&&seq[i]<0?'Sem acordes':'')})});
  else segs=[{a:0,b:total,n:blk.n}];
  const H=['#ff8a1f','#2f8f86','#c9862b','#4d74b8','#a3517f','#6b7d3a'],id=[...new Set(SB.map(x=>x.key))];
  $('tb').innerHTML=segs.filter(s=>s.b>a&&s.a<b).map(s=>{const l=Math.max(a,s.a),w=(Math.min(b,s.b)-l)/(b-a)*100;return`<i style="left:${(l-a)/(b-a)*100}%;width:calc(${w}% - 2px);background:${s.n==='Sem acordes'?'#3a4a45':H[Math.max(0,id.indexOf(s.x?.key))%6]}">${w>17?esc(s.n):''}</i>`}).join('')+'<b id="th"></b>';
  $('tr').min=a;$('tr').max=b;$('tz').textContent=mmss(b-a);
}
const segAt=p=>segs.find(s=>p>=s.a-.05&&p<s.b);
function go2(t){const[a,b]=lim();t=Math.max(a,Math.min(b-.3,t));done=false;if(mode==='vid'){if(!M)return;if(first)lead=t;else M.seek(t)}else{pos=t;if(on){live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.02));live=[];seek()}}cur=-1;draw()}
function tline(p){const[a,b]=lim(),x=Math.max(0,Math.min(1,(p-a)/(b-a||1)));const th=$('th');if(th)th.style.left=x*100+'%';if(document.activeElement!==$('tr')||!drag)$('tr').value=p;const t=mmss(p-a);if($('ta').textContent!==t){$('ta').textContent=t;const n=(rep?'Repetindo: ':'')+(segAt(p)?.n||'');$('tn').textContent=n;$('tr').setAttribute('aria-valuetext',t+' '+n)}}
let drag=false,mem=false,peeks=0;
function draw(){
  const p=now();if(mode==='auto')handAt(on?p:-1);let i=0;if(manual())i=Math.max(0,cur);else while(i+1<names.length&&start[i+1]<=p+(mode==='vid'?.12:.02))i++;if(!manual()){tline(p);lineAt(p)}restBar(p);
  if(mode==='vid'&&M&&!first&&!(mic&&!mic.bg)){if(rep&&p>=rep[1]){go2(rep[0]);return}if((blk?p>=W1:p>=total-.35)&&!done){done=true;M.pause();finish();return}}
  $('cnt').textContent=on&&mode!=='vid'&&p<0?Math.min(4,Math.ceil(-p*S.bpm/60)):mode==='vid'&&isW(i)&&i+1<names.length?Math.ceil(Math.max(0,start[i+1]-p)):'';if(mode==='vid')ahead(p);
  $('belt').style.transform=`translateX(${-(manual()?start[i]:p)*px}px)`;if(i!==cur||!$('nn').textContent)setCur(i);
}
let ww=false;
function setCur(i){
  $('play').classList.remove('peek');if(mem)document.querySelectorAll('#sheet [data-i]').forEach(e=>e.classList.toggle('seen',+e.dataset.i<i));cur=i;const c=names[i];$('nn').textContent=c;const nx1=isW(i+1)?names[i+2]:names[i+1];$('nxn').textContent=nx1||'Fim';const w=isW(i);if($('play').classList.toggle('wt',w)!==ww){ww=w;if(mode==='vid')goUI()}neck($('neck'),w?nx1||'G':c,K,shape(w?nx1||'G':c));$('jw').hidden=!w||i+1>=names.length||(start[i+1]??0)-vNow()<8;
  if(!inRest(start[i]+.2)&&!w&&seq&&i&&!isW(i-1)&&seq[i]!==seq[i-1]+1||w&&i)say1(w?'Parte sem acordes. Pode descansar a mão':'Agora: '+secN(seq[i]));
  document.querySelectorAll('#play .cur').forEach(e=>e.classList.remove('cur'));if(manual())document.querySelectorAll('.act').forEach(e=>e.classList.remove('act'));
  document.querySelectorAll(`#belt [data-b="${i}"],#sheet [data-i="${seq?seq[i]:i}"]`).forEach(e=>{e.classList.add('cur');if(manual())e.closest('.ln')?.classList.add('act')});
  const sh=$('sheet'),e=manual()&&sh.querySelector('.cur');if(e){const d=e.getBoundingClientRect().top-sh.getBoundingClientRect().top;if(d<6||d>sh.clientHeight*.5)sh.scrollTo({top:sh.scrollTop+d-sh.clientHeight*.12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
}
let adj=false;
const SPN={.6:'Devagar',.75:'Devagar',.8:'Médio',1:'Normal'};
function goUI(){
  const v=mode==='vid',m=manual(),g=$('go'),pl=v?vPlay():on;
  g.innerHTML=m?(cur>=names.length-1?'Terminei':'Próximo acorde'):ic(pl?'pause':'play');g.setAttribute('aria-label',m?g.textContent:pl?'Pausar':'Tocar');g.classList.toggle('rd',!m);
  $('bk').hidden=!m;$('tl').hidden=m||!!mic&&!mic.bg;for(const k of['sp','b5','f5','lp'])$(k).hidden=m||!!mic&&!mic.bg;$('rw').hidden=!v||!!mic&&!mic.bg||!adj;$('aj').hidden=!v||!!mic&&!mic.bg;$('aj').classList.toggle('on',adj);$('play').classList.toggle('adj',adj&&v);if(v&&lnow>=0){const e=$('sheet').children[lnow];e&&setTimeout(()=>seeLn(e))}$('pe').hidden=!mem;$('ep').hidden=!m||EAR.on()||!navigator.mediaDevices?.getUserMedia;
  $('sp').textContent=SPN[speed]||'Normal';$('lp').classList.toggle('on',!!rep);$('lp').setAttribute('aria-pressed',!!rep);$('lane').hidden=m;$('hd').hidden=m||v;
  $('yS').textContent=m?(EAR.on()?'Toque o acorde. Eu ouço e passo para o próximo':'Faça o acorde, toque e aperte Próximo'):mic&&!mic.bg?(mic.hit?'Tempo encontrado. Pode tocar junto':'Ouvindo para achar o tempo...'):mem?'Lembre o acorde antes da linha branca':mic?'Troque na linha branca. Estou ouvindo para me corrigir':S.wm&&v?'Aperte tocar e deixe o som sair pelo celular':v&&isW(cur)?(cur?'Parte sem acordes':'A cifra ainda não começou'):'Troque quando chegar na linha branca';$('play').classList.toggle('v',!m);$('play').classList.toggle('vi',v);
}
// recalcula a hora de cada verso sempre que o tempo dos acordes muda
let RZ=[];const inRest=p=>RZ.find(z=>p>=z.a&&p<z.b);
function verses(){RZ=[];lnow=-2;lq=null;LT=mode==='me'||!start.length?[]:lyricTimes(P.out,start,seq,total,mode==='vid'?VZ:null);const O=(mode==='vid'||seq)&&S.cal?.oc?.map(q=>mode==='vid'?q:{...q,a:q.a-aT0,b:q.b-aT0,w:q.w.map(([k,t])=>[k,t-aT0])});if(O?.length){LT=LT.filter(x=>!O.some(q=>x.t>q.a-4&&x.t<q.b+2.5));O.forEach(q=>LT.push({t:q.a,n:q.n,q}));
  RZ=(S.cal.rest||[]).map(([a,b,v])=>mode==='vid'?[a,b,v]:[a-aT0,b-aT0,v]).filter(z=>z[1]>1).map(([a,b,v])=>{const nx=O.find(q=>q.a>=b-3&&q.a>a+2),pv=O.filter(q=>q.b<=a+3).pop();return{a:Math.max(a,pv?pv.b+.3:-1e9),b:nx?nx.a:b,v,nx:nx?nx.n:-1,k:!pv?'i':nx?'m':'f'}}).filter(z=>z.b-z.a>5);
  LT=LT.filter(x=>x.q||!RZ.some(z=>x.t>=z.a-.5&&x.t<z.b));RZ.forEach(z=>LT.push({t:z.a,n:-1,nx:z.nx}));LT.sort((a,b)=>a.t-b.t)}}
const LEAD=()=>(mode==='vid'?.6:.4)+(st.ll||0);
let lq=null;
// aviso de parte sem letra: diz quanto falta para o canto voltar, para ninguém se perder no solo
function restBar(p){const z=!manual()&&inRest(p),n=z?Math.max(1,Math.ceil((z.b-p)/(speed||1))):0,t=!z?'':z.k==='f'?isW(cur)&&!start.some((x,i)=>x>p&&!isW(i))?'Os acordes acabaram. Pode descansar a mão':(z.v?'Final improvisado':'Final sem letra')+'. Siga os acordes até acabar':(z.k==='i'?'A letra começa em ':z.v?'Canto fora da cifra. A letra volta em ':'Instrumental. A letra volta em ')+(n>59?mmss(n):n+' s'),e=$('rs');if(e.textContent!==t){e.textContent=t;const h=!t;if(e.hidden!==h){e.hidden=h;const l=$('sheet').querySelector('.act,.nxl');l&&setTimeout(()=>seeLn(l),30)}}}
// pinta a parte do verso que já foi cantada
function sungAt(p){const e=lnow<0?null:$('sheet').children[lnow];if(!e||!lq)return;let c=-1;for(const[k,t]of lq.w)if(t<=p+.12)c=k;let col=0;e.querySelectorAll('.sg>span').forEach(s=>{s.classList.toggle('sn',col<=c&&s.textContent.trim()!=='');col+=s.textContent.length})}
function lineAt(p){let n=-1,q=null,nx=-1;for(const x of LT){if(x.t>p+LEAD())break;n=x.n;q=x.q||null;nx=x.nx??-1}if(n<0&&!LT.some(x=>x.t<=p+LEAD()))nx=LT.find(x=>x.n>=0&&x.s!==0)?.n??-1;if(n<0&&nx>=0)n=-10-nx;if(n===lnow&&q===lq){sungAt(p);return}lnow=n;lq=q;$('sheet').querySelectorAll('.sn').forEach(e=>e.classList.remove('sn'));const sh=$('sheet');sh.querySelectorAll('.act,.nxl').forEach(e=>e.classList.remove('act','nxl'));if(n<=-10){const f=sh.children[-10-n];if(f){f.classList.add('nxl');seeLn(f)}return}const e=n<0?null:sh.children[n];if(!e)return;e.classList.add('act');let y=e.nextElementSibling;while(y&&!y.classList.contains('ln'))y=y.nextElementSibling;y?.classList.add('nxl');seeLn(e)}
function seeLn(e){const sh=$('sheet'),d=e.getBoundingClientRect().top-sh.getBoundingClientRect().top,n=sh.querySelector('.nxl'),bt=(n||e).getBoundingClientRect().bottom-e.getBoundingClientRect().top,w=Math.max(4,Math.min(sh.clientHeight*.3,58,sh.clientHeight-bt-6));if(Math.abs(d-w)>10)sh.scrollTo({top:sh.scrollTop+d-w,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function belt(){
  verses();
  if(mode==='vid')$('sheet').querySelectorAll('[data-i]').forEach(b=>b.textContent=nm0[+b.dataset.i]);
  const g=start.slice(1).map((s,i)=>s-start[i]).sort((a,b)=>a-b);px=Math.max(36,Math.min(130,110/Math.max(.4,g[g.length>>3]||2)));
  $('belt').innerHTML=names.map((c,i)=>`<i data-b="${i}" style="left:${start[i]*px}px;width:${Math.max(8,((start[i+1]??total)-start[i])*px-4)}px">${esc(c)}</i>`).join('');
}
function openPlay(m,f=null){
  halt();mode=m;blk=f;P=PF;BD=S.bd;if(f&&m!=='vid'){P=slice(f);BD=bds(f)}mem=stage?.ty==='d'&&m==='auto';peeks=0;$('play').classList.toggle('mem',mem);$('play').classList.remove('peek');pos=0;cur=-1;seq=null;rep=null;done=false;lf=null;tt0=0;first=true;lead=0;W0=0;W1=1e9;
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
let tP=0;function step(ear){{const t=performance.now(),a=names[cur-1],b=names[cur],d=(t-tP)/1000;if(tP&&a&&a!==b&&d>.25&&d<12){const k=a+' '+b,v=st.tr?.[k];(st.tr??={})[k]=+(v?v*.7+d*.3:d).toFixed(2)}tP=cur<names.length-1?t:0}if(cur>=names.length-1){finish();return}if(!tt0)tt0=performance.now();setCur(cur+1);goUI();if(!ear){EAR.quiet(1500);hearC(names[cur])}earSet()}
// ao terminar
function ask(s,t,d,a,fa,b,fb,c,fc){const G=LG;LG=null;$('dM').hidden=!G;if(G)$('dM').innerHTML=`<div>${mascot(G.hit?'festa':'feliz')}<span>${G.p?`<b>+${G.p} pontos</b>`:'<b>Boa!</b>'}<small>${G.hit?`Meta de hoje cumprida! ${seq0()===1?'1 dia seguido.':seq0()+' dias seguidos.'}`:G.ms?'Missão do dia cumprida!':`Meta de hoje: ${Math.min(G.now,goal())} de ${goal()}`}</small></span></div><div class="pr"><div style="width:${Math.min(100,G.now/goal()*100)}%"></div></div>`;
  $('dG').hidden=true;$('dG').classList.remove('ze');$('dC').hidden=!c;$('dC').textContent=c||'';$('dC').onclick=()=>{$('dlg').close();fc()};$('dS').textContent=s;$('dS').hidden=!s;$('dT').textContent=t;$('dD').textContent=d;$('dA').textContent=a;$('dB').textContent=b;$('dA').onclick=()=>{$('dlg').close();fa()};$('dB').onclick=()=>{$('dlg').close();fb&&fb()};$('dlg').showModal()}
function finish(){
  if(mode!=='me'&&!on)draw();
  if(les!=null){goUI();doneA(les,3);return}
  if(!stage){goUI();show('song');return}
  if(stage.ty==='loop'){const c=stage.cb;goUI();c();return}
  const n=stage;let k=1,d='';
  if(n.ty==='d'){k=peeks<2?3:peeks<5?2:1;d=peeks?`Você espiou ${peeks} ${peeks===1?'vez':'vezes'}. ${k<3?'Com menos de 2, são 3 estrelas.':'Quase tudo de cabeça!'}`:'Tudo de cabeça!'}
  else if(n.ty==='t'||n.ty==='p'||n.ty==='e'){const s=tt0?(performance.now()-tt0)/1000/Math.max(1,names.length-2):9;k=s<=2.5?3:s<=5?2:1;d=`Cada troca levou ${s.toFixed(1).replace('.',',')} segundos. ${k<3?`Abaixo de ${k<2?5:'2,5'} vale ${k+1} estrelas.`:'Mão rápida!'}`}
  else{k=speed>=1?3:speed>=.75?2:1;d=k<3?'Na próxima, suba a velocidade para ganhar mais estrelas.':n.ty==='F'||n.ty==='G'?'Do começo ao fim, na velocidade de verdade.':'Na velocidade de verdade!'}
  award(n,k,d);
}
const day0=k=>new Date(Date.now()-k*864e5-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
// um dia perdido é coberto por uma proteção, se houver; cada 7 dias seguidos dão mais uma (até 2)
function streak(){const t=day0(0),d=st.days||{n:0};if(d.l===t)return save();let n=1;if(d.l===day0(1))n=d.n+1;else if(d.l===day0(2)&&st.frz>0){st.frz--;n=d.n+1}st.days={l:t,n};if(n%7===0)st.frz=Math.min(2,(st.frz||0)+1);save()}
const seq0=()=>{const d=st.days;return!d?0:d.l===day0(0)||d.l===day0(1)||d.l===day0(2)&&st.frz>0?d.n:0},xpD=(k=0)=>st.xd?.[day0(k)]||0,goal=()=>st.goal||40,GOALS=[[20,'Leve','uns 5 minutos'],[40,'Normal','uns 10 minutos'],[60,'Firme','uns 15 minutos'],[100,'Intenso','uns 25 minutos']];
// missões do dia: três, sorteadas pela data
const MIS=[['Ganhe {n} pontos',()=>goal()+10,()=>xpD()],['Vença 2 lições',()=>2,()=>dayN()],['Tire 3 estrelas numa lição',()=>1,()=>st.d3===day0(0)?1:0],['Vença 4 lições',()=>4,()=>dayN()],['Aprenda algo novo',()=>1,()=>st.dw===day0(0)?1:0],['Repita uma lição para firmar',()=>1,()=>st.dr===day0(0)?1:0]];
const missions=()=>{const k=Math.floor(Date.now()/864e5);return[0,1+k%3===2?4:1+k%2*2,k%2?2:5].map(i=>{const m=MIS[i],g=m[1]();return{t:m[0].replace('{n}',g),g,v:Math.min(g,m[2]())}})};
let LG=null;
function gain(k,first){const p=!k?0:first?5+5*k:5,b=xpD(),m0=missions().filter(m=>m.v>=m.g).length;st.xd={...st.xd,[day0(0)]:b+p};const K=Object.keys(st.xd).sort();while(K.length>90)delete st.xd[K.shift()];st.xp=(st.xp||0)+p;if(k===3)st.d3=day0(0);if(k)st[first?'dw':'dr']=day0(0);
  const nm=missions().filter(m=>m.v>=m.g).length;LG={p,now:b+p,hit:b<goal()&&b+p>=goal(),ms:nm>m0};save()}
const RK=[[0,'Curioso'],[10,'Aprendiz'],[40,'Da roda'],[90,'Bamba'],[180,'Mestre do pagode']],sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),total0=()=>Object.values(st.songs).reduce((a,s)=>a+sum(s.pr),sum(st.p0)+sum(st.esc)),rank=t=>RK.filter(x=>t>=x[0]).pop()[1];
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),dayN=()=>st.dn?.d===today()?st.dn.n:0;
const any=(re,k)=>Object.values(st.songs).some(s=>Object.entries(s.pr||{}).some(([i,v])=>re.test(i)&&v>=k));
const MD=[['Primeiro passo','Vença 1 desafio',()=>total0()>0],['Pronto para tocar','Termine o aquecimento',()=>Object.keys(st.p0||{}).length>=5],['Meta do dia','Cumpra a sua meta diária',()=>xpD()>=goal()||st.md?.['Meta do dia']],['Mão rápida','3 estrelas em Trocas',()=>any(/:t$/,3)],['Ritmo no sangue','3 estrelas em Batida',()=>any(/:r$/,3)],['Ouvido afinado','3 estrelas em Ouvido',()=>any(/:o$/,3)],['De cabeça','3 estrelas em Sem olhar',()=>any(/:d$/,3)],['Entrou na roda','Toque um trecho com a gravação',()=>any(/:v$/,1)],['Três dias','Treine 3 dias seguidos',()=>st.days?.n>=3],['Semana cheia','Treine 7 dias seguidos',()=>st.days?.n>=7],['Primeira música','Toque uma música inteira',()=>any(/^fim$/,1)],['Memória boa','Faça 5 revisões do dia',()=>(st.rvn||0)>=5],['Mão de relógio','30 trocas em 1 minuto',()=>Object.values(st.om||{}).some(o=>o[0]>=30)],['Repertório','Toque 3 músicas inteiras',()=>Object.values(st.songs).filter(s=>s.pr?.fim).length>=3]];
function award(n,k,d){if(n.cb){n.cb(k,d);return}const g0=got(n);
  const r0=rank(total0());if(n.w){st.p0={...st.p0,[n.id]:Math.max(st.p0?.[n.id]||0,k)};save()}else{put(S.id,{pr:{...S.pr,[n.id]:Math.max(got(n),k)}});S=get(S.id)}
  st.dn={d:today(),n:dayN()+1};streak();gain(mode==='vid'&&(n.ty==='v'||n.ty==='F')?0:k,!g0);const nw=MD.filter(m=>!st.md?.[m[0]]&&m[2]()).map(m=>m[0]);nw.forEach(m=>(st.md??={})[m]=1);save();if(scr==='play')goUI();
  const r1=rank(total0()),x=nextN(),last=n.id==='fim',end=n.f&&!ND.some(y=>y.f===n.f&&!got(y)),ex=[r1!==r0?`Você subiu de nível: ${r1}!`:'',nw.length?`Conquista: ${nw.join(', ')}.`:'',''].filter(Boolean).join(' ');
  const go=x&&x.id!==n.id;
  ask(n.f?`Fase ${n.i+1}: ${n.f.n}`:n.w?'Aquecimento':'Desafio final',last?'Você tocou a música!':end?'Fase vencida!':'Desafio vencido!',(d+' '+ex).trim(),go?'Próximo: '+ttl(x):'Ver os desafios',()=>go?runN(x):show('song'),'Parar por aqui',()=>show(sBack),n.ty==='a'?'':k<3?'Tentar mais estrelas':'Repetir',()=>{if(k<3&&/^[mfjvGF]$/.test(n.ty)&&!n.sp)speed=mode==='vid'?1:speed<.7?.8:1;runN(n,0,1)});
  $('dG').innerHTML=[1,2,3].map(i=>`<i class="${i<=k?'on':''}" style="animation-delay:${i*.18}s">${ic('star')}</i>`).join('');$('dG').hidden=false;$('dG').setAttribute('aria-label',k+' de 3 estrelas');festaP();
}
const ttl=n=>n.lb.replace(/^[A-Z](?=[a-zç])/,x=>n.ty==='p'?x:x.toLowerCase())+(n.f?' · '+n.f.n:'');
function runN(n,skip,keepSp){
  stage=n;les=null;st.last=S.id;save();P=PF;
  if(n.ty==='a'){learn(n.nw,()=>award(n,3,'Os dedos já sabem onde ir.'));return}
  if(GM[n.ty]){GM[n.ty](n);return}
  if(n.ty==='t'){openPlay('me',n.f);return}
  if(n.ty==='p'){const{a,b,x,y}=n.pair,C=[],out=[];for(let i=0;i<6;i++){C.push(a,b);out.push({k:'ln',seg:[{c:i*2,t:''},{c:i*2+1,t:''}]})}openPlay('me',{n:x+' e '+y,P:{out,chords:C}});return}
  if(/^[mfjdG]$/.test(n.ty)){if(!keepSp)speed=n.ty==='d'?.8:.6;openPlay('auto',n.b||n.f);return}
  if(!(SITE&&S.yt)&&!S.au){pick();return}
  const g=()=>{if(!keepSp)speed=n.sp||(n.ty==='F'?1:.75);openPlay('vid',n.f)};if(!S.cal&&!skip&&!S.skip&&!(S.au&&S.tv!==VER))prep(g);else g();
}
// ---- aprender acordes um por um
let lc=[],li=0,after;
const cn0=k=>k+'ª corda'+(k===4?', a mais grossa':k===1?', a mais fina':'');
function learn(list,then){lc=list;li=0;after=then;if(!lc.length){then();return}show('learn');learnUI();earGo()}
function learnUI(){
  const c=lc[li],s=shape(c),n=4,{r,bar}=fingers(s),nm=['','indicador','médio','anelar','mindinho'],h=[];
  $('dots').innerHTML=lc.map((_,i)=>`<i class="${i<=li?'on':''}"></i>`).join('');$('cN').textContent=c;diagram($('cD'),c,K,s);
  if(bar)h.push([1,`Deite o dedo 1 (indicador) na ${bar[2]}ª casa, cobrindo da ${n-bar[0]}ª até a ${n-bar[1]}ª corda`]);
  s.map((f,i)=>({f,i,d:r[i]})).filter(x=>x.f>0&&!(bar&&x.f===bar[2])).sort((a,b)=>a.d-b.d).forEach(x=>h.push([x.d,`Dedo ${x.d} (${nm[x.d]}) na ${x.f}ª casa da ${cn0(n-x.i)}`]));
  if(!h.length)h.push(['0','Este não usa nenhum dedo da mão esquerda']);const mu=s.map((f,i)=>f<0?n-i:0).filter(Boolean),so=s.map((f,i)=>f===0?n-i:0).filter(Boolean);h.push(['↓',mu.length?`Toque todas menos a ${mu.map(x=>x+'ª').join(' e a ')} corda`:'Toque as quatro cordas, da grossa para a fina'+(so.length&&so.length<4?`. ${so.length>1?'Ficam soltas':'Fica solta'} a ${so.sort((a,b)=>a-b).map(x=>x+'ª').join(' e a ')}`:'')]);
  $('cH').innerHTML=h.map(([a,b])=>`<div class="how"><b>${a}</b><span>${b}</span></div>`).join('');
  $('cX').innerHTML='<button class="lk" id="lrc">Conferir corda por corda</button><button class="lk" id="lrd">Não entendi o desenho</button>';$('lrc').hidden=!navigator.mediaDevices?.getUserMedia;$('lrc').onclick=()=>corda(lc[li]);$('lrd').onclick=()=>{const k=li,L=lc,f=after,l0=les,s0=stage;EAR.stop();cenas('Como ler o desenho',DES(),()=>{les=l0;stage=s0;lc=L;after=f;li=k;show('learn');learnUI();earGo()})};$('got').textContent=li===lc.length-1?'Consegui':'Consegui, próximo';earUI();
}
$('eb').onclick=$('ep').onclick=()=>earGo(1);$('hear').onclick=()=>{EAR.quiet(2600);hearC(lc[li])};$('got').onclick=()=>{rec('c:'+lc[li],1);if(li<lc.length-1){li++;learnUI();$('learn').scrollTop=0}else{EAR.wait(null);after()}};
// ---- aulas
// o que o Zé Palheta ensina antes de pedir uma batida. PB = batidas; a grade mostra 16 pedacinhos, em duas linhas
const SOA=[0,2,4,5,7,9,11,13,14],PAL=[[1,1],[4,0],[6,0],[8,0],[10,1],[13,0],[15,0]];
const fulB=b=>b.map(([g,u,v=.9,l=.4,k])=>[g,u,v,l,k]);
const PB=[fulB(PT[0]),fulB(PT[1]),BAT.filter(x=>x[0]<8),BAT.filter(x=>x[0]>=8),BAT,
 [[0,0,1,.9],[4,0,.8,.1,'x'],[8,0,1,.9],[12,0,.8,.1,'x']],                                       // soa, seco
 Array.from({length:16},(_,g)=>SOA.includes(g)?[g,g%2,g%4?.8:.95,.24]:[g,g%2,.5,.1,'x']),       // levada com os vazios preenchidos de toque seco
 [[0,0,.9,.9,'g'],[4,0,.85,.5],[8,0,.9,.9,'g'],[12,0,.85,.5]],                                   // grave, todas
 PAL.filter(x=>x[0]<8).map(([g,t])=>[g,0,t?1:.8,.4,t?undefined:'g']),PAL.map(([g,t])=>[g,0,t?1:.8,.4,t?undefined:'g'])]; // partido alto (sílabas TU e TA)
const seta=h=>!h?'·':h[4]==='x'?'×':h[1]?'↑':'↓';
const gridB=k=>`<div class="tg" data-pb="${k}">${Array.from({length:16},(_,g)=>{const h=PB[k].find(x=>x[0]===g);return`<i class="${g%4?'':'be'}${h?.[4]?' q'+h[4]:''}">${seta(h)}<small>${g%4?(g%4===2&&h&&k<2?'e':''):g/4+1}</small></i>`}).join('')}</div><button class="ouv" data-pbt="${k}">${ic('play')}Ouvir esta batida</button>`;
async function playB(k){await boot();gStop();const q=15/(k>1?58:68),t0=ac.currentTime+.15,c=[...document.querySelectorAll('.tg[data-pb] i')];for(let g=0;g<32;g++){const h=PB[k].find(x=>x[0]===g%16),w=t0+g*q;if(g%4===0)tick(w,.25,2400,.04);if(h)strum('G',w,h[1],.55*(h[2]||1),q*1.8,h[4])}EAR.quiet(32*q*1000+600);gT=setInterval(()=>{const x=(ac.currentTime-t0)/q;c.forEach((e,i)=>e.classList.toggle('on',x>=0&&x<32&&i===Math.floor(x)%16));if(x>33)gStop()},25)}
const TB=[
 [{t:'Os quatro tempos',h:'<div class="big">1 2 3 4</div>',d:'Conte em voz alta, sempre no mesmo passo: 1, 2, 3, 4, 1, 2, 3, 4. Bata o pé em cada número. Esse passo firme é o pulso da música.'},{t:'A seta para baixo',h:'<div class="big">↓</div>',d:'Esta seta manda a mão descer, da corda mais grossa até a mais fina, passando pelas quatro cordas de uma vez.'},{t:'Juntando',h:0,d:'Uma descida em cada número. Aperte para ouvir e acompanhe com o pé.'}],
 [{t:'Depois de descer, a mão sobe',h:'<div class="big">↓ ↑</div>',d:'Para descer de novo, a mão precisa voltar. Nessa volta ela também pode tocar: é a seta para cima.'},{t:'O "e" da contagem',h:'<div class="big sm">1 2 e 3 4 e</div>',d:'O número é a descida. O "e" é a subida, bem no meio do caminho até o próximo número. Fale em voz alta: um, dois e, três, quatro e.'},{t:'Juntando',h:1,d:'Descida no número, subida no "e". Ouça e fale junto antes de tocar.'}],
 [{t:'A batida do samba tem duas metades',d:'Ela parece difícil porque é longa. Separando no meio, são duas frases curtas. Vamos só na primeira.'},{t:'Toques fora do número',d:'A mão continua subindo e descendo o tempo todo. Às vezes ela passa sem encostar nas cordas: são os pontinhos da grade.'},{t:'Primeira metade',h:2,d:'São cinco toques: desce, desce, desce-sobe, desce. Ouça quantas vezes quiser e cante junto.'}],
 [{t:'Segunda metade',h:3,d:'São quatro toques, e nenhum cai em cima do número. É isso que dá o balanço. Ouça e cante junto.'}],
 [{t:'A batida inteira',h:4,d:'Primeira linha, segunda linha, e volta. Esta é a batida mais usada no samba e no pagode. Comece devagar.'}],
 [{t:'O segredo está na mão esquerda',d:'Até aqui ela só apertava. Agora ela também vai soltar. É esse aperta e solta que dá o molho: o cavaquinho vira percussão.'},{t:'Como fazer o toque seco',d:'Faça o acorde. Sem tirar os dedos das cordas, pare de apertar: eles só encostam. Bata assim. Não sai nota, sai um "tchic". Se ainda soar nota, encoste mais um dedo.'},{t:'O sinal do toque seco',h:'<div class="big">×</div>',d:'Na grade, o × quer dizer: bata com a mão esquerda solta.'},{t:'Aperta, solta, aperta, solta',h:5,d:'Um toque soa, o outro sai seco. Ouça a diferença e depois faça igual. Eu confiro o tempo; quem confere o som seco é o seu ouvido.'}],
 [{t:'Lembra dos pontinhos?',d:'Na batida do samba, a mão passava sem tocar em alguns lugares. Agora ela toca ali também, só que seco.'},{t:'A mão não para nunca',h:6,d:'Desce, sobe, desce, sobe, sem parar. Aperte o acorde nas setas e solte nos ×. Vá bem devagar: primeiro a mão aprende, depois acelera.'}],
 [{t:'Você não precisa tocar tudo sempre',d:'Dá para bater só numa parte das cordas. Muda a cor do som sem mudar o acorde.'},{t:'Só as graves',h:`<div class="big gr">↓</div>`,d:'São a 4ª e a 3ª, as duas mais grossas. Faça um movimento curto e pare a palheta antes de chegar nas finas. Na grade, a seta fica azul.'},{t:'Tum e tá',h:7,d:'Cante: "tum" nas graves, "tá" em todas. Parece um surdo conversando com um tamborim.'}],
 [{t:'Partido alto',d:'É uma batida antiga da roda, a dos versos de improviso. Ela mistura toque nas graves, o tum, com toque em todas, o tá. E aqui a mão só desce.'},{t:'Primeira metade',h:8,d:'São três toques: tá, tum, tum. Repare que o primeiro não cai no 1: ele vem logo depois.'}],
 [{t:'Partido alto inteiro',h:9,d:'Cante antes de tocar: tá, tum, tum, e depois tum, tá, tum, tum. Existem outros jeitos de fazer o partido alto. Este é um dos mais usados para começar.'}]];
function teach(k,then,pre=[]){show('game');$('gT').textContent='A batida';cards([...pre,...TB[k].map(c=>({...c,h:typeof c.h==='number'?gridB(c.h):c.h}))],()=>{st.bt={...st.bt,[k]:1};save();gStop();then()})}
// ---- cenas animadas: a pessoa vê, copia e toca na tela
// cavaquinho deitado, com o braço para a esquerda; 0,0 é o meio da boca
const CVQ=(x='')=>`<g ${x}><path d="M-22 -30C-34 -42 -52 -30 -50 -14C-49 -6 -49 6 -50 14C-52 30 -34 42 -22 30C-14 24 -4 26 4 32C26 48 56 34 56 0S26 -48 4 -32C-4 -26 -14 -24 -22 -30Z" fill="#d98a3d" stroke="#7a4215" stroke-width="3"/><rect x="-134" y="-8" width="106" height="16" rx="3" fill="#6b3a17"/><path d="M-134 -11l-30 -3q-6 14 0 28l30 -3z" fill="#4d2710"/>${[-118,-104,-91,-79,-68,-58,-49,-41].map(a=>`<path d="M${a} -8V8" stroke="#e2c48f" stroke-width="2"/>`).join('')}<circle r="13" fill="#2b1508"/><rect x="28" y="-12" width="7" height="24" rx="2" fill="#4d2710"/>${[[-158,-17],[-144,-16],[-158,17],[-144,16]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="4.5" fill="#d8dfdc"/>`).join('')}<g class="crd">${[-4.8,-1.6,1.6,4.8].map((y,i)=>`<path d="M-134 ${y}H32" stroke="#fff" stroke-width="${1.9-i*.35}"/>`).join('')}</g></g>`;
// filmes curtos em 3D (pose/*.webp): uma folha de quadros por gesto, já espelhada
const FILME={senta:2200,peito:2200,abraca:2400,levanta:2000,mao:2400,dedos:5200,palheta:2600,bate:1240},fUrl=k=>`pose/${k}.webp`;let fT0=0,fId=0;
const filme=(k,a)=>`<div class="filme vira${k==='bate'?' q4':''}" data-f="${k}" role="img" aria-label="${a}" style="background-image:url(${fUrl(k)})"></div>`;
const preF=()=>Object.keys(FILME).forEach(k=>{new Image().src=fUrl(k)});
function rodaF(){const e=$('gM').querySelector('.filme'),id=++fId;if(!e)return;const k=e.dataset.f,C=k==='bate'?4:5,T=k==='bate'?16:20,D=FILME[k],q=i=>{e.style.backgroundPosition=`${i%C/(C-1)*100}% ${Math.floor(i/C)/3*100}%`};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){q(k==='bate'?4:k==='dedos'?0:T-1);return}fT0=performance.now();
  const f=()=>{if(id!==fId||!e.isConnected)return;const t=performance.now()-fT0;let i;
    if(k==='bate')i=Math.floor(((t%D)+D)%D/D*T);else if(k==='dedos'){const c=t%(D*2+2600);i=c<D?c/D*T:c<D+1700?T-1:c<D*2+1700?(1-(c-D-1700)/D)*T:0}else{const c=t%(D+1900);i=c/D*T}
    q(Math.max(0,Math.min(T-1,Math.floor(i))));requestAnimationFrame(f)};f()}
// perto do ferrinho soa limpo; longe, zumbe
const cFerro=`<svg class="cena" viewBox="0 0 320 230" role="img" aria-label="O dedo anda até perto do ferrinho e o som fica limpo"><rect x="16" y="70" width="288" height="96" rx="8" fill="#6b3a17"/>${[70,230].map(x=>`<rect x="${x}" y="70" width="8" height="96" fill="#e2c48f"/>`).join('')}${[88,108,128,148].map((y,i)=>`<path d="M16 ${y}H304" stroke="#fff" stroke-width="${3.4-i*.6}"/>`).join('')}<text x="154" y="60" font-size="16" font-weight="700" fill="#b3c0bc" text-anchor="middle">a casa</text><text x="234" y="190" font-size="15" font-weight="700" fill="#ffb84d" text-anchor="middle">ferrinho</text><g class="anda"><circle cx="208" cy="108" r="17" fill="#ff8a1f"/></g><g class="apg"><text x="110" y="216" font-size="19" font-weight="800" fill="#ff9d8a" text-anchor="middle">longe: zumbe</text></g><g class="ace"><text x="110" y="216" font-size="19" font-weight="800" fill="#7fe0a0" text-anchor="middle">perto: limpo</text></g></svg>`;
// cavaquinho grande, com as partes que dá para tocar
function partes(hl){const H={cai:'<path d="M176 40H306V158H176Z"/>',tar:'<rect x="6" y="66" width="52" height="66" rx="12"/>',bra:'<rect x="56" y="84" width="128" height="30" rx="8"/>',cas:'<rect x="86" y="84" width="16" height="30" rx="4"/>',boc:'<circle cx="222" cy="99" r="22"/>',cav:'<rect x="255" y="80" width="18" height="38" rx="6"/>'};
  return`<svg class="cena" viewBox="0 0 320 200" role="img" aria-label="Cavaquinho"><g transform="translate(222 99) scale(1.22)">${CVQ()}</g><g id="pz" fill="#ffb84d55" stroke="#ffb84d" stroke-width="3">${Object.entries(H).map(([k,x])=>x.replace(/\/>$/,` data-k="${k}" ${k===hl?'class="alvo"':'opacity="0"'}/>`)).join('')}</g></svg>`}
// passo a passo: mostra, a pessoa copia ou toca na parte certa, e segue
function cenas(title,L,then){let i=0;const f=()=>{const c=L[i];gStop();$('gT').textContent=title;$('gP').innerHTML=L.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');$('gQ').textContent=c.t;$('gF').className='';$('gF').textContent=c.d;$('gO').innerHTML='';
    $('gM').className=st.canh&&c.v?'canh':'';$('gM').innerHTML=(typeof c.h==='function'?c.h():c.h)+(c.v?`<div class="esp"><button id="cnh">${st.canh?'Sou destro':'Sou canhoto'}</button></div>`:'');
    if(c.v)$('cnh').onclick=()=>{st.canh=st.canh?0:1;save();f()};const nx=()=>{if(scr!=='game')return;if(++i<L.length)f();else{$('gM').className='';then()}};
    rodaF();$('gB').hidden=!!c.k;$('gB').textContent=c.b||'Já fiz igual';$('gB').onclick=nx;if(c.go)c.go();
    if(c.k){let done=0;$('gM').querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{if(done)return;if(e.dataset.k===String(c.k)){done=1;e.setAttribute('opacity',1);$('gF').className='ok';$('gF').textContent=pick1(['Isso!','Certo!','Boa!']);setTimeout(nx,800)}else{$('gF').textContent=c.w||'Quase. Olhe de novo e tente outra parte.'}})}
    $('game').scrollTop=0};show('game');f()}
// ---- como ler o desenho do acorde, para quem nunca viu um
function des(hl){
  const X=[58,98,138,178],Y=[52,96,140,184,228],on=(k,a,b)=>hl===k?a:b;let o='';
  if(hl==='casa')o+=[0,1,2,3].map(i=>`<rect x="58" y="${Y[i]+2}" width="120" height="40" fill="${i===1?'#ff8a1f55':'#ffffff10'}"/><text x="14" y="${Y[i]+28}" font-size="15" font-weight="800" fill="${i===1?'#ff8a1f':'#b3c0bc'}">${i+1}ª</text>`).join('');
  o+=Y.map((y,i)=>`<path d="M58 ${y}H178" stroke="${on('casa','#ffb84d','#8fa09a')}" stroke-width="${i?3:8}"/>`).join('');
  o+=X.map((x,i)=>`<path d="M${x} 52V228" stroke="${on('corda','#ff8a1f','#fff')}" stroke-width="${5.5-i*1.3}"/>`).join('');
  if(hl==='corda')o+=X.map((x,i)=>`<text x="${x}" y="34" font-size="17" font-weight="800" fill="#ffb84d" text-anchor="middle">${4-i}ª</text>`).join('')+'<text x="58" y="250" font-size="13" fill="#b3c0bc" text-anchor="middle">grossa</text><text x="178" y="250" font-size="13" fill="#b3c0bc" text-anchor="middle">fina</text>';
  const B=(s,f,n,c='#ff8a1f')=>`<circle cx="${X[s]}" cy="${(Y[f-1]+Y[f])/2}" r="16" fill="${c}"/>${n?`<text x="${X[s]}" y="${(Y[f-1]+Y[f])/2+6}" font-size="18" font-weight="800" fill="#160b00" text-anchor="middle">${n}</text>`:''}`,O=s=>`<circle cx="${X[s]}" cy="32" r="8" fill="none" stroke="#ffb84d" stroke-width="3.5"/>`,Z=s=>`<path d="M${X[s]-8} 24l16 16m0-16l-16 16" stroke="#ff7a66" stroke-width="4" stroke-linecap="round"/>`;
  if(hl==='bola')o+=B(2,2)+`<path d="M232 118H160" stroke="#ffb84d" stroke-width="3" marker-end="none"/><text x="236" y="112" font-size="14" font-weight="700" fill="#ffb84d">2ª corda</text><text x="236" y="130" font-size="14" font-weight="700" fill="#ffb84d">2ª casa</text>`;
  if(hl==='num')o+=B(1,2,1)+B(3,3,2);if(hl==='solta')o+=O(0)+O(1)+B(2,1,1)+O(3);if(hl==='x')o+=Z(0)+O(1)+B(2,1,1)+O(3);
  if(hl==='barra')o+=`<path d="M58 118H178" stroke="#ff8a1f" stroke-width="32" stroke-linecap="round"/><text x="58" y="124" font-size="18" font-weight="800" fill="#160b00" text-anchor="middle">1</text>`;
  if(hl==='todas')o+=[0,1,2,3].map(O).join('')+'<path d="M40 236C90 262 150 262 196 236" stroke="#ffb84d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M186 232l12 3-4 12" stroke="#ffb84d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  return`<svg class="des" viewBox="0 0 ${hl==='bola'?310:236} 266" role="img" aria-label="Desenho de acorde explicado">${o}</svg>`}
const maoS=`<svg class="des" viewBox="0 0 236 250" role="img" aria-label="Mão esquerda com os dedos numerados"><g fill="#f2b98a"><rect x="40" y="112" width="134" height="120" rx="40"/><rect x="42" y="62" width="28" height="90" rx="14"/><rect x="76" y="30" width="28" height="120" rx="14"/><rect x="110" y="22" width="28" height="120" rx="14"/><rect x="144" y="40" width="28" height="110" rx="14"/><rect x="164" y="132" width="62" height="30" rx="15" transform="rotate(-32 164 147)"/></g>${[[56,80,4],[90,48,3],[124,40,2],[158,58,1]].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="15" fill="#ff8a1f"/><text x="${x}" y="${y+6}" font-size="18" font-weight="800" fill="#160b00" text-anchor="middle">${n}</text>`).join('')}</svg>`;
// zonas de toque em cima do desenho: cordas (c1 a c4) e casas (h1 a h4)
const zon=(svg,k)=>svg.replace('</svg>',(k==='c'?[58,98,138,178].map((x,i)=>`<rect data-k="c${4-i}" x="${x-19}" y="44" width="38" height="190" rx="10" fill="#ffb84d55" stroke="#ffb84d" stroke-width="3" opacity="0"/>`):[52,96,140,184].map((y,i)=>`<rect data-k="h${i+1}" x="44" y="${y+2}" width="148" height="40" rx="8" fill="#ffb84d55" stroke="#ffb84d" stroke-width="3" opacity="0"/>`)).join('')+'</svg>').replace('class="des"','class="des cena"');
const DES=()=>[{t:'As linhas em pé são as cordas',h:des('corda'),d:'Este quadrinho é o braço do cavaquinho em pé. A corda mais grossa é a 4ª, na esquerda. A mais fina é a 1ª, na direita.',b:'Entendi'},
 {t:'Toque na 1ª corda, a mais fina',h:()=>zon(des(''),'c'),d:'Toque no desenho.',k:'c1',w:'A 1ª é a mais fina, lá na direita.'},
 {t:'Cada espaço é uma casa',h:des('casa'),d:'As linhas deitadas são os ferrinhos. A 1ª casa fica em cima, do lado das tarraxas.',b:'Entendi'},
 {t:'Agora toque na 3ª casa',h:()=>zon(des(''),'h'),d:'Conte de cima para baixo.',k:'h3',w:'Conte de cima para baixo: 1ª, 2ª, 3ª.'},
 {t:'Cada dedo tem um número',h:maoS,d:'1 é o indicador, 2 o médio, 3 o anelar e 4 o mindinho. Levante a mão e mexa um de cada vez.',b:'Mexi os quatro'},
 {t:'A bola junta tudo',h:des('num'),d:'O lugar da bola diz a corda e a casa. O número diz o dedo. Aqui: dedo 1 na 2ª casa da 3ª corda, e dedo 2 na 3ª casa da 1ª corda.',b:'Entendi'},
 {t:'O que aparece em cima',h:`<div class="two" style="justify-content:center">${des('solta')}${des('x')}</div>`,d:'Bolinha vazia: toque a corda sem apertar. Um x: não toque essa corda. Sem nenhum x, toque as quatro de uma vez.',b:'Entendi'},
 {t:'Uma faixa: um dedo só',h:des('barra'),d:'Deite o dedo 1 em cima de todas as cordas da faixa. Isso se chama pestana.',b:'Entendi'}];
const DQ=()=>[{t:'Que dedo vai na 1ª corda?',h:des('num'),o:opt('O médio, dedo 2',['O indicador, dedo 1','O mindinho, dedo 4']),w:'A 1ª corda é a da direita. Veja o número dentro da bola.'},{t:'Neste acorde, quantas cordas você toca?',h:dg('D7'),o:opt('As quatro',['Só as que têm bola','Três']),w:'Não tem nenhum x em cima, então toca todas.'}];
function doneA(i,k,d){
  const f=!doneL().includes(i);if(f)doneL().push(i);st.dn={d:today(),n:dayN()+1};streak();gain(k,f);les=null;stage=null;const nw=MD.filter(m=>!st.md?.[m[0]]&&m[2]()).map(m=>m[0]);nw.forEach(m=>(st.md??={})[m]=1);save();const x=nextT();
  ask(AULAS[i].t,'Lição concluída!',[d||'Se saiu enrolado, repita. É assim que a mão aprende.',nw.length?`Conquista: ${nw.join(', ')}.`:''].filter(Boolean).join(' '),x?'Próxima: '+x.t:'Ver a trilha',()=>x?x.go():show('home'),'Parar por aqui',()=>show('home'),'Repetir',()=>lesson(i,1));festaP()}
function lesson(i,now1){
  const a=AULAS[i],go=()=>{les=i;const n={cb:(k,d)=>doneA(i,k,d)},tocar=()=>{load(a.id);if(a.bt!=null)BTO=PB[a.bt];speed=a.sp<=.7?.6:a.sp<1?.8:1;learn(a.n||[],()=>openPlay(a.me?'me':'auto'))};
    if(a.tun){show('tuner');return}ref();if(a.gm){GM[a.gm](n);return}if(a.des){cenas(a.t,DES(),()=>quiz(n,DQ(),a.t));return}if(a.pos){postura(n,a.t);return}
    if(a.te!=null&&a.nt){teach(a.te,tocar);return}if(a.te!=null){teach(a.te,()=>tapG({cb:()=>{if(a.raw)tocar();else doneA(i,3)}},PB[a.te],a.bpm||64,a.t));return}tocar()};
  if(now1){go();return}ask('Zé Palheta diz',a.t,a.d,'Começar',go,'Agora não',()=>show('home'));zeD();stage=null}
// põe o Zé Palheta no alto do aviso
function zeD(m='feliz'){$('dG').innerHTML=mascot(m);$('dG').hidden=false;$('dG').classList.add('ze')}
$('tOk').onclick=()=>{if(stage?.ty==='k2'){award(stage,3,'Afinado! Confira de novo toda vez que for tocar.');return}if(les==null&&!stage){show('tools');return}EAR.stop();doneA(0,3,'Cavaquinho afinado! Confira de novo toda vez que for tocar.')};
// ---- escola
const allL=()=>ESCOLA.flatMap((m,i)=>m.l.map((l,j)=>({...l,m:i,id:i+'.'+j})));
const ref=()=>{load('or1');blk=null};
function runE(l){
  les=null;ref();const mid={back:'home'};stage=mid;$('gT').textContent=l.t;
  cards(l.c.map(c=>({...c,h:c.h?.[0]==='@'?dg(c.h.slice(1)):c.h})),()=>quiz({},l.q.map(([t,ok,no],j)=>({m:`q:${l.id}:${j}`,t,o:opt(ok,no)})),l.t,k1=>prac(l,k1)));
}
function prac(l,k1){
  const p=l.p,end=(k,d)=>awardE(l,Math.max(1,Math.round((k1+k)/2)),d);
  if(p.tp!=null){stage={back:'home',cb:end};tapG(stage,p.tp<2?PT[p.tp]:BAT,p.bpm,l.t);return}
  if(p.nt){stage={back:'home'};noteG(p.nt,l.t,p.d,end);return}
  const C=p.ch,go=()=>{stage={ty:'e',back:'home',cb:end};playCh(l.t,C,'me')};
  ask('Hora de tocar',l.t,EAR.on()||st.ear?'Toque cada acorde no cavaquinho. Eu ouço e só passo quando sair certo.':'Pegue o cavaquinho. O app pode ouvir pelo microfone e só passar quando o acorde sair certo.','Vamos',go,'Voltar',()=>show('home'));
}
function playCh(n,C,m){const s1=stage;ref();stage=s1;if(m==='auto')S.bpm=72;const out=[];for(let i=0;i<C.length;i+=4)out.push({k:'ln',seg:C.slice(i,i+4).map((_,j)=>({c:i+j,t:''}))});openPlay(m,{n,P:{out,chords:C}})}
function awardE(l,k,d){
  const r0=rank(total0()),g0=st.esc?.[l.id];st.esc={...st.esc,[l.id]:Math.max(st.esc?.[l.id]||0,k)};st.dn={d:today(),n:dayN()+1};streak();gain(k,!g0);const nw=MD.filter(m=>!st.md?.[m[0]]&&m[2]()).map(m=>m[0]);nw.forEach(m=>(st.md??={})[m]=1);save();
  const x=nextT(),r1=rank(total0());stage=null;
  ask(ESCOLA[l.m].t,'Lição aprendida!',[d,r1!==r0?`Você subiu de nível: ${r1}!`:'',nw.length?`Conquista: ${nw.join(', ')}.`:'',''].filter(Boolean).join(' '),x?'Próxima: '+x.t:'Voltar à trilha',()=>x?x.go():show('home'),'Parar por aqui',()=>show('home'),'Repetir',()=>runE(l));festaP();
  $('dG').innerHTML=[1,2,3].map(i=>`<i class="${i<=k?'on':''}" style="animation-delay:${i*.18}s">${ic('star')}</i>`).join('');$('dG').hidden=false;
}
// uma nota por vez, conferida pelo microfone
const NN=['ré','sol','si','ré'],CD=['4ª corda, a mais grossa','3ª corda','2ª corda','1ª corda, a mais fina'],PCN=['dó','dó#','ré','ré#','mi','fá','fá#','sol','sol#','lá','lá#','si'];
function neckN(s,f){const W=330,x=i=>20+i*50,y=i=>98-i*26;let h='';for(let i=0;i<=6;i++)h+=`<path d="M${x(i)} 14V104" stroke="#d9b98a" stroke-width="${i?2.5:6}"/>`;for(let i=0;i<4;i++)h+=`<path d="M${x(0)} ${y(i)}H${W}" stroke="#fff0d4" stroke-width="${3-i*.5}"/>`;h+=f?`<circle cx="${x(f)-25}" cy="${y(s)}" r="13" fill="#ff8a1f"/><text x="${x(f)-25}" y="${y(s)+6}" text-anchor="middle" font-size="16" font-weight="800" fill="#160b00">${f}</text>`:`<circle cx="9" cy="${y(s)}" r="7" fill="none" stroke="#ffb84d" stroke-width="3"/>`;return`<svg viewBox="0 0 ${W} 118" style="width:100%;max-width:none;background:#3b1c08;border-radius:14px" role="img" aria-label="${CD[s]}, ${f?'casa '+f:'solta'}">${h}</svg>`}
async function noteG(L,title,desc,end){
  await boot();show('game');$('gT').textContent=title;let i=0,byEar=0;
  const f=()=>{const[s,q]=L[i],m=OPEN[s]+q;$('gP').innerHTML=L.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');$('gQ').textContent=cap(PCN[m%12]);$('gM').innerHTML=neckN(s,q);$('gF').className='';$('gF').textContent=(i?'':desc+' ')+CD[s]+(q?`, casa ${q}.`:', solta.')+(EAR.on()?' Estou ouvindo...':'');
    $('gO').innerHTML=(EAR.on()||!navigator.mediaDevices?'':'<button id="nE">Deixar o app ouvir</button>')+'<button id="nH">Ouvir a nota</button>';$('nH').onclick=()=>{EAR.quiet(1900);live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.02));live=[note(m,ac.currentTime+.04,.8,1.4,12000)]};if($('nE'))$('nE').onclick=async()=>{try{await EAR.start();st.ear=1;save()}catch(e){st.ear=0}f()};
    $('gB').hidden=false;$('gB').textContent=i<L.length-1?'Consegui, próxima':'Consegui';const nx=e=>{if(scr!=='game')return;if(e)byEar++;EAR.wait(null);if(++i<L.length)f();else end(byEar>=L.length*.8?3:byEar?2:2,byEar?`${byEar} de ${L.length} notas conferidas pelo microfone.`:'Com o microfone ligado, eu confiro nota por nota.')};$('gB').onclick=()=>nx(0);
    if(EAR.on())EAR.note(m,()=>{$('gF').textContent='Isso!';$('gF').className='ok';EAR.wait(null);setTimeout(()=>nx(1),380)})};
  if(st.ear)try{await EAR.start()}catch(e){}if(scr==='game')f();
}
// ---- voltas da roda
let rK=0,rV='q';
const volta=(v,k)=>VOLTAS[v].g.map(([a,q])=>SH[(k+a)%12]+q);
function rodaSongs(){const out=[],G=VOLTAS[rV==='s'?'s':rV].g.slice(rV==='s'?4:0,rV==='s'?7:rV==='m'?3:4);
  const all=[...ORIG.map(x=>get(x.id)),...Object.keys(st.songs).filter(i=>st.songs[i].raw&&!BASE.some(b=>b.id===i)).map(get)];
  for(const s of all){const C=parse(s.raw||'').chords.map(c=>{const e=easy(c),x=split(e);return[pc(x.root),/^m(?!aj)/.test(x.q)?'m':/7/.test(x.q)?'7':'']}),hit={};
    for(let i=0;i+G.length<=C.length;i++){const k=(C[i][0]-G[0][0]+12)%12;if(G.every(([a,q],j)=>C[i+j][0]===(k+a)%12&&(C[i+j][1]===q||q===''&&C[i+j][1]==='7'&&j>0)))hit[k]=(hit[k]||0)+1}
    const b=Object.entries(hit).sort((x,y)=>y[1]-x[1])[0];if(b)out.push({s,k:+b[0]})}return out}
// ---- afinador
let tS=[0,0,0,0],tH=0;
function tunUI(){const o=EAR.on();$('tG').hidden=o||!navigator.mediaDevices?.getUserMedia;$('tM').hidden=!o;if(o&&!$('tN').textContent)$('tN').textContent='Toque uma corda'}
// mostrador: centésimos de semitom (100 = uma casa). O miolo é largo e as pontas são comprimidas, para a agulha não bater no fim à toa
const AGU=c=>50+46*Math.tanh(c/75);let tU=-1;
const tunK=()=>{$('tK').innerHTML=[0,1,2,3].map(i=>`<span class="${tS[i]?'on':''}${tU===i?' at':''}">${4-i}ª ${NN[i]}${tS[i]?' ✓':''}</span>`).join('')};
async function tunGo(){try{await EAR.start();st.ear=1;save()}catch(e){ask('','Sem o microfone','Libere o microfone para este site no navegador. Ou afine de ouvido, tocando nas cordas abaixo.','Entendi',()=>{},'Fechar');return}
  tS=[0,0,0,0];tU=-1;$('tN').textContent='';tunUI();$('tL').querySelectorAll('u').forEach(u=>u.style.left=AGU(+u.dataset.c)+'%');tunK();$('tH').textContent='';$('tI').style.left='50%';
  let H=[],last=0,low=1,t0=0,sm=null,far=0,okT=0;
  const clr=()=>{H=[];sm=null;far=0;okT=0};
  EAR.tune((f,e)=>{if(scr!=='tuner')return;const n=performance.now();if(f<0){clr();last=0;return}
    if(e!=null){if(e>low*1.9&&n-t0>250){t0=n;clr();tU=-1;low=e}low=Math.min(Math.max(e,1e-4),low*1.03+1e-5)}      // palhetada nova: solta a corda travada
    if(!f){if(last&&n-last>1800){$('tI').classList.add('off')}return}
    if(n-t0<170)return;                                                                                      // o começo da nota sai sempre um pouco alto
    const m=69+12*Math.log2(f/440);H.push(m);if(H.length>7)H.shift();if(H.length<3)return;const md=H.slice().sort((a,b)=>a-b)[H.length>>1];
    let s=0;OPEN.forEach((o,i)=>{if(Math.abs(o-md)<Math.abs(OPEN[s]-md))s=i});if(tU<0)tU=s;else if(s!==tU){if(++far<9)return;tU=s;sm=null;far=0}else far=0;                     // outra corda vibrando junto não conta
    sm=sm==null||Math.abs(md-sm)>.6?md:sm+(md-sm)*.35;last=n;const c=(sm-OPEN[tU])*100,a=Math.abs(c),ok=a<=(tS[tU]?6:4);
    const I=$('tI');I.classList.remove('off');I.style.left=AGU(c)+'%';I.classList.toggle('ok',ok);
    $('tN').textContent=`${4-tU}ª corda (${NN[tU]})`;const r=Math.round(c);$('tH').textContent=ok?'0':(r>0?'+':'−')+Math.abs(r);
    $('tC').textContent=ok?'Afinada!':a>350?'Está longe. Veja se é esta corda mesmo':c<0?(a<=12?'Quase! Aperte só um tiquinho':a<=40?'Baixa. Aperte um pouco':'Bem baixa. Aperte devagar'):(a<=12?'Quase! Afrouxe só um tiquinho':a<=40?'Alta. Afrouxe um pouco':'Bem alta. Afrouxe devagar');
    if(ok){okT=okT||n;if(n-okT>350&&!tS[tU]){tS[tU]=1;navigator.vibrate?.(40);if(tS.every(Boolean))$('tC').textContent='As quatro cordas estão afinadas!'}}else{okT=0;if(a>12)tS[tU]=0}tunK()});
}
// ---- gravar o som do próprio cavaquinho
const SP=[[0,0],[0,4],[0,8],[1,0],[1,3],[1,6],[2,0],[2,3],[2,7],[3,0],[3,4],[3,8]].map(([s,f])=>({s,f,m:0}));
let sG=null,sI=0,sL=[];
function somStop(){if(!sG)return;const g=sG;sG=null;try{g.n.disconnect()}catch(e){}g.st.getTracks().forEach(t=>t.stop());g.c.close().catch(()=>{})}
async function somUI(){const L=await idb('readonly',o=>o.get('som'))||[];if(sG){const p=SP[sI];$('oM').innerHTML=neckN(p.s,p.f);$('oQ').textContent=`${sI+1} de ${SP.length}: ${CD[p.s]}, ${p.f?'casa '+p.f:'solta'}`;$('oG').textContent='Parar'}
  else{$('oM').innerHTML='';$('oQ').textContent=L.length?`${L.length} notas gravadas do seu cavaquinho.`:'Grave 12 notas e todos os acordes do app passam a ter o som do seu cavaquinho.';$('oD').textContent=L.length?'':'Afine antes. Num lugar quieto, toque uma nota por vez com a palheta e deixe soar até eu avisar.';$('oG').textContent=L.length?'Gravar de novo':'Começar'}
  $('oU').hidden=$('oE').hidden=$('oH').hidden=!!sG||!L.length;$('oU').textContent=st.som===0?'Usar o som do meu cavaquinho':'Voltar ao som de fábrica'}
async function somGo(){
  if(sG){somStop();somUI();return}let str;try{str=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){ask('','Sem o microfone','Libere o microfone para este site no navegador.','Entendi',()=>{},'Fechar');return}
  const c=new(window.AudioContext||window.webkitAudioContext)();await c.resume();const src=c.createMediaStreamSource(str),n=c.createScriptProcessor(2048,1,1),z=c.createGain();z.gain.value=0;const sr=c.sampleRate,N=Math.round(sr*3.2),R=new Float32Array(N);let w=0,quiet=0,at=-1,fl=.004,rest=0;sI=0;sL=[];sG={c,st:str,n};
  n.onaudioprocess=e=>{if(!sG)return;const d=e.inputBuffer.getChannelData(0);let s=0,pk=0;for(const v of d){s+=v*v;pk=Math.max(pk,Math.abs(v))}s=Math.sqrt(s/d.length);for(const v of d)R[w++%N]=v;
    if(at<0){if(rest>0){rest--;return}if(s<fl*2.5)fl=fl*.9+s*.1;if(s>Math.max(.012,fl*5)&&quiet>2){at=w-d.length;$('oD').textContent='Ouvindo...'}quiet=s<Math.max(.01,fl*3.5)?quiet+1:0;return}
    if(w-at<sr*1.7)return;const T=Math.round(sr*1.7),a=new Float32Array(T);for(let i=0;i<T;i++)a[i]=R[(at-Math.round(sr*.02)+i+N*4)%N];at=-1;quiet=0;
    const p=SP[sI],want=OPEN[p.s]+p.f,h=EAR.pitch(a.subarray(Math.round(sr*.08),Math.round(sr*.08)+8192),sr),m=h?69+12*Math.log2(h/440):0;let mx=0;for(const v of a)mx=Math.max(mx,Math.abs(v));
    if(!h||Math.abs(m-want)>.6){$('oD').textContent=h?`Ouvi ${PCN[((Math.round(m)%12)+12)%12]}, e esperava ${PCN[want%12]}. Confira a corda e a casa.`:'Não peguei bem. Toque um pouco mais forte.';rest=6;return}
    if(mx>.985){$('oD').textContent='Ficou alto demais e estourou. Afaste um pouco o celular.';rest=6;return}
    let i0=0;while(i0<T&&Math.abs(a[i0])<mx*.08)i0++;i0=Math.max(0,i0-Math.round(sr*.002));const o=new Int16Array(T-i0),fd=sr*.25;for(let i=0;i<o.length;i++)o[i]=Math.round(a[i0+i]/mx*.85*32767*Math.min(1,(o.length-i)/fd));
    sL.push({m:want,p:m,sr,d:o});sI++;rest=8;if(sI<SP.length){$('oD').textContent='Peguei! Agora a próxima.';somUI();return}
    somStop();idb('readwrite',x=>x.put(sL,'som')).then(async()=>{st.som=1;save();buf=null;await somUI();$('oD').textContent='Pronto! O app já toca com o som do seu cavaquinho.'})};
  src.connect(n);n.connect(z).connect(c.destination);$('oD').textContent='Toque a nota mostrada e deixe soar.';somUI()}
async function somSend(){const L=await idb('readonly',o=>o.get('som'))||[],f=new File([JSON.stringify(L.map(x=>{const u=new Uint8Array(x.d.buffer);let s='';for(let i=0;i<u.length;i+=8190)s+=btoa(String.fromCharCode(...u.subarray(i,i+8190)));return{m:x.m,p:x.p,sr:x.sr,d:s}}))],'som-do-cavaquinho.txt',{type:'text/plain'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
// ---- metrônomo
let mT=null,mB=80,mN=2,mS=false,mI=0,mW=0,mP=[];
function mUI(){mB=st.met||80;$('mV').textContent=mB;$('mR').value=mB;$('mG').textContent=mT?'Parar':'Começar';$('mC').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.c===mN));$('mZ').textContent=mS?'Com samba: ligado':'Com samba: desligado';$('mD').innerHTML=Array.from({length:mN},(_,i)=>`<i data-i="${i}"></i>`).join('')}
function mStop(){clearInterval(mT);mT=null}
async function mGo(){if(mT){mStop();mUI();return}await boot();mI=0;mW=ac.currentTime+.1;mT=setInterval(()=>{const q=15/mB;while(mW<ac.currentTime+.12){const g=mI%(mN*4),b=g/4;if(g%4===0){tick(mW,b?.4:.65,b?2100:3000,.045);const w=mW,k=b;setTimeout(()=>$('mD').querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i===k)),Math.max(0,(w-ac.currentTime)*1000))}if(mS){tick(mW,[.09,.03,.04,.08][g%4],7500,.05);if(g%8===4)surdo(mW,.4);if(g%8===0)surdo(mW,.14)}mW+=q;mI++}},25);mUI()}
const mSet=v=>{st.met=mB=Math.max(40,Math.min(200,Math.round(v)));save();mUI()};
// ---- jogos curtos: perguntas, cartões e batida
let gT=null,gEnd=null;
function gStop(){clearInterval(gT);gT=null;gEnd?.();gEnd=null}
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pick1=(a,no=[])=>{const b=a.filter(x=>!no.includes(x));return b[Math.floor(Math.random()*b.length)]};
const drawD=()=>document.querySelectorAll('#game [data-dg]').forEach(e=>diagram(e,e.dataset.dg,K,shape(e.dataset.dg)));
const dg=c=>`<svg data-dg="${esc(c)}" role="img"></svg>`;
function cards(L,then){let i=0;const f=()=>{const c=L[i];$('gP').innerHTML=L.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');$('gQ').textContent=c.t;gStop();$('gM').innerHTML=c.h||`<div class="zeb">${mascot(i===L.length-1?'festa':'feliz')}</div>`;$('gF').textContent=c.d;$('gF').className='';$('gO').innerHTML='';$('gB').hidden=false;$('gB').textContent='Entendi';$('gB').onclick=()=>{if(++i<L.length)f();else then()};drawD();$('game').scrollTop=0};show('game');f()}
// errou? a pergunta volta no fim, até acertar
function quiz(n,Q,title,end){
  $('gT').textContent=title;const tot=Q.length;let L=Q.slice(),err=0,ok=0;show('game');
  const f=()=>{const q=L[0];$('gP').innerHTML=Array.from({length:tot},(_,k)=>`<i class="${k<ok?'on':''}"></i>`).join('');$('gQ').textContent=q.t;$('gM').innerHTML=(q.h||'')+(q.play?'<button id="gR">Ouvir de novo</button>':'');$('gF').textContent='';$('gF').className='';$('gB').hidden=true;
    $('gO').innerHTML=q.o.map((o,i)=>`<button data-g="${i}" ${o.a?`aria-label="${esc(o.a)}"`:''}>${o.h||esc(o.t)}</button>`).join('');drawD();if(q.play){$('gR').onclick=q.play;q.play()}
    $('gO').querySelectorAll('button').forEach(b=>b.onclick=()=>{const o=q.o[+b.dataset.g];if(q.m&&!q.z){q.z=1;rec(q.m,!!o.k)}if(n?.once){$('gO').querySelectorAll('button').forEach(e=>e.disabled=true);b.classList.add('esc');setTimeout(()=>{if(scr!=='game')return;if(!o.k)n.er=tot-L.length;L.shift();ok++;if(!o.k||!L.length)end(3,0);else f()},350);return}$('gO').querySelectorAll('button').forEach((e,i)=>{e.disabled=true;if(q.o[i].k)e.classList.add('ok')});const go=()=>{if(scr!=='game')return;if(L.length)f();else{const k=err<=tot*.12?3:err<=tot*.4?2:1;end?end(k,err):award(n,k,err?`${err} ${err===1?'erro':'erros'} no caminho. As que errou voltaram até sair.`:'Sem nenhum erro!')}};
      L.shift();if(o.k){ok++;$('gF').textContent=pick1(['Isso!','Certo!','Boa!','É esse!']);$('gF').className='ok';setTimeout(go,850)}else{err++;b.classList.add('no1');L.push(q);$('gF').textContent=q.w||'Quase. A resposta certa está marcada.';$('gB').hidden=false;$('gB').textContent='Continuar';$('gB').onclick=go}})};f()}
const opt=(ok,no,f=x=>({t:x}))=>mix([{...f(ok),k:1},...no.map(f)]);
const strOf=async i=>{await boot();live.forEach(x=>x.g.gain.setTargetAtTime(0,ac.currentTime,.02));live=[note(OPEN[i],ac.currentTime+.05,.8,0,12000)]};
// bata na tela junto com a levada; o app mede o tempo de cada toque
async function tapG(n,pt,bpm,title){
  await boot();show('game');$('gT').textContent=title;$('gP').innerHTML='';$('gQ').textContent='Ouça duas vezes, depois bata junto';$('gF').textContent='A seta mostra o lado: ↓ desce a mão, ↑ sobe.';$('gF').className='';
  const q=15/bpm,BARS=6;$('gM').innerHTML=`<div class="tg">${Array.from({length:16},(_,g)=>{const h=pt.find(x=>x[0]===g);return`<i class="${g%4?'':'be'}${h?.[4]?' q'+h[4]:''}">${seta(h)}<small>${g%4?(g%4===2&&h?'e':''):g/4+1}</small></i>`}).join('')}</div>`;
  $('gO').innerHTML='<button id="pad">Começar</button>';$('gB').hidden=true;const pad=$('pad'),cells=[...document.querySelectorAll('.tg i')];let t0=0,g=0,taps=[],on1=false;
  const fin=()=>{gStop();const ex=[];for(let b=2;b<BARS;b++)for(const[p]of pt)ex.push(t0+(b*16+p)*q);const near=t=>ex.reduce((a,x)=>Math.abs(x-t)<Math.abs(a-t)?x:a,1e9),df=taps.map(t=>t-near(t)).filter(d=>Math.abs(d)<.3).sort((a,b)=>a-b),off=df.length?Math.max(-.12,Math.min(.26,df[df.length>>1])):0;
    const used=new Set();for(const t of taps){const e=near(t-off);if(Math.abs(t-off-e)<Math.min(.13,q*.55))used.add(e)}const pc=Math.max(0,used.size-Math.max(0,taps.length-ex.length)*.5)/ex.length,k=pc>=.85?3:pc>=.65?2:1;
    if(pc<.4){ask('','Quase! Vamos de novo',`Você acertou ${Math.round(pc*100)}% das batidas. Conte 1, 2, 3, 4 em voz alta e siga as setas.`,'Tentar de novo',()=>tapG(n,pt,bpm,title),n.cb?'Voltar':'Ver a trilha',()=>show(n.back||(n.cb?'home':'song')));return}if(PB.indexOf(pt)>=0)rec('b:'+PB.indexOf(pt),pc>=.65);award(n,k,`Você acertou ${Math.round(pc*100)}% das batidas.`)};
  pad.onpointerdown=e=>{e.preventDefault();if(!on1){on1=true;t0=ac.currentTime+.25;g=0;pad.textContent='Ouça...';gT=setInterval(()=>{const now1=ac.currentTime;while(g<BARS*16&&t0+g*q<now1+.12){const w=t0+g*q,c=g%16,h=pt.find(x=>x[0]===c),b=Math.floor(g/16);if(c%4===0)tick(w,b>1?.42:.3,2400,.04);if(h&&b<2)strum('G',w,h[1],.5,q*1.6,h[4]);if(c===0&&b%2===0)surdo(w,.3);g++}
      const x=(now1-t0)/q;cells.forEach((e,i)=>e.classList.toggle('on',x>=0&&i===Math.floor(x)%16));const b=Math.floor(x/16);if(x>=0){pad.textContent=b<2?(x>28?'Prepare...':'Ouça...'):'BATA';pad.classList.toggle('go',b>1||x>28)}if(now1>t0+BARS*16*q+.3)fin()},25);return}
    const t=ac.currentTime-(ac.outputLatency||0);if(t>t0+(32-1.5)*q){taps.push(t);pad.classList.remove('hit');void pad.offsetWidth;pad.classList.add('hit')}};
}
const cas=n=>n+'ª casa';
const GM={
  k1(n){preF();const P=[['tar','As tarraxas','Girando aqui, a corda aperta ou afrouxa. É onde se afina.'],['bra','O braço','É aqui que a mão esquerda aperta as cordas.'],['boc','A boca','O som sai por ela. A palheta bate por perto.']],at=i=>()=>boot().then(()=>note(OPEN[i],ac.currentTime+.05,.7,0,12000));
    cenas('Conheça o cavaquinho',[...P.map(([k,t,d])=>({t,d,h:partes(k),b:'Achei no meu'})),{t:'Toque nas tarraxas',d:'Onde a gente afina?',h:()=>partes(''),k:'tar',w:'Elas ficam na ponta do braço.'},{t:'Toque na boca',d:'Por onde sai o som?',h:()=>partes(''),k:'boc',w:'É o buraco redondo no meio do corpo.',go:at(1)}],()=>{$('gT').textContent='Conheça o cavaquinho';award(n,3,'Agora você já sabe o nome das partes.')})},
  k2(){show('tuner')},
  k3(n){const L=mix(['D7','C','Am','E7','A7','Em','Dm']).slice(0,6);quiz(n,L.map((c,i)=>{const s=shape(c),f=fingers(s).r,op=s.filter(x=>x===0).length,j=f.indexOf(1);return i%2||j<0?{t:'Quantas cordas ficam soltas?',h:dg(c),o:opt(String(op),mix(['0','1','2','3','4'].filter(x=>x!==String(op))).slice(0,2)),w:'Conte as bolas vazias em cima.'}:{t:'Em que casa vai o dedo 1?',h:dg(c),o:opt(cas(s[j]),mix([1,2,3,4,5].filter(x=>x!==s[j])).slice(0,2).map(cas)),w:'Procure a bola com o número 1 e conte de cima para baixo.'}}),'Ler o desenho')},
  k4(n){const N=['4ª, a mais grossa','3ª','2ª','1ª, a mais fina'];quiz(n,[0,3,1,3,2,0].map((i,k)=>k<2||i===0||i===3?{t:'Este som é da corda mais grossa ou da mais fina?',play:()=>strOf(i),o:[{t:'Mais grossa',k:i===0?1:0},{t:'Mais fina',k:i===3?1:0}],w:'A grossa soa grave. A fina soa aguda.'}:{t:'Que corda é esta?',play:()=>strOf(i),o:opt(N[i],[N[i===1?3:0]]),w:'Compare com a mais grossa, que é a mais grave.'}),'As cordas')},
  k5(n){if(!(st.bt||{})[0]){teach(0,()=>GM.k5(n));return}tapG(n,PT[0],70,'A primeira batida')},
  r(n){const lv=n.lv<2?n.lv+1:4;if(!(st.bt||{})[lv]){teach(lv,()=>{show('game');GM.r(n)});return}tapG(n,n.lv<2?PT[n.lv+1]:bat(),Math.max(52,S.bpm*.72),'Batida')},
  q(n){const L=n.ch,Q=[];mix([...L,...L]).slice(0,8).forEach((c,i)=>{const no=mix(L.filter(x=>x!==c)).slice(0,i%2?1:2);Q.push(i%2?{m:'c:'+c,t:`Qual destes é o ${c}?`,o:opt(c,no,x=>({h:dg(x),a:'Desenho'})),w:'Olhe o desenho marcado e repita a forma no braço.'}:{m:'c:'+c,t:'Que acorde é este?',h:dg(c),o:opt(c,no)})});quiz(n,Q,'Memória')},
  o(n){const L=n.ch,Q=[];for(let i=0;i<8;i++){const a=pick1(L),b=pick1(L,[a]);if(i<3){const eq=Math.random()<.5,z=eq?a:b;Q.push({t:'Os dois sons são iguais ou diferentes?',play:async()=>{await boot();const t=ac.currentTime+.05;strum(a,t,0,.55,1);strum(z,t+1.3,0,.55,1.4)},o:[{t:'Iguais',k:eq?1:0},{t:'Diferentes',k:eq?0:1}],w:`Eram ${a} e ${z}. Ouça de novo na próxima.`})}
      else Q.push({t:`Qual tocou: ${[a,b].sort().join(' ou ')}?`,h:`<div class="two">${[a,b].sort().map(c=>`<button data-h="${esc(c)}">Ouvir ${esc(c)}</button>`).join('')}</div>`,play:()=>hearC(a),o:[a,b].sort().map(c=>({t:c,k:c===a?1:0})),w:`Era o ${a}. Compare os dois antes de responder.`})}quiz(n,Q,'Ouvido')}
};
function postura(n,t){preF();const snd=()=>{boot().then(()=>{let k=0;const f=()=>{if(scr!=='game')return;fT0=performance.now()+40-310-(k%2)*620;strum('G',ac.currentTime+.04,k++%2,.5,.55)};f();gT=setInterval(f,620)})};
  cenas(t,[{t:'Sente na ponta da cadeira',d:'Costas retas, ombros soltos, os dois pés no chão. Estou aqui como num espelho: copie do mesmo lado que você vê.',h:filme('senta','Pessoa endireitando as costas na cadeira'),v:1},
   {t:'Encoste ele no corpo',d:'O fundo do cavaquinho fica colado em você, logo abaixo do peito. Não deite ele no colo.',h:filme('peito','Pessoa trazendo o cavaquinho para junto do corpo'),v:1},
   {t:'Abrace com o braço que bate',d:'O antebraço prende o cavaquinho contra o corpo. Solte a outra mão: ele tem que ficar parado sozinho.',h:filme('abraca','Pessoa abraçando o cavaquinho com o antebraço'),v:1,b:'Ficou firme'},
   {t:'Levante a ponta do braço',d:'O braço do cavaquinho sobe um pouco, na diagonal. Não deixe cair para a frente.',h:filme('levanta','Pessoa levantando a ponta do cavaquinho'),v:1},
   {t:'A outra mão vai no braço',d:'Ela só aperta as cordas. Quem segura o peso é o abraço.',h:filme('mao','Pessoa levando a outra mão até o braço do cavaquinho'),v:1},
   {t:'Polegar atrás, dedos em arco',d:'O polegar apoia atrás do braço. Os outros dedos fazem um arco e apertam com a pontinha. A imagem dá a volta para você ver os dois lados.',h:filme('dedos','Mão apertando as cordas, e a volta mostrando o polegar atrás do braço'),v:1},
   {t:'Encoste perto do ferrinho',d:'Veja a bola andar: longe do ferrinho a corda zumbe, perto ela soa limpa.',h:cFerro},
   {t:'Segure a palheta',d:'Entre o polegar e o lado do indicador, sem apertar demais. Só a pontinha fica para fora.',h:filme('palheta','Mão pegando a palheta entre o polegar e o indicador'),v:1},
   {t:'Agora solte o punho e bata',d:'Sem apertar nada, as cordas soltas já formam um acorde. Bata junto comigo, para baixo e para cima.',h:filme('bate','Pessoa batendo nas cordas para baixo e para cima'),v:1,go:snd,b:'Toquei junto'}],()=>{gStop();$('gT').textContent=t;award(n,3,'Postura pronta! Se cansar, solte os ombros e comece de novo.')})}
// ---- trilha: uma lista só, na ordem certa, com as músicas entre as partes
// ---- memória: cada acorde, batida e pergunta tem uma meia-vida em dias. Acertou depois de um intervalo, ela cresce; errou, cai pela metade
const dia0=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function rec(k,ok){const d=dia0(),m=st.mm??={},e=m[k],h=!e?1:!ok?Math.max(.7,e[0]*.5):d>e[1]?Math.min(60,e[0]*2.2):Math.min(60,e[0]*1.05);m[k]=[+h.toFixed(2),d,(e?.[2]||0)+1];save()}
const lemb=k=>{const e=st.mm?.[k];return e?2**(-(dia0()-e[1])/e[0]):1};
function mmFill(){const m=st.mm??={};for(const i of doneL())for(const c of AULAS[i]?.n||[])m['c:'+c]??=[1.5,dia0()-2,1];for(const i of doneL()){const b=AULAS[i]?.te;if(b!=null)m['b:'+b]??=[2,dia0()-2,1]}}
const sabe=()=>Object.keys(st.mm||{}).filter(k=>k[0]==='c').map(k=>k.slice(2));
const venc=()=>Object.keys(st.mm||{}).filter(k=>lemb(k)<.55).sort((a,b)=>lemb(a)-lemb(b));
// a troca de acordes mais lenta que a pessoa tem, medida enquanto ela toca
function lenta(no=[]){const s=sabe(),L=Object.entries(st.tr||{}).filter(([k,v])=>{const[a,b]=k.split(' ');return v>1.6&&s.includes(a)&&s.includes(b)&&!no.includes(k)}).sort((a,b)=>b[1]-a[1]);return L[0]?.[0].split(' ')}
const podeRev=()=>{mmFill();return doneL().length>=3&&sabe().length>1};
function revQ(){const s=sabe(),pool=[...new Set([...s,'G','C','D7','Am'])],all=Object.keys(st.mm).sort((a,b)=>lemb(a)-lemb(b)),Q=[];
  all.filter(k=>k[0]==='c').slice(0,4).forEach((k,i)=>{const c=k.slice(2),no=mix(pool.filter(x=>x!==c)).slice(0,2);Q.push(i%2?{m:k,t:`Qual destes é o ${c}?`,o:opt(c,no,x=>({h:dg(x),a:'Desenho'})),w:'Olhe o desenho marcado e repita a forma no braço.'}:{m:k,t:'Que acorde é este?',h:dg(c),o:opt(c,no),w:'Olhe a resposta marcada e monte a forma no braço.'})});
  const E=allL();all.filter(k=>k[0]==='q'&&lemb(k)<.7).slice(0,3).forEach(k=>{const[,id,j]=k.split(':'),q=E.find(l=>l.id===id)?.q[+j];if(q)Q.push({m:k,t:q[0],o:opt(q[1],q[2])})});return Q}
function revisao(de='home'){
  les=null;ref();mmFill();const pr=lenta(),s=Object.keys(st.mm).filter(k=>k[0]==='c').sort((a,b)=>lemb(a)-lemb(b)).map(k=>k.slice(2)),[a,b]=pr||s,bt=venc().find(k=>k[0]==='b');let soma=0,n=0;
  const fim=()=>{stage=null;st.rd=today();st.rvn=(st.rvn||0)+1;st.dn={d:today(),n:dayN()+1};streak();const k=Math.max(1,Math.round(soma/n));gain(2,1);st.dr=day0(0);const nw=MD.filter(m=>!st.md?.[m[0]]&&m[2]()).map(m=>m[0]);nw.forEach(m=>(st.md??={})[m]=1);save();
      ask('Revisão do dia',k===3?'Memória afiada!':'Revisão feita!',(pr?`A troca ${a} para ${b} é a sua mais lenta. Ela volta até ficar leve. `:'O que você acertou demora mais para voltar. O que errou volta amanhã. ')+(nw.length?`Conquista: ${nw.join(', ')}.`:''),'Continuar na trilha',()=>{const x=nextT();x?x.go():show('home')},'Parar por aqui',()=>show(de))},
    bate=()=>{if(!bt){fim();return}const i=+bt.slice(2);stage={back:de,cb:k=>{soma+=k;n++;fim()}};tapG(stage,PB[i],i>1?60:70,'Revisão: a batida')},
    toca=()=>{const C=[];for(let i=0;i<5;i++)C.push(a,b);stage={ty:'e',back:de,cb:k=>{soma+=k;n++;bate()}};const z=stage;playCh(`Revisão: ${a} e ${b}`,C,'me');stage=z};
  stage={back:de};quiz(stage,revQ(),'Revisão do dia',k=>{soma+=k;n++;ask('Agora na mão',`${a} para ${b}`,pr?'Esta é a troca em que você mais demora. Vá devagar: primeiro limpo, depois rápido.':'Dez trocas, no seu tempo. Primeiro limpo, depois rápido.','Vamos',toca,'Pular esta',bate)})}
// ---- conferir o acorde corda por corda: diz qual corda falhou e por quê
async function corda(c){
  const s=shape(c),ks=[0,1,2,3].filter(i=>s[i]>=0),L=lc,f0=after,k0=li,l0=les,s0=stage,R0={};
  try{await EAR.start();st.ear=1;save()}catch(e){ask('','Sem o microfone','Libere o microfone para este site no navegador. É ele que escuta cada corda.','Entendi',()=>{},'Fechar');return}
  const volta1=()=>{EAR.wait(null);les=l0;stage=s0;lc=L;after=f0;li=k0;show('learn');learnUI();earGo()};
  stage={back:'learn',vt:volta1};show('game');$('gT').textContent='Conferir o '+c;$('gP').innerHTML='';$('gM').innerHTML=dg(c)+'<div class="cds" id="cds"></div>';drawD();$('gB').hidden=true;$('gO').innerHTML='<button id="cdP">Pular esta corda</button>';$('game').scrollTop=0;
  let j=0,act=0,t0=0,low=1,H=[],err=0,pa=0;const my=corda.id=(corda.id||0)+1,nm=i=>`${4-i}ª corda`;
  const ui=(f='',k='')=>{$('cds').innerHTML=[0,1,2,3].map(i=>`<span class="${R0[i]===1?'ok':R0[i]===0?'no':i===ks[j]?'at':''}">${4-i}ª${s[i]<0?' ×':''}</span>`).join('');if(j<ks.length)$('gQ').textContent=`Toque só a ${nm(ks[j])}${ks[j]===0?', a mais grossa':ks[j]===3?', a mais fina':''}`;$('gF').textContent=f;$('gF').className=k};
  const seg=(f,k)=>{pa=1;setTimeout(()=>{if(my!==corda.id||scr!=='game')return;pa=0;act=0;low=1;if(++j<ks.length){ui('Mantenha o acorde montado.');return}fim()},k)};
  const fim=()=>{EAR.wait(null);const ruim=ks.filter(i=>R0[i]!==1);rec('c:'+c,!ruim.length);j=9;ui(ruim.length?`Ajuste ${ruim.length===1?'a '+nm(ruim[0]):'as cordas '+ruim.map(i=>4-i+'ª').join(' e ')} e confira de novo.`:'Todas soaram limpas. Agora bata nelas de uma vez.',ruim.length?'':'ok');$('gQ').textContent=ruim.length?'Quase lá!':'Acorde limpo!';$('gO').innerHTML=ruim.length?'<button id="cdR">Conferir de novo</button>':'';if(ruim.length)$('cdR').onclick=()=>{les=l0;stage=s0;lc=L;after=f0;li=k0;corda(c)};$('gB').hidden=false;$('gB').textContent='Voltar ao acorde';$('gB').onclick=volta1};
  $('cdP').onclick=()=>{if(pa||j>=ks.length)return;R0[ks[j]]=0;seg('',50)};
  const ve=()=>{const i=ks[j],alvo=OPEN[i]+s[i];let md=null;if(H.length>=4){const z=H.slice().sort((a,b)=>a-b);md=z[z.length>>1]}
    const d=md==null?99:((md-alvo+6)%12+12)%12-6;if(md!=null&&Math.abs(d)<.5){R0[i]=1;ui(pick1(['Limpa!','Isso!','Boa!']),'ok');navigator.vibrate?.(30);seg('',750);return}
    err++;const casa=md==null?-1:Math.round(md-OPEN[i]),outra=md==null?-1:ks.findIndex(q=>q!==i&&Math.abs(OPEN[q]+s[q]-md)<.45);
    ui((md==null?(s[i]?'Saiu abafada. Aperte mais perto do ferrinho, com a pontinha do dedo.':'Saiu abafada. Algum dedo está encostando nela. Arqueie mais a mão.')
      :outra>=0&&casa!==0?`Essa foi a ${nm(ks[outra])}. Toque só a ${nm(i)}.`
      :s[i]&&casa===0?`Soou solta. O dedo não está prendendo: aperte firme na ${s[i]}ª casa.`
      :casa>0&&casa<13?(s[i]?`Saiu a ${casa}ª casa. Aqui é a ${s[i]}ª.`:`Esta fica solta, mas saiu a ${casa}ª casa. Tire o dedo dela.`):'Não saiu a nota certa. Confira se o cavaquinho está afinado.')+(err>3?' Pode pular e voltar depois.':''));act=0;low=1;pa=1;setTimeout(()=>{pa=0},500)};
  ui('Monte o acorde e deixe os dedos parados. Vou escutar uma corda de cada vez.');
  EAR.tune((f,e)=>{if(my!==corda.id||scr!=='game'||j>=ks.length)return;const n=performance.now();if(f<0||pa||e==null){act=0;low=1;return}
    if(e>.004&&e>low*1.9&&n-t0>350){t0=n;act=1;H=[];low=e}low=Math.min(Math.max(e,1e-4),low*1.03+1e-5);if(!act)return;if(n-t0<160)return;if(f)H.push(69+12*Math.log2(f/440));if(n-t0>640){act=0;ve()}})}
// ---- troca em 1 minuto: quantas vezes a mão vai e volta entre dois acordes
const parK=(a,b)=>[a,b].sort().join(' ');
function minI(){les=null;ref();const s=sabe(),base=[['G','D7'],['C','G'],['C','D7'],['Am','D7'],['E7','Am'],['G','E7'],['A7','D'],['G7','C'],['Em','A7'],['Bm','Em'],['F#m','Bm']],l=lenta();let P1=base.filter(([a,b])=>s.includes(a)&&s.includes(b));if(!P1.length)P1=[base[0]];if(l)P1=[l,...P1.filter(p=>parK(...p)!==parK(...l))];P1=P1.slice(0,5);
  stage={back:'tools'};show('game');$('gT').textContent='Troca em 1 minuto';$('gP').innerHTML='';$('gQ').textContent='Escolha dois acordes';$('gM').innerHTML='';$('gF').className='';$('gF').textContent='Conte quantas trocas limpas a sua mão faz em 60 segundos. Com 30, você já acompanha quase toda música devagar.';$('gB').hidden=true;
  $('gO').innerHTML=P1.map(([a,b],i)=>{const o=st.om?.[parK(a,b)];return`<button data-g="${i}" class="par"><b>${esc(a)} e ${esc(b)}</b><small>${o?`Recorde: ${o[0]}`:l&&!i?'A sua mais lenta':'Ainda sem recorde'}</small></button>`}).join('');$('gO').querySelectorAll('button').forEach(e=>e.onclick=()=>minG(...P1[+e.dataset.g]))}
async function minG(a,b){await boot();let n=0,t0=0,cu=0,ouve=EAR.on();if(!ouve&&navigator.mediaDevices?.getUserMedia&&st.ear!==0){try{await EAR.start();st.ear=1;ouve=true}catch(e){st.ear=0}save()}
  stage={back:'tools'};show('game');const k=parK(a,b),rc=st.om?.[k]?.[0]||0,A=[a,b];$('gT').textContent='Troca em 1 minuto';$('gQ').textContent=`${a} e ${b}`;$('gM').innerHTML=`<div class="mnT" role="timer">60</div><div class="two mnD">${A.map(c=>`<div>${dg(c)}<b>${esc(c)}</b></div>`).join('')}</div>`;drawD();
  $('gF').className='';$('gF').textContent=ouve?'Eu escuto e conto. Toque o acorde que estiver aceso.':'Toque no botão grande a cada troca limpa.';$('gO').innerHTML='<button id="pad">Começar</button>';$('gB').hidden=true;const pad=$('pad'),T=document.querySelector('.mnT'),D=[...document.querySelectorAll('.mnD>div')];
  const luz=()=>D.forEach((e,i)=>e.classList.toggle('on',i===cu)),soma=()=>{if(!t0||performance.now()<t0)return;n++;cu=1-cu;luz();pad.textContent=n;if(ouve)EAR.wait(pcs(A[cu]),soma)};
  gEnd=()=>{if(ouve)EAR.wait(null)};
  pad.onpointerdown=e=>{e.preventDefault();if(t0){if(!ouve)soma();return}t0=performance.now()+3000;luz();pad.classList.add('go');let ap=0;
    gT=setInterval(()=>{const r=(t0-performance.now())/1000;if(r>0){pad.textContent=Math.ceil(r);return}if(!ap){ap=1;pad.textContent=ouve?'0':'TROQUEI';if(ouve)EAR.wait(pcs(A[0]),soma);click(ac.currentTime+.02)}const q=60+r;T.textContent=Math.max(0,Math.ceil(q));if(q<=0)fim()},100)};
  const fim=()=>{gStop();const nv=n>rc;st.om={...st.om,[k]:[Math.max(rc,n),n,dia0()]};A.forEach(c=>{if(st.mm?.['c:'+c])rec('c:'+c,n>=12)});st.dn={d:today(),n:dayN()+1};streak();gain(n>=30?3:n>=15?2:1,nv&&n>0);const nw=MD.filter(m=>!st.md?.[m[0]]&&m[2]()).map(m=>m[0]);nw.forEach(m=>(st.md??={})[m]=1);save();
    ask(`${a} e ${b}`,nv&&rc?`Novo recorde: ${n} trocas!`:`${n} ${n===1?'troca':'trocas'} em 1 minuto`,(n>=30?'Com essa mão dá para acompanhar música.':n>=15?'Está firmando. A meta boa é 30.':'Normal no começo. Limpo primeiro, rápido depois.')+(nv||!rc?'':` Seu recorde é ${rc}.`)+(nw.length?` Conquista: ${nw.join(', ')}.`:''),'Tentar de novo',()=>minG(a,b),'Parar por aqui',()=>{stage=null;show('tools')},'Outros acordes',minI)}}
// ---- teste de nível: para no primeiro erro
const NIV=()=>[[0,{t:'Que dedo vai na 1ª corda?',h:des('num'),o:opt('O médio, dedo 2',['O indicador, dedo 1','O mindinho, dedo 4'])}],[1,{t:'Na batida, o que a seta ↑ manda fazer?',o:opt('Subir a mão pelas cordas',['Tocar mais forte','Subir uma casa no braço'])}],[2,{t:'Que acorde é este?',h:dg('D7'),o:opt('D7',['G','Am'])}],[4,{t:'Qual é o quadradinho em Sol?',o:opt('G  E7  Am  D7',['G  C  F  G','G  Bm  D  Em'])}],[5,{t:'O que é fazer o molho?',o:opt('Apertar e soltar os dedos para abafar',['Bater cada vez mais rápido','Tocar só a corda fina'])}],[6,{t:'E o quadradinho em Dó?',o:opt('C  A7  Dm  G7',['C  E7  Am  D7','C  G  Am  F'])}],[8,{t:'Qual destas notas está na escala de sol maior?',o:opt('Fá sustenido',['Fá','Si bemol'])}],[10,{t:'Em Dó, qual sequência prepara a volta para casa?',o:opt('Dm  G7  C',['F  Am  C','Em  Dm  C'])}]];
function teste(){les=null;ref();const Q=NIV(),n={back:'home',once:1,er:-1};stage=n;quiz(n,Q.map(x=>x[1]),'Teste de nível',()=>{const u=n.er<0?11:Q[n.er][0],x=rota().find(z=>z.u===u);stage=null;st.skd=u?x.id:null;st.nv=u;save();const[t,s]=PARTES[u];ask('Seu ponto de partida',`Parte ${u+1}: ${t}`,`${s}. As partes de antes ficam abertas, se quiser voltar.`,'Começar por aqui',()=>{show('home');x.go()},'Ver a trilha',()=>show('home'));zeD('festa')})}
// ---- cartão para compartilhar
const LOGO=$('abS')?.src;
const img1=s=>new Promise(y=>{const i=new Image();i.onload=()=>y(i);i.onerror=()=>y(null);i.src=s});
async function cartao(tit,sub){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),g=x.createRadialGradient(W/2,430,60,W/2,520,900);g.addColorStop(0,'#1d3a31');g.addColorStop(1,'#07110f');x.fillStyle=g;x.fillRect(0,0,W,H);x.textAlign='center';
  const fo=(p,z)=>x.font=`${p} ${z}px Figtree,system-ui,sans-serif`,lin=(t,y,z,p,cor,lh)=>{fo(p,z);x.fillStyle=cor;let l='';for(const w of t.split(' ')){if(x.measureText(l+w).width>W-160&&l){x.fillText(l.trim(),W/2,y);y+=lh;l=''}l+=w+' '}x.fillText(l.trim(),W/2,y);return y+lh};
  const[m,lo]=await Promise.all([img1('data:image/svg+xml;utf8,'+encodeURIComponent(mascot('festa').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="460" height="460" '))),LOGO?img1(LOGO):null]);if(m)x.drawImage(m,W/2-230,120,460,460);
  let y=lin(st.name?st.name+' conquistou':'Conquista',690,44,'500','#b3c0bc',56);y=lin(tit,y+36,86,'800','#ffffff',96);lin(sub,y+4,42,'500','#ffb84d',54);
  const q=seq0(),b=[[st.xp||0,'pontos'],[q,q===1?'dia seguido':'dias seguidos'],[sabe().length,'acordes']];b.forEach(([v,t],i)=>{const X=W/2+(i-1)*300;fo('800',66);x.fillStyle='#fff';x.fillText(v,X,1070);fo('500',32);x.fillStyle='#b3c0bc';x.fillText(t,X,1116)});
  fo('800',46);const w=x.measureText('MUSITOCA').width,h=lo?84*lo.height/lo.width:0,X0=W/2-(w+(lo?104:0))/2;if(lo)x.drawImage(lo,X0,1238-h/2,84,h);x.textAlign='left';x.fillStyle='#fff';x.fillText('MUSITOCA',X0+(lo?104:0),1254);
  return new Promise(y=>c.toBlob(y,'image/png'))}
async function compart(tit,sub){const b=await cartao(tit,sub),f=new File([b],'musitoca.png',{type:'image/png'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],text:'Estou aprendendo música no Musitoca.'});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='musitoca.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
// parte da trilha terminada: muda o aviso que já está aberto e oferece o cartão
const partesOk=()=>{const T=rota();return PARTES.map((p,u)=>{const L=T.filter(n=>n.u===u&&!n.bx);return L.length&&L.every(n=>n.d)?u:-1}).filter(u=>u>=0)};
function festaP(){const u=partesOk().find(u=>!st.pt?.[u]);if(u==null)return;st.pt={...st.pt,[u]:1};save();const[t,s]=PARTES[u];$('dS').textContent=t;$('dS').hidden=false;$('dT').textContent=`Parte ${u+1} completa!`;$('dC').hidden=false;$('dC').textContent='Compartilhar';$('dC').onclick=()=>compart(t,`Parte ${u+1} de ${PARTES.length} da trilha`)}
// ---- lembrete diário pela agenda do próprio celular
function lembrete(h){const[H,M]=h.split(':'),d=new Date(),p=n=>String(n).padStart(2,'0'),D=`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`,a=`${D}T${H}${M}00`,f=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+H,+M+10),b=`${f.getFullYear()}${p(f.getMonth()+1)}${p(f.getDate())}T${p(f.getHours())}${p(f.getMinutes())}00`,t='Hora de tocar',u=location.origin+location.pathname;st.lb=h;save();
  if(!ios){window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(t)+`&dates=${a}/${b}&recur=RRULE:FREQ=DAILY&details=`+encodeURIComponent('Dez minutos no Musitoca: '+u),'_blank','noopener');return}
  const s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Musitoca//PT','BEGIN:VEVENT','UID:musitoca-'+Date.now(),'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+a,'DTEND:'+b,'RRULE:FREQ=DAILY','SUMMARY:'+t,'URL:'+u,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+t,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'),l=document.createElement('a');l.href=URL.createObjectURL(new Blob([s],{type:'text/calendar'}));l.download='musitoca.ics';l.click()}
// quantos acordes de uma música a pessoa já sabe
function falta(s){const s1=sabe(),C=[...new Set(parse(s.raw||'').chords.map(easy))];return{n:C.length,f:C.filter(c=>!s1.includes(c))}}
const UC=['#ff8a1f','#3fa796','#5b8def','#d66ba0','#a982e8','#e0b13c'];
// a = aula do curso, e = lição da escola, s = música do app, x = música famosa, extra e de graça
const PARTES=[['Primeiro som','Segurar, afinar e ler o acorde','a10 a28 a0 a22 a1'],['A batida','Antes de trocar de acorde, a mão aprende a andar','a11 a12'],['Primeiras trocas','Quatro acordes que já fazem música','a2 a3 a4 a5'],['A batida do samba','Em pedaços, sem pressa','a13 a14 a15 a6 a8'],['Os acordes da roda','Os que mais aparecem nos pagodes','a16 a17 a9 or2 a18 a19 or7'],['O molho','Aperta e solta, graves e agudas','a23 a24 a25'],['O quadradinho em outros tons','A mesma volta, outras casas','a21 or0 a20'],['Partido alto','Outra batida para a sua roda','a26 a27'],['As notas','O alfabeto da música','e1.* or4'],['Os acordes por dentro','Como nascem e o que dizem','e2.* or3 or6'],['Harmonia do samba','Os caminhos que se repetem','e3.* or8'],['Avançado','As cores e os atalhos','e4.* or9']];
function rota(){const o=[],E=allL();PARTES.forEach(([ut,us,l],u)=>l.split(' ').flatMap(k=>k.endsWith('.*')?E.filter(x=>x.id.startsWith(k.slice(1,-1))).map(x=>'e'+x.id):[k]).forEach(k=>{
  const b={id:k,u,ut,us};if(k[0]==='a'){const i=+k.slice(1),a=AULAS[i];o.push({...b,t:a.t,ic:a.tun?'fork':a.song?'play':a.te!=null?'loop':a.gm||a.des?'bulb':'hand',d:doneL().includes(i),go:()=>lesson(i)})}
  else if(k[0]==='e'){const l=E.find(x=>x.id===k.slice(1));o.push({...b,t:l.id==='3.2'?'Por que o quadradinho funciona':l.t,ic:l.p.tp!=null?'loop':l.p.nt?'next':'bulb',d:!!st.esc?.[l.id],go:()=>runE(l)})}
  else{const s=get(k),pr=st.songs[k]?.pr||{},x=k[0]==='f';o.push({...b,t:(x?'':'Toque: ')+s.name,ic:x?'star':'play',bx:x,d:!!pr.fim||Object.keys(pr).length>=6,go:()=>openSong(k)})}}));return o}
const skI=T=>Math.max(0,T.findIndex(n=>n.id===st.skd));
const curT=T=>{const k=skI(T),a=T.findIndex((n,i)=>!n.d&&!n.bx&&i>=k);return a>=0?a:T.findIndex(n=>!n.d&&!n.bx)};
const nextT=()=>{const T=rota(),c=curT(T);return c<0?null:T[c]};
function tapT(i){const T=rota(),c=curT(T),n=T[i];if(n.d||i<=c||c<0){n.go();return}if(n.bx){ask('Extra, de graça',n.t,'É uma música famosa, e usa acordes que você ainda vai aprender nesta parte. Dá para tentar agora ou voltar depois.','Tentar agora',()=>n.go(),'Depois',()=>{});zeD();return}ask('',n.t,`Para abrir esta, termine antes: ${T[c].t}. Se você já sabe o que vem antes, pode começar daqui.`,'Ir para '+T[c].t,()=>T[c].go(),'Já sei, começar daqui',()=>{st.skd=n.id;save();show('home')},'Fechar',()=>{});zeD()}
// o que o Zé Palheta fala no alto da trilha
function zeF(T,c){const q=seq0(),p=xpD(),g=goal(),h=new Date().getHours(),o=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite',nm=st.name?', '+st.name:'',n=T[c];
  if(!T.some(x=>x.d))return`${o}${nm}! Eu sou o Zé Palheta. Toque no botão laranja e vamos tirar o primeiro som.`;if(!n)return'Você terminou a trilha! Agora é tocar as músicas e manter a mão quente.';if(p>=g)return`Meta cumprida${nm}! Se quiser mais, a próxima é "${n.t}". Se não, até amanhã.`;if(p)return`Boa${nm}! Faltam ${g-p} pontos. Que tal "${n.t}"?`;if(q>1)return`${o}${nm}! Já são ${q} dias seguidos. Hoje é dia de "${n.t}".`;
  return n.id==='a11'?'Agora a mão direita: vou ensinar a batida do começo, uma seta de cada vez.':`${o}${nm}! Hoje vamos de "${n.t}".`}
// ---- primeira vez: instrumento, nível e meta
let obS=0,obL=0;
function obUI(){
  const H=(m,t,d)=>`<div class="obm">${mascot(m)}</div><h1>${t}</h1><p>${d}</p>`,op=(k,b,d,on)=>`<button class="ins${on?' on':''}" data-ob="${k}"><span><b>${b}</b><small>${d}</small></span></button>`,N=4;
  $('obP').innerHTML=[0,1,2,3].map(i=>`<i class="${i<=obS?'on':''}"></i>`).join('');$('obK').hidden=!obS;
  $('obM').innerHTML=obS===0?H('festa','Oi! Eu sou o Zé Palheta','Vou te ensinar música tocando, um pouquinho por dia. Não precisa saber nada.')
   :obS===1?H('feliz','Qual instrumento?','O cavaquinho abre a roda. Os outros estão a caminho.')+insL()
   :obS===2?H('feliz','Você já toca?','Assim a trilha começa no lugar certo.')+op('l0','Nunca toquei','Começa por segurar e afinar',obL===0)+op('l1','Sei alguns acordes','Começa pela batida',obL===1)+op('l5','Já toco','Começa pelo molho e pelo partido alto',obL===5)+op('l9','Não sei dizer','Faça um teste rápido. Ele acha o seu ponto',obL===9)
   :H('festa','Sua meta diária','Pouco todo dia vale mais que muito de vez em quando.')+GOALS.map(([v,n,d])=>op('g'+v,n,`${v} pontos por dia, ${d}`,goal()===v)).join('');
  $('obA').textContent=obS===0?'Começar':obS===3?(obL===9?'Fazer o teste':'Ir para a primeira lição'):'Continuar';$('obE').hidden=obS>0||!CT.has()}
$('obA').onclick=()=>{if(obS<3){obS++;obUI();$('ob').scrollTop=0;return}st.ob=1;st.goal=goal();st.skd=obL&&obL<9?rota().find(n=>n.u===obL).id:null;save();show('home');if(obL===9){teste();return}const T=rota();T[curT(T)].go()};$('obK').onclick=()=>{obS--;obUI()};$('obE').onclick=()=>{ctM='in';show('conta')};
// ---- conta
let ctM='up',ctB='';
function ctUI(msg='',ok=0){
  const M={up:['Crie sua conta','Seu progresso fica salvo e vai com você para qualquer celular.','Criar conta'],in:['Entre na sua conta','Seu progresso volta do ponto em que parou.','Entrar'],lost:['Esqueci a senha','Digite seu e-mail. Mandamos um link para criar outra.','Enviar link'],pass:['Crie uma senha nova','Use pelo menos 8 caracteres.','Salvar senha']}[ctM];
  $('ctT').textContent=M[0];$('ctD').textContent=M[1];$('ctG').textContent=M[2];$('ctG').disabled=false;$('ctEl').hidden=ctM==='pass';$('ctPl').hidden=ctM==='lost';$('ctP').autocomplete=ctM==='in'?'current-password':'new-password';$('ctO').hidden=!CONTA.google||ctM==='lost'||ctM==='pass';
  $('ctX').hidden=ctM!=='in';$('ctS').textContent=ctM==='up'?'Já tenho conta':'Criar conta nova';$('ctS').hidden=ctM==='pass';$('ctA').hidden=ctM!=='up';const e=$('ctE0');e.textContent=msg;e.className=ok?'ok':''}
async function ctGo(){
  const e=$('ctE').value.trim(),p=$('ctP').value;if(ctM!=='pass'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return ctUI('Confira o e-mail digitado.');if(ctM!=='lost'&&ctM!=='in'&&(p.length<8||!/\d/.test(p)||!/[a-zA-Z]/.test(p)))return ctUI('A senha precisa de pelo menos 8 caracteres, com letras e números.');if(ctM==='in'&&!p)return ctUI('Digite sua senha.');
  $('ctG').disabled=true;$('ctG').textContent='Um instante...';
  try{if(ctM==='lost'){await CT.lost(e);ctM='in';ctUI('Se este e-mail tiver conta, o link chega em instantes.',1);return}
    if(ctM==='pass'){await CT.pass(p);$('ctP').value='';await entrou();return}
    if(ctM==='up'&&await CT.up(e,p)==='mail'){$('ctP').value='';ctM='in';ctUI('Enviamos um link para o seu e-mail. Toque nele para confirmar e depois entre aqui.',1);return}
    if(ctM==='in')await CT.inn(e,p);$('ctP').value='';await entrou()}catch(x){ctUI(x.msg||'Não deu certo. Tente de novo.')}}
async function entrou(){show('perfil');await sync();const h=rota().some(n=>n.d);if(h||st.ob){st.ob=1;save()}show(st.ob?'perfil':'ob')}
$('ctF').onsubmit=e=>{e.preventDefault();ctGo()};$('ctS').onclick=()=>{ctM=ctM==='up'?'in':'up';ctUI()};$('ctX').onclick=()=>{ctM='lost';ctUI()};$('ctO').onclick=()=>CT.google();
// ---- "Quero este": cada aparelho conta um voto por instrumento. Sem internet, o voto fica na fila
const insL=()=>Object.entries(INST).map(([k,v])=>{const o=k===K,w=st.want?.[k];return`<button class="ins${o?' on':w?' qz':''}" data-w="${k}" ${o?'':`aria-pressed="${!!w}"`}>${inst(k)}<span><b>${v.n}</b><small>${o?'Aberto':w?'Voto anotado':'Em breve'}</small></span>${o?ic('ok'):`<em class="qr">${w?ic('ok')+'Quero':'Quero este'}</em>`}</button>`}).join('');
let vB=0;
async function votos(){if(vB||!CT.has()||!Object.keys(st.vq||{}).length)return;vB=1;try{st.vid??=crypto.randomUUID();save();for(const k of Object.keys(st.vq)){const q=st.vq[k];await CT.votar(st.vid,k,!!q);if(st.vq[k]===q)delete st.vq[k];save()}}catch(e){}finally{vB=0}}
function votar(k){st.vq={...st.vq,[k]:st.want[k]?1:0};save();votos()}
if(!st.vl){st.vl=1;for(const k in st.want||{})if(st.want[k])(st.vq??={})[k]=1;save()}
setTimeout(votos,4000);addEventListener('online',votos);
// o que vai para a conta: só progresso e escolhas. Cifra colada, gravação e MP3 ficam no aparelho
const snap=()=>({v:1,xp:st.xp||0,xd:st.xd||{},days:st.days||null,frz:st.frz||0,goal:st.goal,name:st.name,ob:st.ob,skd:st.skd||null,inst:K,want:st.want||{},bt:st.bt||{},md:st.md||{},p0:st.p0||{},esc:st.esc||{},mm:st.mm||{},tr:st.tr||{},om:st.om||{},pt:st.pt||{},rvn:st.rvn||0,rd:st.rd||'',les:doneL(),songs:Object.fromEntries(Object.entries(st.songs).filter(([k,v])=>/^(fam|or|au)\d/.test(k)&&Object.keys(v.pr||{}).length).map(([k,v])=>[k,{pr:v.pr}]))});
let syB=null;
function sync(){return syB??=(async()=>{try{clearTimeout(syncT);const d=juntar(snap(),await CT.pull());for(const k of['xp','xd','days','frz','goal','name','ob','skd','want','bt','md','p0','esc','mm','tr','om','pt','rvn','rd'])if(d[k]!=null)st[k]=d[k];st.stat.les=d.les;for(const id in d.songs)st.songs[id]={...st.songs[id],pr:d.songs[id].pr};await CT.push(snap());st.sy=Date.now()}catch(e){st.syE=e.msg||String(e)}finally{syB=null;try{localStorage.cavaco1=JSON.stringify(st)}catch(e){}if(scr==='perfil')R.perfil()}})()}
// ---- telas
const sb1=s=>{if(!s.raw||!sabe().length)return'';const{n,f}=falta(s);return n?`<small class="${f.length?'':'tk'}">${!f.length?`Você já sabe os ${n} acordes`:f.length<3?'Falta aprender: '+esc(f.join(' e ')):`Você sabe ${n-f.length} de ${n} acordes`}</small>`:''};
const row=s=>{const n=Object.values(s.pr||{}).reduce((a,b)=>a+b,0);return`<button class="it" data-o="${esc(s.id)}">${cover(s.id)}<span>${esc(s.name)}<small>${esc(s.artist||'')}</small>${sb1(s)}</span><em>${n?n+' ★':s.raw?'Começar':'Colar cifra'}</em></button>`};
const stx=k=>'★★★'.slice(0,k)+'☆☆☆'.slice(k);
const R={
  home(){
    les=null;const T=rota(),cu=curT(T),p=xpD(),g=goal(),q=seq0();$('ze').innerHTML=mascot(p>=g?'festa':'feliz')+`<p>${esc(zeF(T,cu))}</p>`;
    $('hI').innerHTML=inst(K)+ic('down');$('hS').innerHTML=fire(p>0)+q;$('hS').setAttribute('aria-label',q+' dias seguidos');$('hP').innerHTML=ic('star')+(st.xp||0);$('hP').setAttribute('aria-label',(st.xp||0)+' pontos');
    $('mt').innerHTML=`<span>${p>=g?'Meta de hoje cumprida':'Meta de hoje'}<small>${p>=g?(q>1?q+' dias seguidos. Volte amanhã para não perder.':'Volte amanhã para começar uma sequência.'):q&&!p?`Faça uma lição para manter ${q===1?'1 dia':q+' dias'}.`:`Faltam ${g-p} pontos`}</small></span><b>${Math.min(p,g)}/${g}</b><div class="pr"><div style="width:${Math.min(100,p/g*100)}%"></div></div>`;
    $('ms').innerHTML=`<summary>Missões do dia<b>${missions().filter(m=>m.v>=m.g).length}/3</b></summary>`+missions().map(m=>`<div class="mi${m.v>=m.g?' ok':''}"><span>${m.t}</span><b>${m.v>=m.g?ic('ok'):m.v+'/'+m.g}</b></div>`).join('');
    if(podeRev()&&st.rd!==today()&&venc().length){const v=venc(),c=v.filter(k=>k[0]==='c').map(k=>k.slice(2)).slice(0,3),l=lenta();$('day').hidden=false;$('day').className='rvc';$('day').innerHTML=`<span><b>Revisão do dia</b><small>${l?`A troca ${esc(l[0])} para ${esc(l[1])}`:c.length?'Antes de esquecer: '+esc(c.join(', ')):'O que está quase sumindo da memória'}. 3 minutos.</small></span><em>Revisar</em>`;$('day').onclick=()=>revisao()}else{$('day').className='it';const rvw=dayRev();$('day').hidden=!rvw;if(rvw){$('day').innerHTML=`<span>Revisão do dia<small>${esc(cap(rvw.t))}</small></span><em>Fazer</em>`;$('day').onclick=()=>{load(rvw.id);const n=ND.find(x=>x.id===rvw.n);st.rd=today();save();sBack='home';if(n)runN(n)}}}
    let h='',u=-1,z=0;const X=[0,46,70,46,0,-46,-70,-46];T.forEach((n,i)=>{if(n.u!==u){u=n.u;z=0;const L=T.filter(x=>x.u===u);h+=`<div class="un" style="--u:${UC[u%UC.length]}"><span><small>Parte ${u+1}</small><h2>${esc(n.ut)}</h2>${esc(n.us)}</span><b>${L.filter(x=>x.d&&!x.bx).length}/${L.filter(x=>!x.bx).length}</b></div>`}
      const c=i===cu,lk=i>cu&&cu>=0&&!n.d&&!n.bx;h+=`<button class="tn${n.bx?' bx':''}${n.d?' ok':''}${c?' cu':''}${lk?' lk0':''}" data-tn="${i}" style="--x:${X[z++%8]}px;--u:${UC[u%UC.length]}" aria-label="${esc(n.t)}${n.d?', feita':lk?', trancada':''}">${c?'<i class="bl">'+(T.some(x=>x.d)?'Continuar':'Começar')+'</i>':''}<span class="tb">${ic(n.d?'ok':lk?'lock':n.ic)}</span><span>${esc(n.t)}${n.bx?'<small>Extra, grátis</small>':''}</span></button>`});
    $('tr0').innerHTML=h+`<div class="fim">${mascot('feliz')}<p>Mais partes vêm nas próximas atualizações.</p></div>`;
    const e=$('tr0').querySelector('.cu');if(e&&cu>2&&$('day').className!=='rvc')setTimeout(()=>{if(scr==='home')$('home').scrollTop=e.offsetTop-$('home').clientHeight*.45},30)},
  songs(){mmFill();const m=Object.keys(st.songs).filter(x=>st.songs[x].raw&&!BASE.some(b=>b.id===x)&&!FAM(x)).map(get),f=FAMOSAS.map(x=>get(x.id)),mi=[...m,...f.filter(x=>x.raw)],o=ORIG.map(x=>get(x.id)).map((s,i)=>({s,i,k:falta(s).f.length})).sort((a,b)=>a.k-b.k||a.i-b.i).map(x=>x.s);
    $('mih').hidden=!mi.length;$('min').innerHTML=mi.map(row).join('');$('rdy').innerHTML=o.map(row).join('');const r=f.filter(x=>!x.raw);$('famH').hidden=!r.length;$('fam').innerHTML=r.map(row).join('')},
  perfil(){
    const t=total0(),q=seq0(),les0=doneL().length+Object.keys(st.esc||{}).length,mu=Object.values(st.songs).filter(s=>s.pr?.fim).length,W=[6,5,4,3,2,1,0],mx=Math.max(goal(),...W.map(xpD));
    $('pfN').textContent=st.name||(CT.on()?CT.mail().split('@')[0]:'Seu perfil');$('pfR').textContent=rank(t)+(CT.on()?' · '+CT.mail():'');$('pfM').innerHTML=mascot('feliz');
    $('pfC').innerHTML=CT.on()?`<p><b>Progresso salvo na sua conta</b><small id="syS">${st.sy?'Última vez: '+new Date(st.sy).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Salvando...'}</small></p>`:CT.has()?'<p><b>Não perca seu progresso</b><small>Com a conta, ele vai com você para qualquer celular.</small></p><button class="cta" data-go="conta">Criar conta ou entrar</button>':'<p><b>Progresso salvo neste aparelho</b><small>A conta para usar em vários celulares chega em breve.</small></p>';
    $('pfS').innerHTML=[[q,q===1?'dia seguido':'dias seguidos'],[st.xp||0,'pontos'],[les0,les0===1?'lição feita':'lições feitas'],[mu,mu===1?'música inteira':'músicas inteiras']].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('');
    $('pfF').textContent=st.frz?`Você tem ${st.frz===1?'1 proteção':st.frz+' proteções'}: se faltar um dia, a sequência continua.`:'A cada 7 dias seguidos você ganha uma proteção para um dia de falta.';
    $('pfW').innerHTML=W.map(k=>{const v=xpD(k),d=new Date(Date.now()-k*864e5);return`<div class="${v>=goal()?'ok':''}"><small>${v||''}</small><i style="height:${Math.max(4,v/mx*84)}px"></i><small>${'DSTQQSS'[d.getDay()]}</small></div>`}).join('');
    $('pfG').innerHTML=GOALS.map(([v,n])=>`<button data-gl="${v}" class="${v===goal()?'on':''}" aria-pressed="${v===goal()}">${n}<small>${v} pontos</small></button>`).join('');
    $('pfB').innerHTML=Object.keys(st.md||{}).slice(-3).map(m=>`<div class="md on"><svg viewBox="0 0 100 100" aria-hidden="true">${medal('#ffb84d','#b8641a')}</svg><b>${esc(m)}</b></div>`).join('')||'<p style="color:var(--mut);grid-column:1/-1">A primeira vem na sua primeira lição.</p>';$('pfO').hidden=!CT.on();mmFill();const cs=Object.keys(st.mm).filter(k=>k[0]==='c');$('pfA').innerHTML=cs.length?cs.map(k=>{const h=st.mm[k][0],p=lemb(k),n=p<.55||h<1?['Revisar','r']:h>=12?['Firme','f']:['Firmando',''];return`<button data-h="${esc(k.slice(2))}" class="${n[1]}"><b>${esc(k.slice(2))}</b><small>${n[0]}</small></button>`}).join(''):'<p style="color:var(--mut);grid-column:1/-1">Os acordes que você aprender aparecem aqui, com o que já firmou e o que pede revisão.</p>';$('lbT').value=st.lb||'19:00'},
  conta(){ctUI()},
  inst(){$('inL').innerHTML=insL()},
  course(){$('cL').innerHTML=rota().filter(n=>n.id[0]==='a').map((n,i)=>`<button class="it" data-l="${n.id.slice(1)}"><span>${i+1}. ${esc(n.t)}</span><em>${n.d?'Feita':''}</em></button>`).join('')},
  song(){load(S.id);stage=null;const x=nextN(),mx=ND.filter(n=>!n.w).length*3,s0=stars();$('sT').textContent=S.name;$('sA').textContent=S.artist||'';$('pb').style.width=s0/mx*100+'%';$('pt').textContent=`${s0} de ${mx} ★`;
    const T={r:'↓↑',m:'♪',d:'?',k5:'↓'},I={a:'hand',q:'bulb',p:'loop',f:'lib',t:'next',o:'fork',v:'play',j:'plus',F:'cup',G:'cup',k1:'user',k2:'fork',k3:'hand',k4:'lib'};
    const node=n=>{const k=got(n);return`<button class="no${k?' ok':n===x?' nx':''}" data-n="${esc(n.id)}"><span class="bo">${T[n.ty]?`<b>${T[n.ty]}</b>`:ic(I[n.ty])}</span><span>${esc(n.lb)}</span><small aria-label="${k} de 3 estrelas">${stx(k)}</small></button>`};
    const fz=(t,n,i,L)=>{const d=L.filter(got).length,op=x?L.includes(x):i===FZ.length;return`<details class="fz" ${op?'open':''}><summary><span><small>${t}</small><h2>${esc(n)}</h2></span><b class="${d===L.length?'dn':''}">${d}/${L.length}</b></summary><div class="nd">${L.map(node).join('')}</div></details>`};
    $('ways').innerHTML=(doneL().length>2||st.skd?'':fz('Antes de tudo','Aquecimento',-1,ND.filter(n=>n.w)))+FZ.map((f,i)=>fz('Fase '+(i+1),f.n,i,ND.filter(n=>n.f===f))).join('')+fz('Desafio final','A música inteira',FZ.length,ND.filter(n=>!n.f&&!n.w));selfFix(S.id);
    $('ct').textContent=x?(s0?'Continuar: ':'Começar: ')+ttl(x):'Tocar a música';$('ct').onclick=()=>runN(x||ND[ND.length-1]);$('og').hidden=BASE.some(b=>b.id===S.id)},
  escola(){const L=allL().filter(l=>l.m),d=L.filter(l=>st.esc?.[l.id]).length,cn=doneL().length,nx=L.find(l=>!st.esc?.[l.id]);$('eT').textContent=`${d+cn} de ${L.length+AULAS.length} lições`;$('eP').style.width=(d+cn)/(L.length+AULAS.length)*100+'%';const x=nextT(),first=false;
    $('eC').textContent=x?'Continuar: '+x.t:'Ver a trilha';$('eC').onclick=()=>x?x.go():show('home');
    $('eL').innerHTML=`<button class="it" data-go="course"><b class="mn">1</b><span>Primeiros acordes<small>Afinar, bater e trocar</small></span><em>${cn}/${AULAS.length}</em></button>`+ESCOLA.map((m,i)=>{if(!i)return'';const a=L.filter(l=>l.m===i),k=a.filter(l=>st.esc?.[l.id]).length;return`<details class="fz" ${nx?.m===i&&!first?'open':''}><summary><span><small>Módulo ${i+1} · ${esc(m.s)}</small><h2>${esc(m.t)}</h2></span><b class="${k===a.length?'dn':''}">${k}/${a.length}</b></summary>${a.map(l=>`<button class="it" data-e="${l.id}"><span>${esc(l.t)}</span><em>${st.esc?.[l.id]?stx(st.esc[l.id]):l===nx?'Próxima':''}</em></button>`).join('')}</details>`}).join('')},
  roda(){const V=VOLTAS[rV],ks=SH.map(k=>k);$('rK').innerHTML=ks.map((k,i)=>`<button data-k0="${i}" class="${i===rK?'on':''}">${k}${rV==='m'?'m':''}</button>`).join('');$('rM').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v0===rV));
    const C=volta(rV,rK);$('rC').innerHTML=C.map((c,i)=>`<button data-h="${esc(c)}">${dg(c)}<b>${esc(c)}</b><small>${V.d[i]}</small></button>`).join('');document.querySelectorAll('#rC [data-dg]').forEach(e=>diagram(e,e.dataset.dg,K,shape(e.dataset.dg)));
    const S1=rodaSongs(),me=S1.filter(x=>x.k===rK),ot=S1.filter(x=>x.k!==rK),nm=SH[rK]+(rV==='m'?' menor':'');
    $('rS').innerHTML=(me.length?`<h3>Para emendar em ${nm}</h3><p style="color:var(--mut)">Usam esta volta no mesmo tom. Na roda, dá para passar de uma para outra sem parar.</p>`+me.map(x=>row(x.s)).join(''):`<h3>Em ${nm}</h3><p style="color:var(--mut)">Nenhuma música do app usa esta volta neste tom ainda.</p>`)+(ot.length?'<h3>A mesma volta em outro tom</h3>'+ot.map(x=>`<button class="it" data-k0="${x.k}"><span>${esc(x.s.name)}<small>${esc(x.s.artist||'')}</small></span><em>em ${SH[x.k]}${rV==='m'?'m':''}</em></button>`).join(''):'')},
  metro(){mUI()},
  som(){somUI()},
  raiox(){rxUI()},
  badges(){const t=total0(),nx=RK.find(x=>x[0]>t);$('bT').textContent=rank(t);$('bD').textContent=nx?`Faltam ${nx[0]-t} estrelas para o nível ${nx[1]}.`:'Você chegou ao topo.';$('bL').innerHTML=MD.map(m=>{const o=st.md?.[m[0]];return`<div class="md${o?' on':''}"><svg viewBox="0 0 100 100" aria-hidden="true">${medal(o?'#ffb84d':'#2a3a35',o?'#b8641a':'#1b2925')}</svg><b>${m[0]}</b><small>${m[1]}</small></div>`}).join('')},
  tuner(){tunUI();$('tB').innerHTML=[[74,'Ré (fina)'],[71,'Si'],[67,'Sol'],[62,'Ré (grossa)']].map(([m,t],i)=>`<button data-m="${m}" style="display:flex;justify-content:space-between;align-items:center;min-height:62px;margin-bottom:8px"><span>${i+1}ª corda</span><b style="font-size:22px;color:var(--gold)">${t}</b></button>`).join('')}
};
let scr='';
const cap=t=>t[0].toUpperCase()+t.slice(1);
// revisão do dia: um desafio já feito, de preferência com menos estrelas
function dayRev(){if(st.rd===today()||dayN()<0)return null;let b=null;for(const id in st.songs){const s=st.songs[id];if(!s.raw&&!BASE.some(x=>x.id===id)||Object.keys(s.pr||{}).length<5)continue;load(id);for(const n of ND)if(n.f&&got(n)&&!/^[av]$/.test(n.ty)){const v=got(n)+((n.id.length*7+new Date().getDate())%5)*.1;if(!b||v<b.v)b={v,id,n:n.id,t:ttl(n)+' · '+S.name}}}return b}
function pick(){$('mY').hidden=!SITE;$('mN').hidden=SITE;$('yl').value=S.yt?'https://youtu.be/'+S.yt:'';$('ye').textContent='';$('dY').showModal()}
function show(id){if(id!=='play'){halt();if(mode==='vid')mode='me'}if(!['play','learn','tuner','game'].includes(id)||id==='tuner'&&scr!=='tuner')EAR.stop();if(id!=='metro')mStop();if(id!=='som')somStop();document.body.classList.toggle('nv',NAV.includes(id));$('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.go===id));if(id!=='game')gStop();where=false;$('play').classList.remove('wh');scr=id;document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);R[id]?.();if((id==='home'||id==='song'||id==='songs')&&!$('upd').hidden)place();if(id!=='play')$(id).scrollTop=0}
function back(){if(scr==='metro'||scr==='som'||scr==='tuner'&&!stage&&les==null){show('tools');return}if(scr==='course'||scr==='escola'){show(scr==='course'?'escola':'home');return}if(scr==='roda'){show('tools');return}if(scr==='raiox'||scr==='sobre'||scr==='conta'||scr==='badges'){if(!st.ob){show('ob');obUI();return}show('perfil');return}if(scr==='inst'){show('home');return}if(stage?.vt){stage.vt();return}if(stage?.back){const b=stage.back;stage=null;show(b);return}if(scr==='tuner'&&stage){show('song');return}if(scr==='play'||scr==='learn'||scr==='game'){if(les!=null){les=null;show('home')}else show('song')}else{les=null;try{localStorage.removeItem('cavaco1p')}catch(e){}show(sBack)}}
let sBack='home';
function openSong(id){les=null;if(['home','songs','roda','perfil'].includes(scr))sBack=scr;const s=get(id);if(!s.raw){paste(id);return}load(id);show('song')}
// ---- colar cifra
let pid=null;
// tempo pronto: se a cifra colada for a mesma que foi conferida, a pessoa não precisa gravar nada
const mapH=P=>{let h=2166136261;for(const c of P.chords.join(' ')+'|'+P.out.map((l,n)=>l.k==='ln'?n+l.seg.map(g=>g.t||'').join('').replace(/\s+/g,' ').trim():'').join('|')){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
function useMap(id){const m=PRONTAS[id],s=st.songs[id];if(!m||!s?.raw||(s.yt||FAM(id)?.yt)!==m.yt||mapH(parse(s.raw))!==m.h)return false;put(id,{cal:m.cal,bpm:m.bpm,bd:m.bd,bs:1,off:0,et:null,rv:0,alg:VER,tv:VER});return true}

const keep=()=>{try{localStorage.cavaco1p=JSON.stringify({id:pid,r:$('raw').value,n:$('fn').value,t:Date.now()})}catch(e){}};
function check(){const p=parse($('raw').value),u=new Set(p.chords.map(easy)),v=$('raw').value.trim();$('found').textContent=!v?'':u.size?`Achei ${u.size} acordes. Pode continuar.`:'Não achei acordes. Copie a cifra inteira, com os acordes em cima da letra.';$('save').disabled=!u.size;keep()}
function link(){$('cc').href=FAM(pid)?.url||'https://www.cifraclub.com.br/?q='+encodeURIComponent($('fn').value)}
function paste(id,r='',n=''){pid=id;const s=id&&get(id);$('pT').textContent=s?s.name:'Colar outra música';$('pA').textContent=s?.artist||'';$('pNm').hidden=!!s;$('pV').hidden=!!FAM(id)||!SITE;$('pl').value=s?.yt?'https://youtu.be/'+s.yt:'';$('ple').textContent='';$('fn').value=n;$('raw').value=r;link();$('cc').textContent=FAM(id)?'Abrir a cifra':'Procurar a cifra';show('paste');check()}
$('raw').oninput=check;$('fn').oninput=()=>{link();keep()};
$('pk').innerHTML=['C','D','E','F','G','A','B','Cm','Dm','Em','Fm','Gm','Am','Bm','C7','D7','E7','F7','G7','A7','B7'].map(c=>`<button data-p="${c}">${c}</button>`).join('')+'<button data-p="" aria-label="Apagar o último" style="grid-column:span 4">Apagar o último</button>';
$('pk').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const v=$('raw').value.trimEnd();$('raw').value=b.dataset.p?(v?v+'  ':'')+b.dataset.p:v.replace(/\s*\S+$/,'');check()};
const YID=t=>t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
$('save').onclick=()=>{const id=pid||'u'+Date.now(),o=st.songs[id]||{},raw=$('raw').value,l=$('pl').value.trim(),y=!FAM(id)&&l?YID(l):null;if(!FAM(id)&&l&&!y){$('ple').textContent='Esse link não parece ser de um vídeo do YouTube.';$('pl').focus();return}
  st.songs[id]={...o,raw,pr:{},cal:null,et:null,bd:null,bs:1,tv:null,an:[],rv:1,bpm:FAM(id)?.bpm,...(y?{yt:y,off:0}:{}),...(FAM(id)?{}:{name:$('fn').value.trim()||o.name||'Minha música'})};save();try{localStorage.removeItem('cavaco1p')}catch(e){}useMap(id);openSong(id)};
// ---- botões
$('rv').onclick=()=>{if(M&&!first)fixNow()};$('wr').onclick=()=>{if(M&&!first)lost()};$('pe').onclick=()=>{if(!$('play').classList.contains('peek'))peeks++;$('play').classList.add('peek')};
$('og').onclick=()=>{$('ez').textContent=isEasy()?'Usar os acordes completos da cifra':'Usar acordes mais fáceis';$('rc').hidden=!S.cal;$('ls').hidden=!SITE;$('wd').hidden=!SITE;$('wd').textContent=st.wd===1?'Ouvido de letra: ligado':'Ligar o ouvido de letra (131 MB)';$('ls').textContent=st.lst===0?'Ouvir e se corrigir enquanto toca: desligado':'Ouvir e se corrigir enquanto toca: ligado';$('cv').hidden=!SITE&&!S.au;$('sc').hidden=!(S.au&&S.yt&&SITE);$('sc').textContent=S.src==='au'?'Tocar pelo vídeo do YouTube':'Tocar pelo arquivo, sem vídeo';$('rp').hidden=!(st.log||[]).some(x=>x.id===S.id);$('dO').showModal()};
$('dO').onclick=e=>{if(e.target.closest('button')||e.target===$('dO'))$('dO').close()};
$('rp').onclick=report;$('rxS').onclick=report;$('rxL').onclick=e=>{const b=e.target.closest('[data-xs]'),o=e.target.closest('[data-xo]'),r=e.target.closest('[data-xr]');if(r){load(r.dataset.xr);stage=null;S.wm=1;openPlay('vid');return}if(o)openSong(o.dataset.xo);if(b){load(b.dataset.xs);stage=null;goAt=+b.dataset.t;openPlay('vid')}};$('cv').onclick=pick;$('re').onclick=()=>paste(S.id,S.raw);$('sc').onclick=()=>{put(S.id,{src:S.src==='au'?'yt':'au'});show('song')};
$('fx').onclick=async()=>{const id=S.id;put(id,{rv:1});if((await idb('readonly',o=>o.get(EK(id))))?.length||S.au)selfFix(id,1);else prep(()=>runN(ND[ND.length-1],1))};$('wd').onclick=()=>{st.wd=st.wd===1?0:1;save();if(st.wd===1){const id=S.id,T='Ouvido de letra';upd({t:T,d:'Começando a baixar...',p:0});words(null,(k,p)=>upd({t:T,d:wSay(k,p),p:p||0}),1).then(()=>{upd({ok:1,t:'Ouvido de letra pronto',d:'Agora eu entendo as palavras cantadas.'});for(const k in st.songs)if(st.songs[k].au)st.songs[k].alg='';save();if(st.songs[id]?.au)selfFix(id,1)}).catch(e=>{st.wd=0;st.we=String(e).slice(0,140);save();upd({ok:1,t:'Não consegui ligar o ouvido de letra',d:'Confira a internet e o espaço no aparelho e tente de novo. ('+st.we+')'})})}};$('ls').onclick=()=>{st.lst=st.lst===0?1:0;save()};
$('rc').onclick=()=>{idb('readwrite',o=>o.delete(EK(S.id)));put(S.id,{cal:null,et:null,bd:null,an:[],off:0,tv:VER});S=get(S.id);show('song');prep(()=>runN(ND[ND.length-1],1))};
$('ez').onclick=()=>{put(S.id,{easy:!isEasy()});show('song')};
$('yx').onclick=()=>$('dY').close();
$('mf').onchange=()=>{const f=$('mf').files[0];$('mf').value='';if(!f)return;$('dY').close();listen(f)};
$('ys').onclick=()=>{const y=YID($('yl').value);if(!y){$('ye').textContent='Esse link não parece ser de um vídeo do YouTube.';return}
  const keep1=S.yt===y||S.cal?.how==='mudo';put(S.id,{yt:y,src:'yt',okv:null,...(S.yt===y?{}:{off:0}),...(keep1?{}:{cal:null,et:null,bd:null,an:[]})});if(!keep1)idb('readwrite',o=>o.delete(EK(S.id)));noYT.delete(y);S=get(S.id);$('dY').close();const n=stage;show('song');if(n&&(n.ty==='v'||n.ty==='F'))runN(n)};
$('other').onclick=()=>paste(null);
$('go').onclick=()=>{
  if(mode==='vid'){if(!M)return;if(vPlay())M.pause();else if(S.wm&&!mic&&useYT){S.wm=0;micStart()}else{if(done){done=false;go2(lim()[0])}go1()}return}
  if(mode==='me')step();else if(on){halt();goUI()}else startA()};
$('bk').onclick=()=>{tP=0;setCur(Math.max(0,cur-1));goUI();EAR.quiet(1500);hearC(names[cur]);earSet()};
$('le').onclick=()=>{st.ll=Math.min(1.5,(st.ll||0)+.25);save();lnow=-2;tip('Letra um pouco mais cedo')};$('la').onclick=()=>{st.ll=Math.max(-.6,(st.ll||0)-.25);save();lnow=-2;tip('Letra um pouco mais tarde')};
$('aj').onclick=()=>{adj=!adj;goUI()};
$('jw').onclick=()=>{if(isW(cur)&&start[cur+1]!=null)go2(start[cur+1]-3)};
$('b5').onclick=()=>go2(now()-5);$('f5').onclick=()=>go2(now()+5);
$('tr').oninput=()=>{drag=true;go2(+$('tr').value)};$('tr').onchange=()=>{drag=false};
$('sp').onclick=()=>{const L=mode==='vid'?[.75,1]:[.6,.8,1],p=now();speed=L[(L.indexOf(speed)+1)%L.length];if(mode==='vid')M?.rate(speed);else if(on){pos=p;seek()}goUI()};
$('lp').onclick=()=>{const s=segAt(now())||segs[0];rep=rep||!s?null:[Math.max(lim()[0],s.a),Math.min(lim()[1],s.b)-.05];$('ta').textContent='';draw();goUI();tip(rep?'Vou repetir este trecho':'Repetição desligada')};
$('nb').onclick=()=>{if(!on&&mode!=='vid'){EAR.quiet(1500);hearC(names[Math.max(0,cur)])}};
$('sheet').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(mode==='me'){setCur(i);goUI();EAR.quiet(1500);hearC(names[i]);earSet();return}if(where){here(i);return}if(mic&&!mic.bg)return;const t=now(),k=start.map((x,q)=>[x,q]).filter(([,q])=>(seq?seq[q]:q)===i).sort((a,b)=>Math.abs(a[0]-t)-Math.abs(b[0]-t))[0];if(k)go2(k[0])};
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;
  if(t('[data-back]'))back();else if(b=t('[data-go]'))show(b.dataset.go);else if(b=t('[data-l]'))lesson(+b.dataset.l);else if(b=t('[data-o]'))openSong(b.dataset.o);
  else if(b=t('[data-e]'))runE(allL().find(l=>l.id===b.dataset.e));else if(b=t('[data-k0]')){rK=+b.dataset.k0;const y=$('roda').scrollTop;show('roda');$('roda').scrollTop=b.closest('#rK')?y:0}else if(b=t('[data-v0]')){rV=b.dataset.v0;show('roda')}else if(b=t('[data-c]')){mN=+b.dataset.c;mI=0;mUI()}else if(b=t('[data-h]'))hearC(b.dataset.h);else if(b=t('[data-m]')){EAR.quiet(2700);if(scr==='tuner'&&EAR.on()){$('tN').textContent='Ouça o exemplo';$('tH').textContent='';$('tC').textContent='Agora não estou medindo. Depois toque a sua corda.'}boot().then(()=>note(+b.dataset.m,ac.currentTime+.03,.8,0,12000))}
  else if(b=t('[data-pbt]'))playB(+b.dataset.pbt);
  else if(b=t('[data-tn]'))tapT(+b.dataset.tn);
  else if(b=t('[data-gl]')){st.goal=+b.dataset.gl;save();R.perfil()}
  else if(b=t('[data-w]')){const k=b.dataset.w;if(k===K){if(scr==='inst')show('home')}else{st.want={...st.want};if(st.want[k])delete st.want[k];else st.want[k]=1;votar(k);const y=scrollY;scr==='inst'?R.inst():obUI();scrollTo(0,y);document.querySelector(`[data-w="${k}"]`)?.focus({preventScroll:true})}}
  else if(b=t('[data-ob]')){const v=b.dataset.ob;if(v[0]==='l')obL=+v[1];else st.goal=+v.slice(1);obUI()}
  else if(b=t('[data-n]')){const n=ND.find(x=>x.id===b.dataset.n),x=nextN();if(!n)return;if(got(n)||n===x||!x||n.w)runN(n);else ask('','Pular para este desafio?','Os anteriores preparam a mão para ele. O recomendado agora é: '+ttl(x)+'.','Seguir a trilha',()=>runN(x),'Pular mesmo assim',()=>runN(n))}});
document.querySelectorAll('[data-back]').forEach(b=>b.innerHTML=ic('back'));$('og').innerHTML=ic('gear');$('obK').innerHTML=ic('back');
$('nav').innerHTML=[['home','home','Trilha'],['songs','play','Músicas'],['tools','fork','Treino'],['perfil','user','Perfil']].map(([g,i,t])=>`<button data-go="${g}">${ic(i)}${t}</button>`).join('');
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on){halt();goUI()}EAR.stop()}else if(scr==='learn'||scr==='play'&&mode==='me')earGo()});
const ro=new ResizeObserver(()=>{if(scr==='play'&&names[cur])neck($('neck'),names[cur],K,shape(names[cur]))});ro.observe($('neck'));
if(SITE&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let inst0=null;const alone=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iphone|ipad/i.test(navigator.userAgent);
if(SITE&&!alone&&ios)$('ins').hidden=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst0=e;$('ins').hidden=false});addEventListener('appinstalled',()=>$('ins').hidden=true);
$('ins').onclick=()=>{if(inst0){inst0.prompt();inst0=null;$('ins').hidden=true}else ask('','Instalar no iPhone','No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.','Entendi',()=>{},'Fechar')};
let d=null;try{d=JSON.parse(localStorage.cavaco1p||'null')}catch(e){}
if(d&&Date.now()-d.t<36e5&&(!d.id||get(d.id)))paste(d.id,d.r,d.n);else first0();
mmFill();if(!st.pt)st.pt=Object.fromEntries(partesOk().map(u=>[u,1]));
function first0(){if(!st.ob&&(total0()>0||doneL().length||Object.values(st.songs).some(s=>s.raw)))st.ob=1;if(st.xp==null&&total0()>0)st.xp=total0()*5;if(st.ob)show('home');else{show('ob');obUI()}}
CT.hash().then(async h=>{if(!h){if(CT.on())sync();return}if(h.err){ctM='in';show('conta');ctUI(h.err);return}if(h.type==='recovery'){ctM='pass';show('conta');return}await entrou()}).catch(e=>{ctM='in';show('conta');ctUI(e.msg||'Não deu para entrar. Tente de novo.')});
{const e=$('abre');if(e){const F=['Oi! Já afinou hoje?','Bora tirar um som?','Cinco minutinhos e a mão agradece.','Hoje tem roda!','Solta o punho e vem.','Devagar também é samba.'];$('abZ').innerHTML=mascot('festa');$('abF').textContent=st.ob?F[Math.floor(Math.random()*F.length)]:'Oi! Eu sou o Zé Palheta.';let f=0;const go=()=>{if(f)return;f=1;e.classList.add('sai');setTimeout(()=>e.remove(),420)};e.onclick=go;setTimeout(go,st.ob?1400:2800)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CT.on()&&syncT)sync()});
$('pfX').onclick=()=>ask('','Sair da conta?','O progresso continua salvo na conta e neste aparelho.','Sair',async()=>{await sync();await CT.out();show('perfil')},'Cancelar');
$('pfD').onclick=()=>ask('','Apagar a conta?','Apaga para sempre o seu e-mail e o progresso guardado no servidor. Não dá para desfazer. O que está neste aparelho continua aqui.','Apagar para sempre',async()=>{try{await CT.del();st.sy=null;save();show('perfil')}catch(e){ask('','Não deu para apagar',e.msg||'Tente de novo.','Entendi',()=>{},'Fechar')}},'Cancelar');
$('tRv').onclick=()=>{if(podeRev())revisao('tools');else ask('','Ainda é cedo','A revisão abre depois das três primeiras lições e de dois acordes.','Ir para a trilha',()=>show('home'),'Fechar')};$('tMi').onclick=minI;$('lbG').onclick=()=>lembrete($('lbT').value||'19:00');$('pfT').onclick=()=>ask('','Refazer o teste de nível?','Ele muda o ponto de partida da trilha. O que você já fez continua feito.','Fazer o teste',teste,'Cancelar');$('pfP').onclick=()=>compart(rank(total0()),'Meu nível no cavaquinho');
$('pfE').onclick=()=>{const n=prompt('Como quer ser chamado?',st.name||'');if(n!=null){st.name=n.trim().slice(0,24);save();R.perfil()}};
$('uX').onclick=()=>upd(null);
$('tG').onclick=tunGo;$('oG').onclick=somGo;$('oH').onclick=()=>hearC('G');$('oU').onclick=()=>{st.som=st.som===0?1:0;save();buf=null;somUI()};$('oE').onclick=somSend;$('mG').onclick=mGo;$('mR').oninput=()=>mSet(+$('mR').value);$('mL').onclick=()=>mSet(mB-1);$('mU').onclick=()=>mSet(mB+1);$('mZ').onclick=()=>{mS=!mS;mUI()};
$('mA').onclick=()=>{const t=performance.now();mP=mP.filter(x=>t-x<2500);mP.push(t);if(mP.length>2)mSet(60000*(mP.length-1)/(t-mP[0]))};
const rGo=m=>{const C=volta(rV,rK),L=[...C,...C,...(C.length<8?[...C,...C]:[])];stage={ty:m==='auto'?'loop':'e',back:'roda',cb:(k,d)=>ask('',m==='auto'?'Volta completa!':'Muito bem!',d||'Repita até a mão ir sozinha. Depois mude de tom.','De novo',()=>rGo(m),'Subir um tom',()=>{rK=(rK+2)%12;rGo(m)},'Voltar',()=>{stage=null;show('roda')})};if(m==='auto')speed=.8;const s0=stage;playCh(`${VOLTAS[rV].n} de ${SH[rK]}${rV==='m'?'m':''}`,L,m);stage=s0};
$('rA').onclick=()=>rGo('auto');$('rE').onclick=()=>rGo('me');queue().then(autoFix);
}