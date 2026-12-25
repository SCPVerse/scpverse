// The owner's page, in Portuguese. What people wrote only ever enters it as text (textContent), never as markup.
export const page = (nonce: string): string => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mesa do dono · SCPVerse</title>
<style nonce="${nonce}">
:root{color-scheme:light}[hidden]{display:none!important}body{margin:0;background:#e8efe9;color:#14231f;font:17px/1.5 system-ui,sans-serif}main{max-width:860px;margin:0 auto;padding:24px 16px 80px}
h1{font-size:28px;margin:0 0 12px}h2{font-size:21px;margin:36px 0 8px}button,input,select{font:inherit;min-height:44px;border-radius:8px;border:1px solid #1d5c4d;padding:6px 14px;background:#fff;color:inherit}
button{background:#1d5c4d;color:#fff;cursor:pointer}button.l{background:#fff;color:#1d5c4d}button:disabled{opacity:.5}form,.b{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
article{background:#fff;border-radius:10px;padding:14px 16px;margin:12px 0}article p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}small{color:#47605a;font-size:15px;overflow-wrap:anywhere}#say{min-height:28px;font-weight:600}
</style></head><body><main><h1>Mesa do dono</h1>
<form id="f"><label for="k">Chave</label><input id="k" type="password" autocomplete="current-password" required><button>Abrir</button></form><p id="say" role="status"></p>
<div id="in" hidden><h2>Relatos</h2><div class="b"><button class="l" data-list="0">Só os novos</button><button class="l" data-list="1">Todos</button></div><div id="r"></div><button class="l" id="more" hidden>Mais antigos</button>
<h2>Nomes esperando a parede</h2><div id="n"></div><h2>Doações</h2><div class="b"><button data-lp="connect">Ligar o aviso do LivePix</button><button class="l" data-lp="fetch">Buscar doações que faltaram</button></div><div id="d"></div>
<h2>Apagar uma conta a pedido</h2><p>Só para quem não consegue mais entrar. O codinome aparece na parede, então não prova nada: peça também o código da medalha ou o dia em que a conta foi criada.</p><form id="g"><label for="c">Codinome</label><input id="c" autocomplete="off" required><button class="l">Procurar</button></form><div id="a"></div></div></main>
<script nonce="${nonce}">
const $=(s)=>document.querySelector(s);let key='',all='0',last=0
const KIND={bug:'Problema',idea:'Ideia',lore:'Erro de lore',rights:'Direitos autorais'},MEDAL={lamp:'Lâmpada do Corredor',door:'Primeira Porta',watch:'Turno da Noite',year:'Um Ano de Luz'}
const WHY={wrong_key:'Chave errada.',too_many:'Muitas tentativas. Espere uma hora.',closed:'Esta parte ainda não está ligada: falta uma variável no painel da Cloudflare.',livepix:'O LivePix não respondeu como esperado.',no_such_codename:'Não existe conta com esse codinome.',name_changed:'A pessoa trocou o nome enquanto isso. Abra a lista de novo.'}
const say=(t)=>{$('#say').textContent=t}
const call=async(path,body)=>{const r=await fetch('/api/admin/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok){say((WHY[j.error]||'Não deu certo ('+r.status+').')+(j.livepix?' Código '+j.livepix+'.':''));throw 0}return j}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const btn=(text,run,cls)=>{const b=el('button',text,cls);b.onclick=async()=>{b.disabled=true;try{await run()}catch{}b.disabled=false};return b}
const when=(ms)=>new Date(ms).toLocaleString('pt-BR')
const cash=(n,c)=>{try{return n.toLocaleString('pt-BR',{style:'currency',currency:c})}catch{return n.toLocaleString('pt-BR',{minimumFractionDigits:2})+' '+c}}
async function reports(older){const j=await call('reports?all='+all+(older?'&before='+last:''));if(!older)$('#r').replaceChildren()
for(const r of j.reports){last=r.id;const a=el('article');a.append(el('b',(KIND[r.kind]||r.kind)+(r.place?' · '+r.place:'')),el('p',r.what));if(r.want)a.append(el('p',r.want));a.append(el('small',[when(r.at),r.path,r.device,r.lang].filter(Boolean).join(' · ')))
const b=el('div',undefined,'b');b.append(btn(r.seen?'Marcar como novo':'Já li',async()=>{await call('reports',{id:r.id,seen:!r.seen});a.remove()},'l'),btn('Apagar',async()=>{if(confirm('Apagar este relato para sempre?')){await call('reports',{id:r.id,erase:true});a.remove()}},'l'));a.append(b);$('#r').append(a)}
if(!older&&!j.reports.length)$('#r').append(el('p','Nada por aqui.'));$('#more').hidden=j.reports.length<50}
async function money(){const j=await call('donations');$('#n').replaceChildren();$('#d').replaceChildren()
if(!j.names.length)$('#n').append(el('p','Nenhum.'));for(const n of j.names){const a=el('article');a.append(el('b',n.name),el('p',n.codename));const b=el('div',undefined,'b');b.append(btn('Pode ir para a parede',async()=>{await call('donations',{codename:n.codename,name:n.name,ok:true});a.remove()}),btn('Recusar',async()=>{await call('donations',{codename:n.codename,name:n.name,ok:false});a.remove()},'l'));a.append(b);$('#n').append(a)}
if(!j.donations.length)$('#d').append(el('p','Nenhuma.'));for(const d of j.donations){const a=el('article');a.append(el('b',cash(d.amount/100,d.currency)+' · '+(MEDAL[d.medal]||d.medal)),el('p',when(d.at)+' · '+(d.kind==='subscription'?'assinatura':'doação')+' · '+(d.codename||'sem conta')+(d.removed?' · fora da parede':'')))
const b=el('div',undefined,'b'),i=el('input');i.placeholder='Codinome';i.setAttribute('aria-label','Codinome');i.value=d.codename||'';const m=el('select');m.setAttribute('aria-label','Medalha');for(const k in MEDAL){const o=el('option',MEDAL[k]);o.value=k;o.selected=k===d.medal;m.append(o)}
b.append(i,m,btn('Salvar',async()=>{await call('donations',{id:d.id,codename:i.value.trim()||null,medal:m.value});say('Salvo.')}),btn(d.removed?'Pôr de volta':'Tirar da parede',async()=>{await call('donations',{id:d.id,removed:!d.removed});await money()},'l'));a.append(b);$('#d').append(a)}}
$('#f').onsubmit=async(e)=>{e.preventDefault();key=$('#k').value.trim();say('Abrindo…');try{await reports();await money();$('#in').hidden=false;$('#f').hidden=true;$('#k').value='';say('')}catch{}}
$('#g').onsubmit=async(e)=>{e.preventDefault();$('#a').replaceChildren();say('');try{const r=await call('accounts',{codename:$('#c').value});const a=el('article');a.append(el('b',r.codename),el('p','Criada em '+when(r.created)+' · código da medalha: '+(r.code||'nunca pediu')+' · doações: '+r.gifts),btn('Apagar esta conta',async()=>{if(confirm('Apagar a conta '+r.codename+' para sempre?')){await call('accounts',{codename:r.codename,erase:true});a.remove();say('Conta apagada.')}}));$('#a').append(a)}catch{}}
document.querySelectorAll('[data-list]').forEach((b)=>b.onclick=()=>{all=b.dataset.list;reports().catch(()=>{})});$('#more').onclick=()=>reports(true).catch(()=>{})
document.querySelectorAll('[data-lp]').forEach((b)=>b.onclick=async()=>{b.disabled=true;say('Falando com o LivePix…');try{const j=await call('livepix',{action:b.dataset.lp});say(b.dataset.lp==='fetch'?(j.added+' doações novas.'+(j.odd?' '+j.odd+' vieram num formato que não reconheço.':'')):j.already?'O aviso já estava ligado.':'Aviso ligado.');await money()}catch{}b.disabled=false})
</script></body></html>`
