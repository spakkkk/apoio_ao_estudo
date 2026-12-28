import {enhanceDashboard} from "./dashboard.js?v=20261209l";
import {createAccountBar,enhancePortal} from "./portal-ui.js";
import {createJournal} from "./activity-journal.js";
import {enhanceSupervisor} from "./supervisor-ui.js?v=20261209l";
import {initUnifiedNavAndResults} from "./unified-nav-results.js?v=20261209l";
import {initializeApp,getApps,getApp} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import {getAuth,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import {getFirestore,doc,getDocFromServer,runTransaction,serverTimestamp} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const config={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const IAN_UID="e8qdr6yFCXYkZco5QZafsswdRkZ2";
const SUPERVISOR_UID="6X1jNaIZgMNO6CgkMXndkAHiB1m1";
const SIM_KEY="pa_sim_ian";
const root=new URL("../",import.meta.url),blank=()=>({read:[],plan:[],history:[],drafts:{}});
function validate(s){if(!s||!Array.isArray(s.read)||!Array.isArray(s.plan)||!Array.isArray(s.history)||!s.drafts||typeof s.drafts!=="object"||Array.isArray(s.drafts))return blank();return s;}

export function start(){
  if(!window.__PA_CLOUD_BOOT__)window.__PA_CLOUD_BOOT__=_start();
  return window.__PA_CLOUD_BOOT__;
}

async function _start(){
  const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app),db=getFirestore(app);
  const user=await new Promise((resolve,reject)=>{const unsub=onAuthStateChanged(auth,u=>{unsub();resolve(u);},reject);});
  if(!user){location.replace(new URL("login.html",root));await new Promise(()=>{});}

  const realSupervisor=user.uid===SUPERVISOR_UID;
  const simIan=realSupervisor&&sessionStorage.getItem(SIM_KEY)==="1";
  const supervisor=realSupervisor&&!simIan;
  const effectiveUid=simIan?IAN_UID:user.uid;
  const key=simIan?"ian-study-portal-v1:sim-ian":"ian-study-portal-v1:"+user.uid;
  const pendingKey=key+":pending";
  const reference=doc(db,"users",effectiveUid,"progresso","portal");
  localStorage.removeItem(pendingKey);

  let pending=null,running=null,timeout=null,journal=null,currentState=blank();
  document.querySelectorAll('[data-pa-account-bar]').forEach(n=>n.remove());
  const {bar,message,button}=createAccountBar();
  bar.dataset.paAccountBar='1';

  if(realSupervisor){
    if(simIan){
      bar.style.background="#1e3a8a";
      bar.style.color="#fff";
      button("Sair da simulação do Ian",()=>{
        sessionStorage.removeItem(SIM_KEY);
        localStorage.removeItem("ian-study-portal-v1:sim-ian");
        location.reload();
      });
    }else{
      button("Simular conta do Ian",()=>{
        sessionStorage.setItem(SIM_KEY,"1");
        location.reload();
      });
    }
  }

  if(!simIan){
    button("Sincronizar",()=>flush().catch(e=>message("Erro ao guardar: "+e.message)));
  }
  button("Terminar sessão",async()=>{
    try{
      sessionStorage.removeItem(SIM_KEY);
      localStorage.removeItem("ian-study-portal-v1:sim-ian");
      if(!simIan)await flush();
      await signOut(auth);
    }catch(e){alert("A sessão não foi terminada: "+e.message);}
  });
  document.body.prepend(bar);
  const oldExit=document.getElementById("sair");
  if(oldExit){const legacyBar=oldExit.closest('[aria-label="Sessão do utilizador"]');if(legacyBar)legacyBar.remove();else oldExit.hidden=true;}

  function queue(state){
    currentState=validate(state);
    localStorage.setItem(key,JSON.stringify(currentState));
    if(simIan){
      message("Simulação da conta do Ian (sem registo na nuvem).");
      return;
    }
    journal?.capture(currentState);
    pending=JSON.stringify(currentState);
    message("A guardar na nuvem…");
    clearTimeout(timeout);
    timeout=setTimeout(()=>flush().catch(()=>{}),250);
  }

  async function flush(){
    if(simIan)return;
    clearTimeout(timeout);
    if(running){await running;if(pending)return flush();return;}
    if(!pending)return;
    const payload=pending,batch=journal?.pending()||[];
    message("A guardar na nuvem…");
    running=(async()=>{
      try{
        await runTransaction(db,async tx=>{
          const snap=await tx.get(reference);
          const remoteRev=snap.exists()?(snap.data().revision||0):0;
          const nextRev=remoteRev+1;
          tx.set(reference,{schema:1,revision:nextRev,state:payload,updatedAt:serverTimestamp()});
          if(batch.length)tx.set(doc(db,"users",user.uid,"activity",String(nextRev)),{schema:1,revision:nextRev,events:batch,savedAt:serverTimestamp()});
        });
        journal?.acknowledge(batch);
        if(pending===payload){pending=null;message("Guardado na nuvem.");}
      }catch(e){
        message("Sem ligação — a tentar novamente…");
        throw e;
      }finally{running=null;}
    })();
    await running;
    if(pending)return flush();
  }

  message(simIan?"A carregar simulação do Ian…":"A carregar da nuvem…");
  let snapshot;
  try{snapshot=await getDocFromServer(reference);}catch(e){
    if(realSupervisor&&e.code==="permission-denied")throw Error("Sem permissão no Firestore para a conta de acompanhamento.");
    throw e;
  }
  currentState=snapshot.exists()?validate(JSON.parse(snapshot.data().state)):blank();
  localStorage.setItem(key,JSON.stringify(currentState));
  if(simIan){
    message("Simulação da conta do Ian (sem registo na nuvem).");
  }else{
    journal=createJournal(key,currentState);
    journal.visit();
    queue(currentState);
    await flush().catch(()=>{});
  }

  window.addEventListener("online",()=>flush().catch(()=>{}));
  onAuthStateChanged(auth,u=>{if(!u||u.uid!==user.uid)location.replace(new URL("login.html",root));});
  document.addEventListener("click",e=>{
    const a=e.target.closest("a[href]");
    if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
    const dest=new URL(a.href,location.href);
    if(dest.origin!==location.origin||dest.pathname===location.pathname)return;
    if(!simIan&&(pending||running)){e.preventDefault();flush().finally(()=>location.assign(dest.href));}
  },true);

  const getState=()=>{try{return JSON.parse(localStorage.getItem(key)||"null")||currentState;}catch{return currentState;}};
  const api={key,queue,flush,supervisor,simIan,getState};
  window.IanCloud=api;
  enhancePortal(api,bar);
  enhanceDashboard(api);
  if(supervisor)enhanceSupervisor();
  initUnifiedNavAndResults();
  window.dispatchEvent(new Event("ian-study-ready"));
  return api;
}
