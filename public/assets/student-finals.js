import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
const PERIODS=['1.º Período','2.º Período','3.º Período'];
const SHORT_P={'1.º Período':'1.º P.','2.º Período':'2.º P.','3.º Período':'3.º P.'};
const PREVIEW_KEY='pa_preview_as_ian';

const app=getApps().length?getApp():initializeApp(cfg);
const auth=getAuth(app);
const db=getFirestore(app);

let finalsMap={};
let goalsMap={};
let unsub=null;
let scheduled=false;
let currentUid=null;

function injectStyles(){
  if(document.getElementById('student-finals-css'))return;
  const st=document.createElement('style');
  st.id='student-finals-css';
  st.textContent=`
    body[data-page="home"] .subject.has-split-grade{
      display:grid !important;
      grid-template-columns:minmax(0,2fr) minmax(96px,1fr);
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
      padding:14px 10px;
      background:rgba(0,0,0,.18);
      border-left:1px solid rgba(255,255,255,.22);
      color:#fff;
      font-variant-numeric:tabular-nums;
      gap:4px;
    }
    body[data-page="home"] .subj-grade-period{
      font-size:.68rem;
      font-weight:700;
      letter-spacing:.08em;
      text-transform:uppercase;
      opacity:.85;
    }
    body[data-page="home"] .subj-grade-val{
      font-size:2.1rem;
      font-weight:800;
      line-height:1.05;
      letter-spacing:-.02em;
    }
    body[data-page="home"] .subj-grade-goal{
      margin-top:4px;
      font-size:.74rem;
      font-weight:700;
      padding:3px 8px;
      border-radius:999px;
      background:rgba(255,255,255,.18);
      color:#fff;
      white-space:nowrap;
    }
    body[data-page="home"] .subj-grade-col.tone-ok .subj-grade-val{color:#bbf7d0;}
    body[data-page="home"] .subj-grade-col.tone-mid .subj-grade-val{color:#fde68a;}
    body[data-page="home"] .subj-grade-col.tone-low .subj-grade-val{color:#fecaca;}
    #ian-preview-bar{
      display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;
      padding:8px 16px;background:#1e3a8a;color:#fff;font-size:.86rem;font-weight:600;
    }
    #ian-preview-bar a,#ian-preview-bar button{
      background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.32);
      border-radius:999px;padding:4px 12px;font-size:.8rem;font-weight:700;cursor:pointer;text-decoration:none;
    }
    #ian-preview-bar a:hover,#ian-preview-bar button:hover{background:rgba(255,255,255,.28);}
    #btn-preview-ian{
      background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;
      padding:5px 12px;font-size:.82rem;font-weight:700;cursor:pointer;
    }
    #btn-preview-ian:hover{background:#dbeafe;}
  `;
  document.head.append(st);
}

function gradeTone(n){
  if(n>=14)return {bg:'#ecfdf5',fg:'#166534',bd:'#bbf7d0',cls:'tone-ok'};
  if(n>=10)return {bg:'#fffbeb',fg:'#92400e',bd:'#fde68a',cls:'tone-mid'};
  return {bg:'#fef2f2',fg:'#991b1b',bd:'#fecaca',cls:'tone-low'};
}

