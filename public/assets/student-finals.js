import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
const PERIODS=['1.º Período','2.º Período','3.º Período'];
const SHORT_P={'1.º Período':'1.º P.','2.º Período':'2.º P.','3.º Período':'3.º P.'};

const app=getApps().length?getApp():initializeApp(cfg);
const auth=getAuth(app);
const db=getFirestore(app);

let finalsMap={};
let goalsMap={};
let entriesList=[];
let unsub=null;
let scheduled=false;

function injectStyles(){
  if(document.getElementById('student-finals-css'))return;
  const st=document.createElement('style');
  st.id='student-finals-css';
  st.textContent=`
    body[data-page="home"] .subject.has-split-grade{
      display:grid !important;
      grid-template-columns:minmax(0,2fr) minmax(118px,1fr);
      gap:0;
      padding:0 !important;
      overflow:hidden;
    }
    body[data-page="home"] .subject.has-split-grade .subj-main-col{
      display:flex;
      flex-direction:column;
      justify-content:space-between;
      padding:18px 16px 18px 20px;
      min-width:0;
    }
    body[data-page="home"] .subject.has-split-grade .subj-grade-col{
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      text-align:center;
      padding:12px 10px;
      background:rgba(0,0,0,.22);
      border-left:1px solid rgba(255,255,255,.22);
      color:#fff;
      font-variant-numeric:tabular-nums;
      gap:3px;
    }
    body[data-page="home"] .subj-obj-lbl{
      font-size:.66rem;
      font-weight:800;
      letter-spacing:.08em;
      text-transform:uppercase;
      opacity:.88;
    }
    body[data-page="home"] .subj-obj-val{
      font-size:2.15rem;
      font-weight:900;
      line-height:1;
      letter-spacing:-.02em;
      color:#fff;
      margin-bottom:4px;
    }
    body[data-page="home"] .subj-metrics{
      width:100%;
      display:flex;
      flex-direction:column;
      gap:3px;
      padding-top:6px;
      border-top:1px solid rgba(255,255,255,.2);
      font-size:.72rem;
      line-height:1.25;
    }
    body[data-page="home"] .subj-m-row{
      display:flex;
      justify-content:space-between;
      gap:6px;
      white-space:nowrap;
    }
    body[data-page="home"] .subj-m-row span{opacity:.82;}
    body[data-page="home"] .subj-m-row strong{font-weight:800;}
    body[data-page="home"] .subj-m-need{
      margin-top:3px;
      padding:3px 7px;
      border-radius:999px;
      background:rgba(255,255,255,.18);
      font-size:.72rem;
      font-weight:800;
    }
    body[data-page="home"] .subj-m-need.ok{background:rgba(187,247,208,.26);color:#bbf7d0;}
    body[data-page="home"] .subj-m-need.warn{background:rgba(253,230,138,.25);color:#fde68a;}
    body[data-page="home"] .subj-m-need.high{background:rgba(254,202,202,.25);color:#fecaca;}
  `;
  document.head.append(st);
}

function gradeTone(n){
  if(n>=14)return {bg:'#ecfdf5',fg:'#166534',bd:'#bbf7d0'};
  if(n>=10)return {bg:'#fffbeb',fg:'#92400e',bd:'#fde68a'};
  return {bg:'#fef2f2',fg:'#991b1b',bd:'#fecaca'};
}

function fmtNum(n){
  return Number.isInteger(n)?String(n):n.toFixed(1);
}

function weightedStats(list){
  let sum=0,wSum=0;
  for(const item of list){
    const score=Number(item.score);
    const w=Number(item.weight);
    const weight=Number.isFinite(w)&&w>0?w:1;
    if(Number.isFinite(score)){sum+=score*weight;wSum+=weight;}
  }
  return {avg:wSum>0?sum/wSum:null,sum,wSum,count:list.length};
}

function subjectList(){
  return window.PORTAL_DATA?.subjects||[
    {id:'geografia-a',name:'Geografia A'},
    {id:'matematica-a',name:'Matemática A'},
    {id:'economia-a',name:'Economia A'},
    {id:'portugues',name:'Português'},
    {id:'ingles',name:'Inglês'},
    {id:'filosofia',name:'Filosofia'}
  ];
}

function activePeriodFor(subId){
  if(finalsMap[subId+'|2.º Período']!==undefined&&finalsMap[subId+'|2.º Período']!==null)return '3.º Período';
  if(finalsMap[subId+'|1.º Período']!==undefined&&finalsMap[subId+'|1.º Período']!==null)return '2.º Período';
  return '1.º Período';
}

