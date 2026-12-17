import {seededRandom} from './family.ts';
import {yearlyPartTimePay} from './partTimeWork.ts';
import {initializeWorkRelationships} from './relationships.ts';
import {advanceFriendships,resolveFriendship} from './friendships.ts';
import {advanceCommitments} from './schoolCommitments.ts';
import { advanceFamily } from './family.ts';
import type { Life } from './saves';
import type { LifeEvent,Stats,PlayerHiddenStats } from './data';
import {playerHiddenStats} from './characterStats.ts';
import { advanceOccupation, schoolPopularity, getOccupation, occupationJobs } from './occupation.ts';
import {applyAutomaticPromotion} from './careerHiring.ts';
import {answerUniversityDecision,graduationEvents} from './university.ts';
import {advanceStudentLoan} from './studentLoans.ts';

export type PendingLifeEvent = { age: number; event: LifeEvent; queue?: LifeEvent[] };
const applyStatEffect=(stats:Stats,hidden:PlayerHiddenStats,effect:Record<string,number>|undefined)=>{for(const [key,delta] of Object.entries(effect??{})){if(key in stats){const stat=key as keyof Stats;stats[stat]=Math.max(0,Math.min(100,stats[stat]+delta));}else if(key in hidden&&key!=='Karma'){const stat=key as keyof PlayerHiddenStats;hidden[stat]=Math.max(0,Math.min(100,hidden[stat]+delta));}}};
export function advanceYear(life: Life): Life {
  if (life.pendingEvent || life.age >= 1000) return life;
  life=initializeWorkRelationships(life);
  const age = life.age + 1;
  const random=seededRandom(`${life.id}:${age}:yearly-stats`);
  const delta=()=>Math.floor(random()*3)-1; const yearlyStats={...life.stats,Health:Math.max(0,Math.min(100,life.stats.Health+delta())),Happiness:Math.max(0,Math.min(100,life.stats.Happiness+delta())),Intelligence:Math.max(0,Math.min(100,life.stats.Intelligence+delta())),Appearance:Math.max(0,Math.min(100,life.stats.Appearance+delta()))};
  const currentOccupation=getOccupation(life);
  const pay=yearlyPartTimePay(occupationJobs(currentOccupation));
  const graduating=age===18&&!currentOccupation.droppedOut;
  const finalGrades=graduating?currentOccupation.school?.grades:undefined;
  const yearEvents:LifeEvent[]=graduating?graduationEvents():[];
  const growth=advanceFamily(life.family,life.id,age,life.lastName??life.name.split(' ').slice(1).join(' '));
  const nextOccupation=advanceOccupation({...life,stats:yearlyStats},age);
  const universityEnded=currentOccupation.school?.level==='University'&&nextOccupation.school?.level!=='University';
  const loan=advanceStudentLoan(life,universityEnded);
  const birth:LifeEvent|undefined=growth.newborn?{category:'Family',title:'A new sibling!',text:`Your mother gave birth to ${growth.newborn.name}, your new ${growth.newborn.gender==='Male'?'brother':'sister'}.`,choices:[{label:'Welcome to the family',hint:'Meet your new sibling.',outcome:`My ${growth.newborn.gender==='Male'?'brother':'sister'} ${growth.newborn.name} was born.`}]}:undefined;
  const next:Life={ ...life, ...(graduating&&finalGrades!==undefined?{lastHighSchoolGrades:finalGrades}:{}), ...(growth.family?{family:growth.family}:{}), age,stats:yearlyStats,balance:Math.round((life.balance+pay-loan.payment)*100)/100, ...(loan.loan?{studentLoan:loan.loan}:{}), log:[...life.log,...(pay?[{age,tag:'WORK',text:`I earned $${pay.toFixed(2)} from my part-time job this year.`}]:[]),...(loan.payment?[{age,tag:'FINANCE',text:`I paid $${loan.payment.toFixed(2)} toward my student loan.`}]:[]),...growth.promotions.map(parent=>({age,tag:'LIFE',text:`My ${parent.relation.toLowerCase()} has been promoted to ${parent.occupation}.`}))], occupation:nextOccupation };
  const promotion=applyAutomaticPromotion(next),friendships=advanceFriendships(advanceCommitments(life,promotion.life));if(friendships.life.occupation?.school)friendships.life.occupation.school={...friendships.life.occupation.school,popularity:schoolPopularity(friendships.life,friendships.life.occupation.school)};const events=[...(promotion.event?[promotion.event]:[]),...friendships.events,...(birth?[birth]:[]),...yearEvents];if(!events.length){const {pendingEvent:_,...withoutPending}=friendships.life;return withoutPending;}return {...friendships.life,pendingEvent:{age,event:events[0],...(events.length>1?{queue:events.slice(1)}:{})}};
}
export function answerLifeEvent(life: Life, decision: number, universityMajorId?: string): Life {
  const pending = life.pendingEvent;
  if (!pending || !Number.isInteger(decision) || !pending.event.choices[decision]) return life;
  const choice = pending.event.choices[decision];
  if(choice.universityDecision){const answered=answerUniversityDecision(life,choice.universityDecision.kind,choice.universityDecision.majorId??universityMajorId,choice.universityDecision.programType);if(answered)return answered;}
  if(choice.friendshipDecision){const resolved=resolveFriendship(life,choice.friendshipDecision.id,choice.friendshipDecision.salvage);if(resolved.occupation?.school)resolved.occupation={...resolved.occupation,school:{...resolved.occupation.school,popularity:schoolPopularity(resolved,resolved.occupation.school)}};const next=resolved.pendingEvent?.queue;return {...resolved,pendingEvent:next?.length?{age:pending.age,event:next[0],...(next.length>1?{queue:next.slice(1)}:{})}:undefined};}
  const stats={...life.stats},hiddenStats={...playerHiddenStats(life)};
  applyStatEffect(stats,hiddenStats,choice.effect as Record<string,number>|undefined);
  const relationships={...life.relationships};
  if(choice.familyEffect && life.family){
    const apply=(member:{id:string;stats:import('./data').Stats},delta:number|undefined)=>{if(!delta)return;const old=relationships[member.id];relationships[member.id]={...old,strength:Math.max(0,Math.min(100,(old?.strength??100)+delta)),status:old?.status??'friend',friendship:old?.friendship??true,stats:old?.stats??member.stats};};
    for(const parent of life.family.parents)apply(parent,choice.familyEffect.parents);
    for(const sibling of life.family.siblings??[])apply(sibling,choice.familyEffect.siblings);
  }
  const occupation = { ...getOccupation(life) };
  if (occupation.school && choice.schoolEffect) {
    const school = { ...occupation.school };
    for (const key of ['grades'] as const) school[key] = Math.max(0,Math.min(100,school[key] + (choice.schoolEffect[key] ?? 0)));
    occupation.school = school;
  }
  return { ...life, pendingEvent: pending.queue?.length ? {age:pending.age,event:pending.queue[0],...(pending.queue.length>1?{queue:pending.queue.slice(1)}:{})} : undefined, stats,hiddenStats, relationships, occupation, log: [...life.log, { age: pending.age, tag: 'LIFE', text: choice.outcome }] };
}
