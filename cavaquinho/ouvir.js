// Trabalhador que ouve as palavras cantadas. O modelo de voz (NVIDIA NeMo FastConformer, português, CC BY 4.0) é baixado uma vez e fica guardado.
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',MODEL='https://huggingface.co/csukuangfj/sherpa-onnx-nemo-stt_pt_fastconformer_hybrid_large_pc-int8/resolve/main/model.int8.onnx',CH='cavaco-voz-1';
importScripts('voz.js');
let sess=null;
async function model(say){
  const c=await caches.open(CH);let r=await c.match(MODEL);if(r)return new Uint8Array(await r.arrayBuffer());
  r=await fetch(MODEL);if(!r.ok)throw Error('modelo '+r.status);const n=+r.headers.get('content-length')||131279704,rd=r.body.getReader(),a=new Uint8Array(n);let o=0;
  for(;;){const{done,value}=await rd.read();if(done)break;if(o+value.length>n)throw Error('tamanho');a.set(value,o);o+=value.length;say(o/n)}if(o!==n)throw Error('incompleto');
  await c.put(MODEL,new Response(a,{headers:{'content-type':'application/octet-stream'}})).catch(()=>{});return a}
onmessage=async e=>{const{x,only}=e.data;try{
  if(!sess){importScripts(ORT+'ort.wasm.min.js');ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1;const b=await model(p=>postMessage({k:'baixar',p}));postMessage({k:'abrir',p:0});sess=await ort.InferenceSession.create(b,{executionProviders:['wasm']})}
  if(only){postMessage({k:'pronto'});return}
  const R=await hearWords(x,sess,ort,p=>postMessage({k:'ouvir',p}));postMessage({k:'fim',...packW(R)})}catch(x){postMessage({k:'erro',e:String(x)})}};
