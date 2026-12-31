// refaz o encaixe em segundo plano, sem travar a tela
importScripts('music.js','align.js');
onmessage=async e=>{const{id,raw,C,on,o}=e.data;try{const r=await refine(parse(raw),null,C,{...o,on},p=>postMessage({id,p}));if(r){delete r.Q;delete r.S}postMessage({id,r})}catch(x){postMessage({id,r:null,e:String(x)})}};
