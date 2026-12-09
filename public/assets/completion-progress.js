const isAutoDone=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)&&(t-ev)>=2*86400000;};
export function completionSummary(data,state,assessment=window.PA_CATALOG.assessment){
 const seen=new Set();let assessments=0,closed=0,sections=0,sectionTotal=0,quizzes=0,quizTotal=0,pendingSections=0,pendingSectionTotal=0,pendingQuizzes=0,pendingQuizTotal=0,remainingSections=0,remainingQuizzes=0;
 for(const subject of data.subjects||[])for(const event of subject.events||[]){const key=subject.id+'/'+event.id;if(seen.has(key))continue;seen.add(key);assessments++;const done=state.topicChecks?.['assessment:'+key]===true||isAutoDone(event.date);if(done)closed++;const s=assessment(subject.id,event.id,state);if(!s)continue;sections+=s.read;sectionTotal+=s.total;quizzes+=s.quizzes;quizTotal+=s.quizTotal;if(!done){pendingSections+=s.read;pendingSectionTotal+=s.total;pendingQuizzes+=s.quizzes;pendingQuizTotal+=s.quizTotal;remainingSections+=Math.max(0,s.total-s.read);remainingQuizzes+=Math.max(0,s.quizTotal-s.quizzes);}}
 return {assessments,closed,allClosed:assessments>0&&closed===assessments,sections,sectionTotal,quizzes,quizTotal,pendingSections,pendingSectionTotal,pendingQuizzes,pendingQuizTotal,remainingSections,remainingQuizzes};
}
export function completionLabels(s,owner=''){
 const who=owner?' do '+owner:'';
 if(!s)return [['—','A carregar matérias'+who+'…'],['—','A carregar quizzes'+who+'…']];
 if(!s.assessments)return [['Sem matérias','Ainda sem avaliações publicadas'],['0/0','Ainda sem quizzes publicados']];
 return [
  [s.allClosed?'Matérias'+who+' concluídas':s.pendingSections+'/'+s.pendingSectionTotal,s.allClosed?'Sem secções pendentes':'Secções revistas'+who+' · '+(s.remainingSections?'Faltam rever '+s.remainingSections+' nas matérias por concluir':'Sem secções pendentes nas matérias por concluir')],
  [s.allClosed?'Quizzes'+who+' concluídos':s.pendingQuizzes+'/'+s.pendingQuizTotal,s.allClosed?'Sem quizzes pendentes':'Quizzes realizados'+who+' · '+(s.remainingQuizzes?'Faltam realizar '+s.remainingQuizzes+' nas matérias por concluir':'Sem quizzes pendentes nas matérias por concluir')]
 ];
}
export function renderCompletionStats(cards,summary,owner=''){
 const labels=completionLabels(summary,owner);cards.forEach((card,i)=>{if(!card)return;card.setAttribute('aria-busy',String(!summary));for(const [selector,value] of [['strong',labels[i][0]],['small',labels[i][1]]]){const n=card.querySelector(selector);if(n&&n.textContent!==value)n.textContent=value;}});
}