function fmtNum(n){
  return Number.isInteger(n)?String(n):n.toFixed(1);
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

function renderNotasFinals(){
  const host=document.getElementById('ian-grades-app');
  if(!host)return;
  const subs=subjectList();
  host.querySelectorAll('.ac-grade-card').forEach(card=>{
    const title=(card.querySelector('h3')?.textContent||'').trim();
    const sub=subs.find(s=>s.name===title);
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
      el.innerHTML=`<div style="font-size:.66rem;letter-spacing:.06em;text-transform:uppercase;opacity:.8;">FINAL</div><div style="font-size:1.05rem;font-weight:800;line-height:1.15;">${fmtNum(fVal)}</div>${diffHtml}`;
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

    // Remove legacy pill if any
    card.querySelector('.home-final-pill')?.remove();

    let latestPeriod=null;
    let latestVal=null;
    for(let i=PERIODS.length-1;i>=0;i--){
      const p=PERIODS[i];
      const v=finalsMap[sub.id+'|'+p];
      if(v!==undefined&&v!==null&&Number.isFinite(Number(v))){
        latestPeriod=p;
        latestVal=Number(v);
        break;
      }
    }
    const pIdx=latestPeriod?PERIODS.indexOf(latestPeriod):0;
    const nextPeriod=latestPeriod?(pIdx<PERIODS.length-1?PERIODS[pIdx+1]:null):'2.º Período';
    const nextGoalRaw=nextPeriod?goalsMap[sub.id+'|'+nextPeriod]:null;
    const nextGoal=nextGoalRaw!==undefined&&nextGoalRaw!==null&&Number.isFinite(Number(nextGoalRaw))?Number(nextGoalRaw):null;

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
    gradeCol.classList.remove('tone-ok','tone-mid','tone-low');
    if(latestVal!==null){
      gradeCol.classList.add(gradeTone(latestVal).cls);
      const goalHtml=nextGoal!==null?`<span class="subj-grade-goal">Obj. ${SHORT_P[nextPeriod]}: ${fmtNum(nextGoal)}</span>`:'';
      gradeCol.innerHTML=`<span class="subj-grade-period">${SHORT_P[latestPeriod]}</span><strong class="subj-grade-val">${fmtNum(latestVal)}</strong>${goalHtml}`;
    }else{
      const goalHtml=nextGoal!==null?`<span class="subj-grade-goal">Obj. ${SHORT_P[nextPeriod]}: ${fmtNum(nextGoal)}</span>`:'';
      gradeCol.innerHTML=`<span class="subj-grade-period">1.º P.</span><strong class="subj-grade-val">—</strong>${goalHtml}`;
    }
  });
}

function renderPreviewControls(){
  injectStyles();
  const isSup=currentUid===SUPERVISOR;
  const active=isSup&&sessionStorage.getItem(PREVIEW_KEY)==='1';

  let bar=document.getElementById('ian-preview-bar');
  if(active){
    if(!bar){
      bar=document.createElement('div');
      bar.id='ian-preview-bar';
      bar.innerHTML=`<span>👁️ Pré-visualização da conta do Ian (apenas leitura)</span><a href="./index.html">Início (Ian)</a><a href="./notas.html">As minhas notas (Ian)</a><button type="button" id="exit-preview-ian">✕ Sair da vista do Ian</button>`;
      document.body.prepend(bar);
      bar.querySelector('#exit-preview-ian').onclick=()=>{
        sessionStorage.removeItem(PREVIEW_KEY);
        renderPreviewControls();
      };
    }
  }else if(bar){
    bar.remove();
  }

  let btn=document.getElementById('btn-preview-ian');
  if(isSup&&!active){
    const anchor=document.getElementById('sair')||document.querySelector('.topbar');
    if(anchor&&!btn){
      btn=document.createElement('button');
      btn.id='btn-preview-ian';
      btn.type='button';
      btn.textContent='👁️ Ver como Ian';
      btn.onclick=()=>{
        sessionStorage.setItem(PREVIEW_KEY,'1');
        renderPreviewControls();
      };
      if(anchor.id==='sair')anchor.parentElement.insertBefore(btn,anchor);
      else anchor.append(btn);
    }
  }else if(btn){
    btn.remove();
  }
}

function renderAll(){
  renderNotasFinals();
  renderHomeFinals();
  renderPreviewControls();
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
  currentUid=user?user.uid:null;
  if(!user){renderPreviewControls();return;}
  unsub=onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),snap=>{
    if(snap.exists()){
      const raw=snap.data();
      let state={};
      try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
      const pg=state.parentGrades||{};
      finalsMap=pg.finals&&typeof pg.finals==='object'?pg.finals:{};
      goalsMap=pg.goals&&typeof pg.goals==='object'?pg.goals:{};
    }else{
      finalsMap={};
      goalsMap={};
    }
    schedule();
  });
});
