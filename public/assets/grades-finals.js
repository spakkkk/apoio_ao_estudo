import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
const app=getApps().length?getApp():initializeApp(cfg);
const auth=getAuth(app);
const db=getFirestore(app);

let finalsMap={};
let unsub=null;
let scheduled=false;

async function saveFinal(gKey,rawVal){
  const st=document.getElementById('grades-status');
  const nextFinals={...finalsMap};
  if(!rawVal){
    delete nextFinals[gKey];
  }else{
    const n=Number(String(rawVal).replace(',','.'));
    if(!Number.isFinite(n)||n<0||n>20)return false;
    nextFinals[gKey]=Math.round(n*10)/10;
  }
  finalsMap=nextFinals;
  if(st)st.textContent='A guardar nota final na nuvem…';
  const ref=doc(db,'users',SUPERVISOR,'progresso','portal');
  try{
    await runTransaction(db,async tx=>{
      const snap=await tx.get(ref);
      const raw=snap.exists()?snap.data():{};
      let state={read:[],plan:[],history:[],drafts:{}};
      try{
        const parsed=typeof raw.state==='string'?JSON.parse(raw.state):raw.state;
        if(parsed&&typeof parsed==='object')state=parsed;
      }catch{}
      const pg=state.parentGrades&&typeof state.parentGrades==='object'?state.parentGrades:{};
      state.parentGrades={...pg,finals:finalsMap};
      const nextRev=(Number(raw.revision)||0)+1;
      tx.set(ref,{schema:1,revision:nextRev,state:JSON.stringify(state),updatedAt:serverTimestamp()});
    });
    if(st)st.textContent='Notas finais e objetivos sincronizados com a nuvem.';
    return true;
  }catch(e){
    if(st)st.textContent='Erro ao guardar nota final: '+e.message;
    return false;
  }
}

function decoratePeriodBoxes(){
  const host=document.getElementById('grades-app');
  if(!host)return;
  const boxes=host.querySelectorAll('.ac-grade-period');
  boxes.forEach(box=>{
    const goalInp=box.querySelector('[data-goal-key]');
    if(!goalInp)return;
    const gKey=goalInp.dataset.goalKey;
    const strongText=(box.querySelector('strong')?.textContent||'').trim().replace(',','.');
    const prevVal=/^\d+(\.\d+)?$/.test(strongText)?Number(strongText):null;
    const fVal=Number.isFinite(Number(finalsMap[gKey]))?Number(finalsMap[gKey]):null;

    let row=box.querySelector('.ac-final-row');
    if(!row){
      row=document.createElement('div');
      row.className='ac-goal-row ac-final-row';
      row.style.marginTop='4px';
      const inp=document.createElement('input');
      inp.type='number';
      inp.min='0';
      inp.max='20';
      inp.step='0.5';
      inp.className='ac-goal-input ac-final-input';
      inp.dataset.finalKey=gKey;
      inp.placeholder='Final';
      inp.title='Nota final de pauta (0 a 20)';
      inp.onchange=async()=>{
        const ok=await saveFinal(gKey,inp.value.trim());
        if(!ok)inp.value=fVal!==null?String(fVal):'';
        schedule();
      };
      const diffEl=document.createElement('small');
      diffEl.className='ac-final-diff';
      row.append(inp,diffEl);
      box.append(row);
    }

    const inp=row.querySelector('.ac-final-input');
    const diffEl=row.querySelector('.ac-final-diff');
    if(document.activeElement!==inp){
      const expected=fVal!==null?String(fVal):'';
      if(inp.value!==expected)inp.value=expected;
    }
    if(fVal!==null&&prevVal!==null){
      const diff=Math.round((fVal-prevVal)*10)/10;
      const sign=diff>0?'+':'';
      diffEl.textContent=diff>=0?`✓ ${sign}${diff.toFixed(1)} vs prev.`:`${diff.toFixed(1)} vs prev.`;
      diffEl.className='ac-final-diff '+(diff>=0?'ac-goal-ok':'ac-goal-low');
      diffEl.title=`Final (${fVal.toFixed(1)}) vs Previsão (${prevVal.toFixed(1)})`;
    }else if(fVal!==null){
      diffEl.textContent='Final registada';
      diffEl.className='ac-final-diff muted';
    }else{
      diffEl.textContent='';
      diffEl.className='ac-final-diff';
    }
  });
}

function schedule(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;decoratePeriodBoxes();});
}

const obs=new MutationObserver(schedule);
const host=document.getElementById('grades-app');
if(host)obs.observe(host,{childList:true,subtree:true});

onAuthStateChanged(auth,user=>{
  unsub?.();unsub=null;
  if(!user||user.uid!==SUPERVISOR)return;
  unsub=onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),snap=>{
    if(snap.exists()){
      const raw=snap.data();
      let state={};
      try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
      const f=state.parentGrades?.finals;
      finalsMap=f&&typeof f==='object'?f:{};
    }else{
      finalsMap={};
    }
    schedule();
  });
});
