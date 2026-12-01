import './rebrand.js?v=20261119a';
import './quiz-status.js?v=20261119a';
export function enhanceSupervisor(){
 let queued=false;
 function render(){
  for(const n of document.querySelectorAll('.profile-label'))if(!n.dataset.supervisor){n.dataset.supervisor='1';n.replaceChildren(document.createTextNode('A minha conta'));}
  for(const n of document.querySelectorAll('.avatar'))if(n.textContent==='I')n.textContent='A';
  const greeting=document.querySelector('.welcome p');if(greeting&&greeting.textContent.startsWith('Olá, Ian.'))greeting.textContent=greeting.textContent.replace('Olá, Ian.','Olá.');
  const profile=document.querySelector('.topbar .profile');if(profile&&!profile.querySelector('[data-own-progress]')){const p=document.createElement('span');p.dataset.ownProgress='1';p.style.cssText='font-size:11px;color:#627464';p.textContent='Progresso próprio';profile.append(p);}
 }
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render();});}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 schedule();
}