function renderNotasFinals(){
  const host=document.getElementById('ian-grades-app');
  if(!host)return;
  const subs=subjectList();
  host.querySelectorAll('.ac-grade-card').forEach(card=>{
    const h3=card.querySelector('h3');
    const title=(h3?.querySelector('span')?.textContent||h3?.textContent||'').trim();
    const sub=subs.find(s=>title===s.name||title.startsWith(s.name));
    if(!sub)return;
    const boxes=card.querySelectorAll('.ac-grade-period');
    boxes.forEach((box,idx)=>{
      const period=PERIODS[idx];
      if(!period)return;
      const gKey=sub.id+'|'+period;
      const rawF=finalsMap[gKey];
      const fVal=rawF!==undefined&&rawF!==null&&Number.isFinite(Number(rawF))?Number(rawF):null;
      let el=box.querySelector('.ac-ian-final-box');
      if(fVal===null){
        if(el)el.remove();
        return;
      }
      const strongText=(box.querySelector('strong')?.textContent||'').trim().replace(',','.');
      const prevVal=/^\d+(\.\d+)?$/.test(strongText)?Number(strongText):null;
      const tone=gradeTone(fVal);
      if(!el){
        el=document.createElement('div');
        el.className='ac-ian-final-box';
        el.style.cssText='margin-top:8px;padding:6px 8px;border-radius:8px;border:1px solid;text-align:center;font-variant-numeric:tabular-nums;';
        box.append(el);
      }
      el.style.background=tone.bg;
      el.style.borderColor=tone.bd;
      el.style.color=tone.fg;
      let diffHtml='';
      if(prevVal!==null){
        const diff=Math.round((fVal-prevVal)*10)/10;
        const sign=diff>0?'+':'';
        const label=diff>=0?`✓ ${sign}${diff.toFixed(1)} vs prev.`:`${diff.toFixed(1)} vs prev.`;
        diffHtml=`<div style="font-size:.72rem;font-weight:600;margin-top:2px;opacity:.92;">${label}</div>`;
      }
      el.innerHTML=`<div style="font-size:.66rem;letter-spacing:.06em;text-transform:uppercase;opacity:.8;">NOTA FINAL</div><div style="font-size:1.1rem;font-weight:800;line-height:1.15;">${fmtNum(fVal)}</div>${diffHtml}`;
    });
  });
}

function renderHomeFinals(){
  if(document.body.dataset.page!=='home')return;
  injectStyles();
  const subs=subjectList();
  document.querySelectorAll('.subject').forEach(card=>{
    const title=(card.querySelector('h3')?.textContent||'').trim();
    const href=card.getAttribute('href')||'';
    const sub=subs.find(s=>s.name===title||(href&&(href.includes('/'+s.id+'/')||href.endsWith('/'+s.id))));
    if(!sub)return;

    card.querySelector('.home-final-pill')?.remove();

    const curP=activePeriodFor(sub.id);
    const shortCur=SHORT_P[curP];
    const goalRaw=goalsMap[sub.id+'|'+curP];
    const goal=goalRaw!==undefined&&goalRaw!==null&&Number.isFinite(Number(goalRaw))?Number(goalRaw):null;

    const pEntries=entriesList
      .filter(e=>e.subject===sub.id&&e.period===curP)
      .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const lastTest=pEntries.length&&Number.isFinite(Number(pEntries[0].score))?Number(pEntries[0].score):null;
    const stats=weightedStats(pEntries);

    const prevFinalRaw=curP==='2.º Período'?finalsMap[sub.id+'|1.º Período']:curP==='3.º Período'?finalsMap[sub.id+'|2.º Período']:null;
    const prevFinal=prevFinalRaw!==undefined&&prevFinalRaw!==null&&Number.isFinite(Number(prevFinalRaw))?Number(prevFinalRaw):null;

    let needText='—';
    let needCls='';
    if(goal!==null){
      if(stats.avg===null){
        needText=`Precisa: ${fmtNum(goal)}`;
        needCls='warn';
      }else if(stats.avg>=goal){
        needText='✓ No alvo';
        needCls='ok';
      }else{
        const nextW=stats.wSum/Math.max(1,stats.count);
        const needed=(goal*(stats.wSum+nextW)-stats.sum)/nextW;
        if(needed>20){
          needText='Precisa: >20';
          needCls='high';
        }else{
          needText=`Precisa: ${needed.toFixed(1)}`;
          needCls=needed>=16?'high':'warn';
        }
      }
    }

    if(!card.classList.contains('has-split-grade')){
      const mainCol=document.createElement('div');
      mainCol.className='subj-main-col';
      while(card.firstChild)mainCol.append(card.firstChild);
      const gradeCol=document.createElement('div');
      gradeCol.className='subj-grade-col';
      card.append(mainCol,gradeCol);
      card.classList.add('has-split-grade');
    }

    const gradeCol=card.querySelector('.subj-grade-col');
    const prevLabel=stats.avg!==null?'Previsão':(prevFinal!==null?(curP==='2.º Período'?'1.º P.':'2.º P.'):'Previsão');
    const prevValStr=stats.avg!==null?stats.avg.toFixed(1):(prevFinal!==null?fmtNum(prevFinal):'—');

    gradeCol.innerHTML=`
      <span class="subj-obj-lbl">OBJ. ${shortCur}</span>
      <strong class="subj-obj-val">${goal!==null?fmtNum(goal):'—'}</strong>
      <div class="subj-metrics">
        <div class="subj-m-row"><span>Últ. teste</span><strong>${lastTest!==null?fmtNum(lastTest):'—'}</strong></div>
        <div class="subj-m-row"><span>${prevLabel}</span><strong>${prevValStr}</strong></div>
      </div>
      <span class="subj-m-need ${needCls}">${needText}</span>
    `;
  });
}

function renderAll(){
  renderNotasFinals();
  renderHomeFinals();
}

function schedule(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;renderAll();});
}

const obs=new MutationObserver(schedule);
const target=document.getElementById('ian-grades-app')||document.getElementById('app');
if(target)obs.observe(target,{childList:true,subtree:true});

onAuthStateChanged(auth,user=>{
  unsub?.();unsub=null;
  if(!user)return;
  unsub=onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),snap=>{
    if(snap.exists()){
      const raw=snap.data();
      let state={};
      try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
      const pg=state.parentGrades||{};
      finalsMap=pg.finals&&typeof pg.finals==='object'?pg.finals:{};
      goalsMap=pg.goals&&typeof pg.goals==='object'?pg.goals:{};
      entriesList=Array.isArray(pg.entries)?pg.entries:[];
    }else{
      finalsMap={};
      goalsMap={};
      entriesList=[];
    }
    schedule();
  });
});
