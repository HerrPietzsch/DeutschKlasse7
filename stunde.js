const slides=[...document.querySelectorAll('.slide')];
const controls=document.querySelector('#controls'),start=document.querySelector('#present');
let index=0,active=false,usedFullscreen=false;
function show(i){index=Math.max(0,Math.min(i,slides.length-1));slides.forEach((s,j)=>{s.hidden=j!==index;if(j===index)s.scrollTop=0});document.querySelector('#count').textContent=(index+1)+' / '+slides.length;document.querySelector('#prev').disabled=index===0;document.querySelector('#next').disabled=index===slides.length-1}
function stop(){if(!active)return;active=false;document.body.classList.remove('presenting');controls.hidden=true;slides.forEach(s=>s.hidden=false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});usedFullscreen=false;start.focus()}
start.onclick=()=>{active=true;document.body.classList.add('presenting');controls.hidden=false;show(0);document.querySelector('#next').focus();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
document.querySelector('#prev').onclick=()=>show(index-1);document.querySelector('#next').onclick=()=>show(index+1);document.querySelector('#exit').onclick=stop;
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)usedFullscreen=true;else if(usedFullscreen)stop()});
document.addEventListener('keydown',e=>{if(!active||document.querySelector('#material').open)return;if(e.key==='Escape'){stop();return}if(e.target.matches('input,textarea,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}});

const material=document.querySelector('#material');
document.querySelectorAll('.material-open').forEach(button=>button.onclick=()=>material.showModal());
document.querySelector('#back-material').onclick=()=>material.close();