// Edição online do estúdio (npm run build:nuvem), publicada como página privada no Claude.
// Troca o localStorage por um banco compartilhado e os downloads diretos pela confirmação da página.
//   estudio/publicacao  publicação aberta (o mesmo objeto do backup JSON)
//   edicoes/<id>        edições guardadas
export const CLOUD=import.meta.env.MODE==='nuvem';
const LIMIT=250*1024;
const plain=value=>JSON.parse(JSON.stringify(value));
const canon=value=>JSON.stringify(value,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const use=async name=>{try{return await window.claude?.use(name)??null}catch{return null}};

let host,db=null,ready=false,dirty=false,busy=false,timer,downloads=null;
let sentState='';const sentEditions=new Map();

export function toast(message){let el=document.querySelector('#toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.append(el)}el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{el.hidden=true},6000)}

export async function saveFile(filename,data){
  if(!downloads)return toast('O download não está disponível nesta janela. Abra a página em claude.ai no navegador.');
  try{await downloads.save({filename,data})}catch(e){if(e?.code==='declined')return;toast(e?.code==='rate_limited'?'Já existe um download aguardando confirmação.':'Não foi possível baixar o arquivo. Tente de novo.')}
}

// O banco aceita até 256 KB por documento, então o logo é reduzido antes de salvar.
export async function shrinkLogo(dataUrl){const img=new Image();img.src=dataUrl;await img.decode();const w=img.naturalWidth||400,h=img.naturalHeight||400;for(const max of [480,240,120]){const f=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*f));c.height=Math.max(1,Math.round(h*f));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const out=c.toDataURL('image/png');if(out.length<90000)return out}throw Error('Logo grande demais')}

export function queueSave(){dirty=true;clearTimeout(timer);timer=setTimeout(flush,700);if(ready)host.setStatus('Salvando…')}
export const pending=()=>dirty||busy;

async function write(action){try{await action()}catch(e){if(e?.code!=='unavailable')throw e;await wait(800+Math.random()*800);await action()}}
async function flush(){
  if(!db||!ready||busy||!dirty)return;
  busy=true;dirty=false;let ok=true;
  try{
    const state=plain(host.getState()),editions=plain(host.getLibrary());
    if([state,...editions].some(x=>new Blob([JSON.stringify(x)]).size>LIMIT))throw {code:'too_big'};
    // Guarda as edições antes de trocar a publicação aberta; apagar vem por último.
    for(const e of editions){const c=canon(e);if(sentEditions.get(e.id)===c)continue;await write(()=>db.doc('edicoes/'+e.id).set(e));sentEditions.set(e.id,c)}
    const c=canon(state);if(c!==sentState){await write(()=>db.doc('estudio/publicacao').set(state));sentState=c}
    for(const id of [...sentEditions.keys()])if(!editions.some(e=>e.id===id)){await write(()=>db.doc('edicoes/'+id).delete());sentEditions.delete(id)}
    if(!dirty)host.setStatus('Salvo na nuvem');
  }catch(e){ok=false;dirty=true;host.setStatus(e?.code==='too_big'?'Publicação grande demais para a nuvem. Exporte um backup.':'Não foi possível salvar na nuvem. Exporte um backup.')}
  busy=false;if(ok&&dirty)flush();
}

export async function startCloud(options){
  host=options;const app=document.querySelector('#app');app.inert=true;host.setStatus('Carregando a versão da nuvem…');
  const slow=setTimeout(()=>host.setStatus('A nuvem está demorando para responder. Aguarde…'),10000);
  const local=message=>{clearTimeout(slow);db=null;ready=false;app.inert=false;host.setStatus(message)};
  use('downloads').then(d=>{downloads=d});
  db=await use('db');
  if(!db)return local('Sem acesso à nuvem: salvo só neste navegador');
  const seen={state:false,editions:false};
  const arrived=key=>{seen[key]=true;if(ready||!seen.state||!seen.editions)return;ready=true;clearTimeout(slow);app.inert=false;host.setStatus('Salvo na nuvem');flush()};
  const fail=()=>local('Conexão com a nuvem perdida. Recarregue a página.');
  db.doc('estudio/publicacao').onSnapshot(snap=>{
    if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    if(snap.exists&&!pending()){const value=plain(snap.data()),c=canon(value);if(c!==sentState){sentState=c;host.applyState(value)}}
    arrived('state');
  },fail);
  db.collection('edicoes').onSnapshot(snap=>{
    if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    if(!pending()&&(snap.size||sentEditions.size)){const list=snap.docs.map(d=>({...plain(d.data()),id:d.id}));sentEditions.clear();list.forEach(e=>sentEditions.set(e.id,canon(e)));host.applyLibrary(list)}
    arrived('editions');
  },fail);
}
