// Acordes, posições no braço (afinação Ré-Sol-Si-Ré) e leitura da cifra.
const OPEN=[62,67,71,74],PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const CH=/^[A-G][#b]?(?:maj|min|dim|aug|sus|add|[mM°ºø+\-#b()\/,]|\d)*(?:\/[A-G][#b]?)?$/;
const pc=n=>(PC[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)+12)%12;
const isCh=t=>CH.test(t);
// versão fácil do acorde: tira as notas de enfeite e o baixo
function easy(ch){
  const {root,q}=split(ch);
  if(/°|º|dim/.test(q))return root+'°';
  if(/ø|b5|5-/.test(q)&&/^m/.test(q))return root+'m7(b5)';
  if(/^(m(?!aj)|min|-)/.test(q))return root+'m';
  if(/7M|M7|maj|7\+/.test(q))return root;
  return /7/.test(q)?root+'7':root;
}

function split(ch){
  const m=ch.match(/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/);
  return{root:m[1],q:m[2],bass:m[3]};
}
function transpose(ch,n){
  if(!n)return ch;
  const {root,q,bass}=split(ch),T=(root+(bass||'')).includes('b')?FL:SH,f=x=>T[(pc(x)+n+120)%12];
  return f(root)+q+(bass?'/'+f(bass):'');
}
// devolve {all:[intervalos], opt:[os que podem faltar]}
function tones(ch){
  let q=split(ch).q,third=4,fifth=7,ext=[],sus=false;
  if(/°|º|dim/.test(q))return{all:[0,3,6,9],opt:[]};
  if(/ø/.test(q))return{all:[0,3,6,10],opt:[]};
  if(/^(m(?!aj)|min|-)/.test(q)){third=3;q=q.replace(/^(min|m|-)/,'')}
  if(/7M|M7|maj7?|7\+/.test(q)){ext.push(11);q=q.replace(/7M|M7|maj7?|7\+/,'')}
  if(/sus(?!\d)/.test(q)){sus=true;ext.push(5)}
  if(/aug|^\+/.test(q))fifth=8;
  for(const m of q.matchAll(/([b#]?)(\d+)([+-]?)/g)){
    const a=m[1]==='b'||m[3]==='-'?-1:m[1]==='#'||m[3]==='+'?1:0,n=+m[2];
    if(n===5)fifth=7+a;
    else if(n===7)ext.push(10);
    else if(n===6||n===13)ext.push(9+a);
    else if(n===9||n===2){ext.push(2+a);if(/sus2/.test(q))sus=true}
    else if(n===11||n===4){ext.push(5+a);if(n===4&&!a&&third===4)sus=true}
  }
  const all=[...new Set([0,...(sus?[]:[third]),fifth,...ext])],opt=[];
  if(fifth===7&&all.length>3)opt.push(7);
  if(all.length>4)opt.push(0);
  return{all,opt};
}
const INST={
  cavaco:{n:'Cavaquinho',open:OPEN,lab:'DGBD'},
  violao:{n:'Violão',open:[40,45,50,55,59,64],lab:'EADGBE'},
  teclado:{n:'Teclado',keys:1},
  bateria:{n:'Bateria'},
  baixo:{n:'Baixo',open:[28,33,38,43],lab:'EADG'},
  guitarra:{n:'Guitarra',open:[40,45,50,55,59,64],lab:'EADGBE'},
  ukulele:{n:'Ukulele',open:[67,60,64,69],lab:'GCEA'}};
const memo={};
// cada posição é uma lista de casas, da corda mais grave para a mais aguda; -1 = não tocar
function shapes(ch,inst='cavaco'){
  const key=inst+ch;
  if(memo[key])return memo[key];
  const I=INST[inst];
  if(I.keys){
    const {all,opt}=tones(ch),r=60+(pc(ch)>7?pc(ch)-12:pc(ch));
    return memo[key]=[all.filter(t=>all.length<5||!opt.includes(t)||t===0).map(t=>r+t).sort((x,y)=>x-y)];
  }
  if(inst==='baixo'){
    const b=pc(split(ch).bass||split(ch).root),o=[];
    I.open.forEach((n,i)=>{const f=(b-n%12+12)%12;if(f<=9)o.push({i,f})});
    return memo[key]=o.sort((x,y)=>x.f-y.f).slice(0,3).map(x=>I.open.map((_,i)=>i===x.i?x.f:-1));
  }
  return memo[key]=I.open.length===6?six(ch,I.open):four(ch,I.open,inst==='ukulele'?0:2.5);
}
function miss(have,all,opt){let c=0;for(const t of all)if(!have.has(t))c+=opt.includes(t)?3:t===0||t===7?14:22;return c}
function four(ch,O,pen){
  const r=pc(ch),{all,opt}=tones(ch),fr=O.map(o=>{const a=[];for(let f=0;f<=12;f++)if(all.includes((o+f-r+120)%12))a.push(f);return a}),out=[];
  for(const a of fr[0])for(const b of fr[1])for(const c of fr[2])for(const d of fr[3]){
    const s=[a,b,c,d],p=s.filter(Boolean),hi=Math.max(0,...p),lo=p.length?Math.min(...p):0;
    if(hi-lo>3||(p.length<4&&hi>4))continue;
    const cost=miss(new Set(s.map((f,i)=>(O[i]+f-r+120)%12)),all,opt)+(hi-lo)*1.2+lo*.95+p.length*.4+(hi>2?(4-p.length)*pen:0);
    out.push({s,cost});
  }
  return best(out);
}
function six(ch,O){
  const r=pc(ch),{all,opt}=tones(ch),bs=split(ch).bass,bass=bs?pc(bs):r,out=[],seen=new Set();
  for(let st=0;st<3;st++)for(let w=1;w<=9;w++){
    const op=O.map((o,i)=>{
      if(i<st)return[-1];
      const a=[];for(const f of[0,w,w+1,w+2,w+3]){const n=(o+f)%12;if(i===st?n===bass:all.includes((n-r+12)%12))a.push(f)}
      return a.length?a:[-1];
    });
    if(op[st][0]===-1)continue;
    const rec=(i,s)=>{
      if(i<6){for(const f of op[i])rec(i+1,[...s,f]);return}
      const k=s.join();if(seen.has(k))return;seen.add(k);
      const p=s.filter(f=>f>0),hi=Math.max(0,...p),lo=p.length?Math.min(...p):0,{bar}=fingers(s);
      const need=bar?1+p.filter(f=>f>lo).length:p.length;
      if(need>4||hi-lo>3||(s.includes(0)&&hi>4))return;
      const hole=s.slice(st).filter(f=>f<0).length;
      const cost=miss(new Set(s.flatMap((f,j)=>f<0?[]:[(O[j]+f-r+120)%12])),all,opt)+(hi-lo)*1.5+lo*1.1+need*.8+(bar?2:0)+hole*5+st*1.2+(s.includes(0)&&hi>3?4:0);
      out.push({s,cost});
    };
    rec(0,[]);
  }
  return best(out);
}
function best(out){out.sort((x,y)=>x.cost-y.cost);const b=out.length?out[0].cost:0;return out.filter(o=>o.cost<b+13).slice(0,6).map(o=>o.s)}
function fingers(s){
  const p=s.map((f,i)=>({f,i})).filter(x=>x.f>0).sort((a,b)=>a.f-b.f||a.i-b.i),r=s.map(()=>0);
  if(!p.length)return{r,bar:null};
  const lo=p[0].f,low=p.filter(x=>x.f===lo),a=low[0].i,z=low[low.length-1].i;
  let last=0,rest=p,bar=null;
  if(low.length>1&&p.length>=4&&!s.slice(a,z+1).some(f=>f<=0)){low.forEach(x=>r[x.i]=1);last=1;rest=p.filter(x=>x.f!==lo);bar=[a,z,lo]}
  rest.forEach((x,k)=>{last=Math.min(4-(rest.length-1-k),Math.max(last+1,x.f-lo+1));r[x.i]=last});
  return{r,bar};
}
const notes=(ch,inst,s)=>INST[inst].keys?s:s.flatMap((f,i)=>f<0?[]:[INST[inst].open[i]+f]);
// limpa o que costuma vir grudado no acorde ao copiar: ponto, asterisco, barra, Dim maiúsculo
const clean1=t=>t.replace(/[\u200b-\u200d\ufeff]/g,'').replace(/[♯]/g,'#').replace(/[♭]/g,'b').replace(/^[(|\[]+(?=[A-G])/,'').replace(/[|,.;:*!\]]+$/,'').replace(/Dim/,'dim').replace(/Sus/,'sus');
// no celular a cifra chega com as linhas partidas: as originais começam com um caractere invisível, os pedaços não.
// Junta cada pedaço de volta ao verso de onde saiu.
function unwrap(raw){
  const Z=/^[\u200b\u200c\u200d\ufeff]/,L=raw.replace(/\r/g,'').split('\n'),strip=l=>l.replace(/[\u200b\u200c\u200d\ufeff]/g,'');
  const mk=L.some(l=>Z.test(l)),ch=l=>{const t=strip(l).trim().split(/\s+/).map(clean1).filter(Boolean);return t.length>0&&t.every(isCh)},out=[];
  for(let i=0;i<L.length;i++){
    const l=L[i],p=out.length;
    const prev=p>=2&&!ch(out[p-1])&&out[p-1].trim()&&ch(out[p-2].replace(/^\s*\[[^\]]*\]/,''))&&!/^\s*\[|-{3,}/.test(out[p-1]);
    const cont=prev&&ch(l)&&(mk?!Z.test(l):strip(l).trim().split(/\s+/).length===1&&(!(L[i+1]||'').trim()||/\s{3,}$/.test(out[p-1])));
    if(!cont){out.push(strip(l));continue}
    const nx=L[i+1],ly=nx!=null&&nx.trim()&&!ch(nx)&&!(mk&&Z.test(nx)),n=Math.max(out[p-2].trimEnd().length+1,out[p-1].length);
    out[p-2]=out[p-2].trimEnd().padEnd(n)+strip(l);out[p-1]=out[p-1].padEnd(n)+(ly?strip(nx):'');
    if(ly||(nx!=null&&!strip(nx).trim()&&L[i+2]!=null&&Z.test(L[i+2])&&!/^.?\s*\[/.test(L[i+2])))i++;
  }
  return out.join('\n');
}
// tira o que não é música: a lista de acordes do topo da página e os acordes escritos em cima das tablaturas
function junk(raw){
  const L=raw.split('\n'),ch=l=>{const t=l.trim().split(/\s+/).map(clean1).filter(Boolean);return t.length>0&&t.every(isCh)},tab=l=>/^\s*[A-Ga-g]?[#b]?\s*\|?[-\d]*-{3,}/.test(l),drop=new Set();
  const nz=L.map((l,i)=>i).filter(i=>L[i].trim());
  nz.forEach((i,k)=>{if(ch(L[i])&&nz[k+1]!=null&&tab(L[nz[k+1]])){drop.add(i);for(let j=k-1;j>=0&&ch(L[nz[j]])&&/^\s*parte \d+ de/i.test(L[nz[j-1]]||'');j--)drop.add(nz[j])}});
  // dicionário: vários acordes sem repetir, em ordem alfabética, antes da primeira letra
  const a=[],w=[];for(const i of nz){if(/^\s*\[/.test(L[i]))break;if(ch(L[i])){a.push(i);w.push(...L[i].trim().split(/\s+/).map(clean1))}else if(a.length)break}
  if(w.length>4&&new Set(w).size===w.length&&w.every((c,i)=>!i||w[i-1][0]<=c[0])&&nz.length>a.length+4)a.forEach(i=>drop.add(i));
  return L.filter((_,i)=>!drop.has(i)).join('\n');
}
function parse(raw){
  raw=junk(unwrap(raw));
  raw=raw.replace(/\u2028|\u2029|\u0085/g,'\n');
  const p=parse1(raw);
  if(p.chords.length>=4||!/[A-G]/.test(raw))return p;
  const q=parse2(raw);return q.chords.length>p.chords.length?q:p;
}
// texto que chegou sem as quebras de linha: separa os acordes do meio da letra
function parse2(raw){
  const chords=[],out=[],dub=/^(A|E|Em|D|C)$/;
  for(const l of raw.split(/\r?\n/)){
    if(!l.trim()||/-{3,}/.test(l))continue;
    const t=l.trim().split(/\s+/).map(clean1),ok=t.map(isCh),seg=[];let cur={t:''};
    t.forEach((w,i)=>{if(ok[i]&&(!dub.test(w)||ok[i-1]||ok[i+1]||t.length===1)){if(cur.c!=null||cur.t)seg.push(cur);cur={c:chords.length,t:''};chords.push(w)}else cur.t+=w+' '});
    seg.push(cur);out.push({k:'ln',seg});
  }
  return{out,chords};
}
function parse1(raw){
  const lines=raw.replace(/\r/g,'').replace(/\t/g,'    ').replace(/\u00a0/g,' ').split('\n'),out=[],chords=[];
  const strip=l=>l.replace(/\[[^\]]*\]|^\s*(intro|refrão|refrao|solo|final|ponte|parte \d+)\s*:?/ig,m=>' '.repeat(m.length));
  const toks=l=>[...strip(l).matchAll(/\S+/g)].map(m=>({c:clean1(m[0]),at:m.index})).map(t=>((t.c.match(/\)/g)||[]).length>(t.c.match(/\(/g)||[]).length&&(t.c=t.c.replace(/\)$/,'')),t)).filter(t=>t.c&&!/^[|()\-–.%]+$|^\d?x\d?$/i.test(t.c));
  const chLine=l=>{const t=toks(l);const g=t.filter(x=>isCh(x.c));return g.length&&(g.length===t.length||(g.length>=2&&g.length>=t.length*.7&&t.every(x=>x.c.length<9)))?g:null};
  for(let n=0;n<lines.length;n++){
    const l=lines[n].trimEnd();
    if(!l.trim()){if(out.length&&out[out.length-1].k!=='gap')out.push({k:'gap'});continue}
    if(/^\s*[A-Ga-g]?[#b]?\s*\|?[-\d]*-{3,}/.test(l)||/^\s*(tom|afinação|capotraste|parte \d+ de \d+)\b/i.test(l))continue;
    const sec=l.match(/^\s*\[([^\]]+)\]/);if(sec)out.push({k:'sec',t:sec[1]});
    const t=chLine(l);
    if(!t){if(strip(l).trim())out.push({k:'ln',seg:[{t:strip(l).trim()}]});continue}
    const nx=(lines[n+1]||'').trimEnd(),lyr=nx.trim()&&!chLine(nx)&&!/^\s*\[|-{3,}/.test(nx)?nx:'';
    if(lyr)n++;
    const seg=[];
    if(lyr&&t[0].at>0&&lyr.slice(0,t[0].at).trim())seg.push({t:lyr.slice(0,t[0].at)});
    t.forEach((x,k)=>{seg.push({c:chords.length,t:lyr.slice(x.at,k+1<t.length?t[k+1].at:undefined)});chords.push(x.c)});
    out.push({k:'ln',seg});
  }
  // nome da música e do artista copiados junto no topo não são letra
  const z=out.findIndex(l=>l.k!=='ln');if(z>0&&z<4&&out.slice(0,z).every(l=>l.seg.every(g=>g.c==null)))for(let i=0;i<z;i++)out[i]={k:'gap'};
  return{out,chords};
}
if(typeof module!=='undefined')module.exports={unwrap,easy,parse2,notes,INST,shapes,tones,fingers,parse,transpose,isCh};
