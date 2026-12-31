// refaz o encaixe em segundo plano, sem travar a tela
importScripts('music.js','voz.js','align.js');
onmessage=async e=>{const{id,raw,C,on,o,W}=e.data;try{const P=parse(raw);let r=await refine(P,null,C,{...o,on},p=>postMessage({id,p:W?p*.85:p}));if(r&&W)r=withWords(P,r,W);if(r){delete r.Q;delete r.S;delete r.bt}postMessage({id,r})}catch(x){postMessage({id,r:null,e:String(x)})}};
