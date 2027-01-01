// Conta: entrar, criar, recuperar senha e guardar o progresso. Conversa direto com o servidor, sem biblioteca.
const CT=(()=>{
  const SK='cavacoS',has=()=>!!(CONTA.url&&CONTA.key);let s=null;try{s=JSON.parse(localStorage[SK]||'null')}catch(e){}
  const keep=x=>{s=x;try{x?localStorage[SK]=JSON.stringify(x):localStorage.removeItem(SK)}catch(e){}};
  const ERR={invalid_credentials:'E-mail ou senha incorretos.',user_already_exists:'Já existe uma conta com este e-mail. Toque em Entrar.',email_exists:'Já existe uma conta com este e-mail. Toque em Entrar.',weak_password:'Senha fraca. Use pelo menos 8 caracteres, com letras e números.',email_not_confirmed:'Falta confirmar o e-mail. Abra o link que enviamos.',over_email_send_rate_limit:'Muitos pedidos seguidos. Espere alguns minutos e tente de novo.',over_request_rate_limit:'Muitas tentativas. Espere um minuto e tente de novo.',validation_failed:'Confira o e-mail digitado.',email_address_invalid:'Confira o e-mail digitado.',email_address_not_authorized:'O cadastro ainda não está aberto para este e-mail. Seu progresso continua salvo neste aparelho.',signup_disabled:'O cadastro está fechado no momento.',same_password:'Escolha uma senha diferente da anterior.'};
  async function req(path,o={}){
    let r;try{r=await fetch(CONTA.url+path,{method:o.m||'GET',headers:{apikey:CONTA.key,'content-type':'application/json',...(o.t?{authorization:'Bearer '+o.t}:{}),...o.h},body:o.b?JSON.stringify(o.b):undefined})}catch(e){throw{msg:'Sem conexão. Confira a internet e tente de novo.',net:1}}
    const j=await r.json().catch(()=>null);if(!r.ok)throw{st:r.status,code:j?.error_code||j?.code,msg:ERR[j?.error_code||j?.code]||(r.status>=500?'O servidor não respondeu. Tente daqui a pouco.':'Não deu certo. Confira os dados e tente de novo.')};return j}
  const take=j=>{if(!j?.access_token)return false;keep({a:j.access_token,r:j.refresh_token,x:Date.now()+(+j.expires_in||3600)*1000,id:j.user?.id||s?.id,e:j.user?.email||s?.e});return true};
  let rf=null;
  async function tok(){if(!s)throw{st:401,msg:'Entre na sua conta.'};if(s.x-Date.now()>60e3)return s.a;
    rf??=req('/auth/v1/token?grant_type=refresh_token',{m:'POST',b:{refresh_token:s.r}}).then(take).catch(e=>{if(!e.net&&e.st<500)keep(null);throw e}).finally(()=>rf=null);await rf;return s.a}
  const back=()=>location.origin+location.pathname;
  return{has,on:()=>!!s,mail:()=>s?.e||'',
    async up(email,password){const j=await req('/auth/v1/signup?redirect_to='+encodeURIComponent(back()),{m:'POST',b:{email,password}});return take(j)?'ok':'mail'},
    async inn(email,password){take(await req('/auth/v1/token?grant_type=password',{m:'POST',b:{email,password}}))},
    google(){location.href=CONTA.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(back())},
    lost:email=>req('/auth/v1/recover?redirect_to='+encodeURIComponent(back()),{m:'POST',b:{email}}),
    async pass(password){await req('/auth/v1/user',{m:'PUT',t:await tok(),b:{password}})},
    async out(){const t=s?.a;keep(null);if(t)req('/auth/v1/logout?scope=local',{m:'POST',t}).catch(()=>{})},
    votar:(p_aparelho,p_instrumento,p_quer)=>req('/rest/v1/rpc/votar',{m:'POST',b:{p_aparelho,p_instrumento,p_quer}}),
    async del(){await req('/rest/v1/rpc/apagar_conta',{m:'POST',t:await tok(),b:{}});keep(null)},
    async pull(){const t=await tok(),j=await req('/rest/v1/progresso?select=dados&id=eq.'+s.id,{t});return j?.[0]?.dados||null},
    async push(dados){const t=await tok();await req('/rest/v1/progresso?on_conflict=id',{m:'POST',t,h:{prefer:'resolution=merge-duplicates,return=minimal'},b:{id:s.id,dados,atualizado:new Date().toISOString()}})},
    // volta do link do e-mail ou do Google: as chaves chegam depois do # e saem da barra na hora
    async hash(){if(!has()||!/access_token=|error_code=/.test(location.hash))return null;const p=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
      if(p.get('error_code'))return{err:p.get('error_code')==='otp_expired'?'Este link venceu. Peça outro.':'Não deu para entrar. Tente de novo.'};
      const a=p.get('access_token'),u=await req('/auth/v1/user',{t:a});keep({a,r:p.get('refresh_token'),x:Date.now()+(+p.get('expires_in')||3600)*1000,id:u.id,e:u.email});return{type:p.get('type')}}}
})();
// junta o progresso de dois aparelhos: vale sempre o melhor de cada um
function juntar(a,b){
  if(!b)return a;const mx=(x={},y={})=>{const o={...x};for(const k in y)o[k]=Math.max(+o[k]||0,+y[k]||0);return o},o={...a};
  for(const k of['esc','p0','md','xd','want','bt'])o[k]=mx(a[k],b[k]);o.les=[...new Set([...(a.les||[]),...(b.les||[])])].sort((x,y)=>x-y);o.xp=Math.max(a.xp||0,b.xp||0,Object.values(o.xd).reduce((x,y)=>x+y,0));
  const da=a.days||{},db=b.days||{};o.days=(da.l||'')===(db.l||'')?((da.n||0)>=(db.n||0)?da:db):(da.l||'')>(db.l||'')?da:db;o.frz=Math.max(a.frz||0,b.frz||0);for(const k of['goal','name','ob','inst','skd'])o[k]=a[k]??b[k];
  o.mm={...b.mm};for(const k in a.mm||{}){const q=o.mm[k],z=a.mm[k];if(!q||z[1]>q[1]||z[1]===q[1]&&z[2]>=q[2])o.mm[k]=z}o.tr={...b.tr,...a.tr};o.om={...b.om};for(const k in a.om||{}){const q=o.om[k],z=a.om[k];o.om[k]=q?[Math.max(q[0],z[0]),z[2]>=q[2]?z[1]:q[1],Math.max(z[2],q[2])]:z}o.pt=mx(a.pt,b.pt);o.rvn=Math.max(a.rvn||0,b.rvn||0);o.rd=(a.rd||'')>(b.rd||'')?a.rd:b.rd||'';o.songs={};for(const id of new Set([...Object.keys(a.songs||{}),...Object.keys(b.songs||{})]))o.songs[id]={pr:mx(a.songs?.[id]?.pr,b.songs?.[id]?.pr)};return o}
if(typeof module!=='undefined')module.exports={juntar};
