const options=['Material','Länge','Verschluss'];['Wolle / Baumwolle','24 cm / 18 cm','Druckknopf / Reißverschluss'].forEach(pair=>{const label=document.createElement('label');label.textContent=pair;const select=document.createElement('select');['Kriterium wählen','Verschluss','Material','Länge'].forEach(v=>select.add(new Option(v,v)));label.append(select);document.querySelector('#pairs').append(label)});
document.querySelector('#check').onclick=()=>{const fields=[...document.querySelectorAll('#pairs select')];const misses=fields.flatMap((f,i)=>f.value===options[i]?[]:[i+1]);document.querySelector('#feedback').textContent=misses.length?'Prüfe noch einmal Paar '+misses.join(', ')+'.':'Alle drei Kriterien passen.'};
for(let i=1;i<=4;i++){const tr=document.querySelector('#plan').insertRow();['Kriterium','Wiese','Welle'].forEach(key=>{const inp=document.createElement('input');inp.dataset.save=key+i;inp.setAttribute('aria-label',key+' Zeile '+i);tr.insertCell().append(inp)})}
document.querySelectorAll('[data-save]').forEach(field=>{const key='de7-plan-021226-'+field.dataset.save;try{field.value=localStorage.getItem(key)||''}catch{}field.oninput=()=>{try{localStorage.setItem(key,field.value)}catch{}}});

const slides=[...document.querySelectorAll('.slide')];
const controls=document.querySelector('#controls'),start=document.querySelector('#present');
let index=0,active=false,usedFullscreen=false;
function show(i){index=Math.max(0,Math.min(i,slides.length-1));slides.forEach((s,j)=>{s.hidden=j!==index;if(j===index)s.scrollTop=0});document.querySelector('#count').textContent=(index+1)+' / '+slides.length;document.querySelector('#prev').disabled=index===0;document.querySelector('#next').disabled=index===slides.length-1}
function stop(){if(!active)return;active=false;document.body.classList.remove('presenting');controls.hidden=true;slides.forEach(s=>s.hidden=false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});usedFullscreen=false;start.focus()}
start.onclick=()=>{active=true;document.body.classList.add('presenting');controls.hidden=false;show(0);document.querySelector('#next').focus();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
document.querySelector('#prev').onclick=()=>show(index-1);document.querySelector('#next').onclick=()=>show(index+1);document.querySelector('#exit').onclick=stop;
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)usedFullscreen=true;else if(usedFullscreen)stop()});
document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){stop();return}if(e.target.matches('input,textarea,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}});
