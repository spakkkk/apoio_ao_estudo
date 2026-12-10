const isAutoDone=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)&&(t-ev)>=2*86400000;};
function eventSummary(event,state){
 if(!Array.isArray(event?.lessonIds)||!Array.isArray(event?.quizIds))return null;
 const src=(event.progressKey&&state&&typeof state[event.progressKey]==='object')?state[event.progressKey]:(state||{});
 const lessonIds=[...new Set(event.lessonIds)],quizIds=[...new Set(event.quizIds)];
 const read=new Set(Array.isArray(src.read)?src.read:[]);
 const done=new Set((Array.isArray(src.history)?src.history:[]).filter(r=>!r.practice).map(r=>r.quizId));
 return {read:lessonIds.filter(id=>read.has(id)).length,total:lessonIds.length,quizzes:quizIds.filter(id=>done.has(id)).length,quizTotal:quizIds.length};
}
export function completionSummary(data,state,assessment=window.PA_CATALOG?.assessment){
 const seen=new Set();let assessments=0,closed=0,sections=0,sectionTotal=0,quizzes=0,quizTotal=0,pendingSections=0,pendingSectionTotal=0,pendingQuizzes=0,pendingQuizTotal=0,remainingSections=0,remainingQuizzes=0;
 for(const subject of data.subjects||[])for(const event of subject.events||[]){
  const key=subject.id+'/'+event.id;if(seen.has(key))continue;seen.add(key);assessments++;
  const done=state.topicChecks?.['assessment:'+key]===true||isAutoDone(event.date);if(done)closed++;
  const s=eventSummary(event,state)||(typeof assessment==='function'?assessment(subject.id,event.id,state):null);if(!s)continue;
  sections+=s.read;sectionTotal+=s.total;quizzes+=s.quizzes;quizTotal+=s.quizTotal;
  if(!done){pendingSections+=s.read;pendingSectionTotal+=s.total;pendingQuizzes+=s.quizzes;pendingQuizTotal+=s.quizTotal;remainingSections+=Math.max(0,s.total-s.read);remainingQuizzes+=Math.max(0,s.quizTotal-s.quizzes);}
 }
 return {assessments,closed,allClosed:assessments>0&&closed===assessments,sections,sectionTotal,quizzes,quizTotal,pendingSections,pendingSectionTotal,pendingQuizzes,pendingQuizTotal,remainingSections,remainingQuizzes};
}
export function completionLabels(s,owner=''){
 const who=owner?' do '+owner:'';
 if(!s)return [['—','A carregar matérias'+who+'…'],['—','A carregar quizzes'+who+'…']];
 if(!s.assessments)return [['Sem matérias','Ainda sem avaliações publicadas'],['0/0','Ainda sem quizzes publicados']];
 return [
  [s.allClosed?'Matérias'+who+' concluídas':s.pendingSections+'/'+s.pendingSectionTotal,s.allClosed?'Sem secções pendentes':'Secções revistas'+who+(s.remainingSections?' · Faltam '+s.remainingSections:' · Tudo revisto')],
  [s.allClosed?'Quizzes'+who+' concluídos':s.pendingQuizzes+'/'+s.pendingQuizTotal,s.allClosed?'Sem quizzes pendentes':'Quizzes realizados'+who+(s.remainingQuizzes?' · Faltam '+s.remainingQuizzes:' · Tudo concluído')]
 ];
}
export function renderCompletionStats(cards,summary,owner=''){
 const labels=completionLabels(summary,owner);
 cards.forEach((card,i)=>{
  if(!card)return;
  card.setAttribute('aria-busy',String(!summary));
  for(const [selector,value] of [['strong',labels[i][0]],['small',labels[i][1]]]){
   const n=card.querySelector(selector);if(n&&n.textContent!==value)n.textContent=value;
  }
 });
}
