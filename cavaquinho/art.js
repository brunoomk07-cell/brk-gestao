// Desenhos: ícones, instrumentos, capas, medalhas, braço e diagramas.
const IC={back:'M15 5l-7 7 7 7',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',lib:'M5 4h14v16H5zM9 4v16M13 9h3',star:'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM5 21c0-4 3-6 7-6s7 2 7 6',play:'M8 5l11 7-11 7z',pause:'M8 5v14M16 5v14',prev:'M18 6l-9 6 9 6zM6 6v12',next:'M6 6l9 6-9 6zM18 6v12',loop:'M4 11V9a3 3 0 013-3h12l-3-3M20 13v2a3 3 0 01-3 3H5l3 3',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',plus:'M12 5v14M5 12h14',hand:'M4 4v16M9 4v16M14 4v16M19 4v16M4 9h15M4 15h15',fork:'M8 3v7a4 4 0 008 0V3M12 14v7',bulb:'M9 18h6M10 21h4M8 14a6 6 0 118 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z',cup:'M7 4h10v5a5 5 0 01-10 0zM7 5H4c0 4 1 5 3 5M17 5h3c0 4-1 5-3 5M12 14v4M8 21h8M9 21c0-2 1-3 3-3s3 1 3 3',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5zM12 15v2',down:'M7 10l5 5 5-5',ok:'M5 12l5 5 9-10'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const BODY='M50 47C41 46 35 50 34 57C33 63 31 65 28 69C22 78 28 96 50 96S78 78 72 69C69 65 67 63 66 57C65 50 59 46 50 47Z';
const ELE='M44 52C40 42 30 44 32 54C33 62 31 66 28 72C24 84 34 95 50 94S78 84 72 70C69 64 67 62 69 54C70 45 60 46 56 52Z';
function inst(k,x=''){
  if(k==='teclado')return`<svg viewBox="0 0 100 100" aria-hidden="true" ${x}><rect x="6" y="28" width="88" height="46" rx="6" fill="#30241d"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="${11+i*11.2}" y="38" width="10.2" height="31" rx="1.5" fill="#fff4e2"/>`).join('')}${[0,1,3,4,5].map(i=>`<rect x="${18.5+i*11.2}" y="38" width="6.5" height="18" fill="#160b00"/>`).join('')}</svg>`;
  if(k==='bateria')return`<svg viewBox="0 0 100 100" aria-hidden="true" ${x}><path d="M15 90V34M85 90V34M36 50V40M64 50V40" stroke="#8d9a96" stroke-width="2.5"/><ellipse cx="17" cy="32" rx="15" ry="4" fill="#f0c35a"/><ellipse cx="83" cy="32" rx="15" ry="4" fill="#f0c35a"/><rect x="26" y="28" width="21" height="17" rx="3" fill="#d9552b"/><rect x="53" y="28" width="21" height="17" rx="3" fill="#d9552b"/><path d="M26 31h21M53 31h21" stroke="#fff4e2" stroke-width="4"/><circle cx="50" cy="68" r="24" fill="#d9552b"/><circle cx="50" cy="68" r="19" fill="#fff4e2"/><circle cx="50" cy="68" r="6" fill="#e27a2c"/></svg>`;
  const e=k==='guitarra'||k==='baixo',[c,d]={cavaco:['#f0a04b','#8a4312'],violao:['#e27a2c','#7a3410'],guitarra:['#ff6a2b','#7d1f0c'],baixo:['#d9552b','#5d1a10'],ukulele:['#c8763a','#6d3513']}[k],sc=k==='cavaco'?.9:k==='ukulele'?.82:1,n=k==='violao'||k==='guitarra'?6:4;
  let s='';for(let i=0;i<n;i++)s+=`<path d="M${47.3+i*5.4/(n-1)} 8V82" stroke="#ffe9c4" stroke-width=".5"/>`;
  return`<svg viewBox="0 0 100 100" aria-hidden="true" ${x}><g transform="rotate(38 50 50) translate(50 52) scale(${sc}) translate(-50 -52)"><path d="${e?ELE:BODY}" fill="${d}"/><path d="${e?ELE:BODY}" fill="${c}" transform="translate(2.5 3.5) scale(.95)"/>${e?'<path d="M42 66h16M42 74h16" stroke="#160b00" stroke-width="4"/>':`<circle cx="50" cy="65" r="8" fill="#2a1206" stroke="${d}" stroke-width="2"/>`}<rect x="42" y="82" width="16" height="4" rx="1" fill="#3a1a08"/><path d="M46.5 12h7V${e?60:58}h-7z" fill="#3a1a08"/><path d="M46.5 20h7M46.5 27h7M46.5 33h7M46.5 39h7M46.5 44h7" stroke="#d9b98a" stroke-width=".7"/><path d="M44 1h12l-2 12h-8z" fill="${d}"/><path d="M43 4h-3M43 9h-2M57 4h3M57 9h2" stroke="#ffe0ad" stroke-width="2.5"/>${s}</g></svg>`;
}
const HUE=[['#ff8a1f','#5a1f0c'],['#1f8f9c','#0c3340'],['#e2b33c','#6a3a0a'],['#c4452f','#3a0f1f'],['#3f6fb5','#141f46'],['#a94f8b','#331238']];
function cover(id){
  let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;
  const [a,b]=HUE[h%6],x=20+h%50,g='g'+id.replace(/\W/g,'');
  return`<svg class="cov" viewBox="0 0 100 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${g})"/><circle cx="${x}" cy="24" r="13" fill="#ffe9c4" opacity=".85"/><path d="M0 ${46+h%9}Q25 ${30+h%14} 50 48T100 44V100H0z" fill="${b}"/><g transform="translate(${70-x*.5} 12) scale(.62)">${inst(['cavaco','violao'][h%2]).replace(/<\/?svg[^>]*>/g,'')}</g></svg>`;
}
const medal=(c,d)=>`<path d="M34 72l-8 24 14-5 10 7 10-7 14 5-8-24z" fill="#b8341f"/><path d="M50 4l36 20v40L50 84 14 64V24z" fill="${d}"/><path d="M50 12l29 16v32L50 76 21 60V28z" fill="${c}"/><path d="M50 23l6.5 13.5 14.5 2-10.5 10 2.5 14.5L50 56l-13 7 2.5-14.5L29 38.5l14.5-2z" fill="#fff2cf"/>`;

// diagrama vertical do acorde (ou teclado)
function diagram(el,ch,k,s){
  if(!ch||!s){el.innerHTML='';return}
  el.classList.toggle('kb',!!INST[k].keys);
  if(INST[k].keys)return keys(el,s,340,130,ch);
  const n=s.length,W=130,sx=W/(n-1),{r,bar}=fingers(s),p=s.filter(f=>f>0),hi=Math.max(0,...p),off=hi>5?Math.min(...p)-1:0,X=i=>30+i*sx,Y=f=>30+(f-off-.5)*30,R=n>4?11:14;
  el.setAttribute('viewBox','0 0 190 205');let h='';
  for(let f=0;f<6;f++)h+=`<path d="M30 ${30+f*30}H${30+W}" stroke="#fff" stroke-width="${f===0&&!off?6:1.5}"/>`;
  for(let i=0;i<n;i++)h+=`<path d="M${X(i)} 30V180" stroke="#fff" stroke-width="${2.6-i*1.4/n}"/><text x="${X(i)}" y="200" font-size="14" text-anchor="middle" fill="#b3c0bc">${INST[k].lab[i]}</text>`;
  if(off)h+=`<text x="2" y="${Y(off+1)+5}" font-size="15" font-weight="800" fill="#fff">${off+1}ª</text>`;
  if(bar)h+=`<path d="M${X(bar[0])} ${Y(bar[2])}H${X(bar[1])}" stroke="#ff8a1f" stroke-width="${R*2}" stroke-linecap="round"/>`;
  s.forEach((f,i)=>h+=f>0?`<circle cx="${X(i)}" cy="${Y(f)}" r="${R}" fill="#ff8a1f"/><text x="${X(i)}" y="${Y(f)+5.5}" font-size="16" font-weight="800" text-anchor="middle" fill="#160b00">${r[i]}</text>`:f===0?`<circle cx="${X(i)}" cy="14" r="6" fill="none" stroke="#fff" stroke-width="2"/>`:`<path d="M${X(i)-5} 9l10 10m0-10l-10 10" stroke="#b3c0bc" stroke-width="2"/>`);
  el.innerHTML=h;el.setAttribute('aria-label',ch+': casas '+s.map(f=>f<0?'x':f).join(' '));
}
function keys(el,s,w,h,ch){
  const lo=s[0]>=60?60:53,wh=[],bk=[];for(let m=lo;m<=79;m++)([1,3,6,8,10].includes(m%12)?bk:wh).push(m);
  const kw=w/wh.length,x=m=>wh.filter(v=>v<m).length*kw;
  el.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const lab=(m,X,Y)=>`<circle cx="${X}" cy="${Y}" r="${Math.min(12,kw*.4)}" fill="#ff8a1f"/><text x="${X}" y="${Y+4}" font-size="11" font-weight="800" text-anchor="middle" fill="#160b00">${SH[m%12]}</text>`;
  el.innerHTML=wh.map(m=>`<rect x="${x(m)+.7}" width="${kw-1.4}" height="${h}" rx="4" fill="#fff4e2"/>${s.includes(m)?lab(m,x(m)+kw/2,h-18):''}`).join('')+bk.map(m=>`<rect x="${x(m)-kw*.32}" width="${kw*.64}" height="${h*.6}" rx="3" fill="#160b00"/>${s.includes(m)?lab(m,x(m),h*.6-14):''}`).join('');
  el.setAttribute('aria-label',ch+': '+s.map(m=>SH[m%12]).join(' '));
}
// braço deitado, como na mão de quem toca olhando para baixo
function neck(el,ch,k,s){
  const w=el.clientWidth||390,h=el.clientHeight||150;
  if(!s){el.innerHTML='';return}
  if(INST[k].keys)return keys(el,s,w,h,ch);
  const n=s.length,{r,bar}=fingers(s),p=s.filter(f=>f>0),hi=Math.max(0,...p),off=hi>6?Math.min(...p)-1:0,x0=48,fw=(w-x0)/6.2,X=f=>x0+(f-off-.5)*fw,top=h*.45,sp=(h*.92-top)/(n-1),Y=i=>top+(n-1-i)*sp,R=Math.min(14,sp*.47);
  el.setAttribute('viewBox',`0 0 ${w} ${h}`);
  let o=`<defs><linearGradient id="wd" x2="0" y2="1"><stop stop-color="#8a4a1e"/><stop offset=".5" stop-color="#5d2d10"/><stop offset="1" stop-color="#35180a"/></linearGradient><linearGradient id="bg" x2="1"><stop stop-color="#3b1c08"/><stop offset="1" stop-color="#0d1512"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/><rect y="${top-sp*.55}" width="${w}" height="${sp*(n-1)+sp*1.1}" fill="url(#wd)"/>`;
  for(let f=0;f<=7;f++)o+=`<path d="M${x0+f*fw} ${top-sp*.55}v${sp*(n-1)+sp*1.1}" stroke="${f===0&&!off?'#fff4e2':'#d9b98a'}" stroke-width="${f===0&&!off?6:2.5}"/>`;
  for(let f=off+1;f<=off+6;f++)if([3,5,7,9].includes(f))o+=`<circle cx="${X(f)}" cy="${(Y(0)+Y(n-1))/2}" r="4" fill="#ffe9c4" opacity=".6"/>`;
  s.forEach((f,i)=>o+=`<path d="M0 ${Y(i)}H${w}" stroke="${f<0?'#8b7a68':'#fff0d4'}" stroke-width="${3-i*1.8/n}"/>`);
  if(off)o+=`<text x="${X(off+1)}" y="${h-3}" font-size="13" font-weight="800" text-anchor="middle" fill="#fff">casa ${off+1}</text>`;
  if(bar)o+=`<path d="M${X(bar[2])} ${Y(bar[0])}V${Y(bar[1])}" stroke="#ff8a1f" stroke-width="${R*2}" stroke-linecap="round"/>`;
  s.forEach((f,i)=>o+=f>0?`<circle cx="${X(f)}" cy="${Y(i)}" r="${R}" fill="#ff8a1f"/><text x="${X(f)}" y="${Y(i)+R*.4}" font-size="${R*1.2}" font-weight="800" text-anchor="middle" fill="#160b00">${r[i]}</text>`:f===0?`<circle cx="22" cy="${Y(i)}" r="${R*.6}" fill="#35180a" stroke="#ffb84d" stroke-width="2.5"/>`:`<path d="M16 ${Y(i)-5}l10 10m0-10l-10 10" stroke="#fff" stroke-width="2.5"/>`);
  el.innerHTML=o;el.setAttribute('aria-label',ch+': casas '+s.map(f=>f<0?'x':f).join(' '));
}

// Pico, a palheta: mascote próprio do app
function mascot(m='feliz'){const f=m==='festa';return`<svg viewBox="0 0 100 100" class="pico" aria-hidden="true">${f?'<path d="M14 42L4 26M86 42l10-16" stroke="#d96c0c" stroke-width="7" stroke-linecap="round"/><path d="M12 12l4 6M50 2v7M88 12l-4 6" stroke="#ffb84d" stroke-width="4" stroke-linecap="round"/>':'<path d="M14 46L5 58M86 46l9 12" stroke="#d96c0c" stroke-width="7" stroke-linecap="round"/>'}<path d="M50 94C40 94 12 56 12 36 12 20 28 14 50 14s38 6 38 22c0 20-28 58-38 58z" fill="#ff8a1f"/><path d="M50 86C43 84 22 54 21 37" stroke="#ffc07a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="37" cy="41" r="8" fill="#fff"/><circle cx="63" cy="41" r="8" fill="#fff"/><circle cx="39" cy="42" r="4" fill="#160b00"/><circle cx="61" cy="42" r="4" fill="#160b00"/>${f?'<path d="M38 55q12 17 24 0z" fill="#160b00"/>':'<path d="M40 57q10 9 20 0" stroke="#160b00" stroke-width="4" fill="none" stroke-linecap="round"/>'}</svg>`}
const fire=on=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="fill:${on?'#ff8a1f':'none'};stroke:${on?'#ff8a1f':'#8fa09a'}"><path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z"/></svg>`;
