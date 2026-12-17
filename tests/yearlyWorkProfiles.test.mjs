import test from 'node:test';
import assert from 'node:assert/strict';
import {partTimeOffers,takePartTimeJob,yearlyPartTimePay} from '../src/partTimeWork.ts';
import {advanceYear,answerLifeEvent} from '../src/mail.ts';
import {getOccupation} from '../src/occupation.ts';
import {scheduleHours} from '../src/schoolCommitments.ts';
import {attendingSchool,educationLabel,playerEducation} from '../src/profileDetails.ts';
import {characters,interact,socialInteractionResolution} from '../src/relationships.ts';
import {interactionResult} from '../src/interactionResults.ts';
import {initialSchoolRoster,advanceSchoolRoster} from '../src/schoolCommunity.ts';
import {emptyStore,upsertLife,parseStore,restartLife} from '../src/saves.ts';
const life=(age=14,id='work-profile')=>({id,name:'Sam Smith',firstName:'Sam',lastName:'Smith',city:'New York City',age,birthYear:2000,balance:100,sexuality:'Bisexual',stats:{Health:80,Happiness:70,Appearance:70,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:70,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
const saved=l=>parseStore(JSON.stringify(upsertLife(emptyStore(),l))).lives[0];
const clearEvents=l=>{while(l.pendingEvent)l=answerLifeEvent(l,0);return l;};
test('yearly Intelligence and Appearance independently move by one, clamp at bounds, and do not reroll during decisions',()=>{
 const combos=new Set();let up=0;for(let i=0;i<200;i++){const old=life(5,`stats-${i}`),next=advanceYear(old);const a=next.stats.Appearance-old.stats.Appearance,b=next.stats.Intelligence-old.stats.Intelligence;assert.ok(Math.abs(a)<=1);assert.ok(Math.abs(b)<=1);for(const key of ['Health','Happiness'])assert.ok(Math.abs(next.stats[key]-old.stats[key])<=1);combos.add(`${a},${b}`);if(a===1)up++;assert.equal(next.occupation.school.grades,next.stats.Intelligence*.65+old.hiddenStats.Discipline*.35);assert.deepEqual(saved(next).stats,next.stats);}
 assert.ok(combos.size>=7);assert.ok(up>40 && up<95);
 for(const value of [0,100]){const old=life(4,`bound-${value}`);old.stats.Appearance=value;old.stats.Intelligence=value;const n=advanceYear(old);assert.ok(n.stats.Appearance>=0 && n.stats.Appearance<=100);assert.ok(n.stats.Intelligence>=0 && n.stats.Intelligence<=100);}
});
test('part-time offers unlock by age, have stable wages and ten-to-twenty weekly hours, and reject unavailable jobs',()=>{
 assert.deepEqual(partTimeOffers(life(15)),[]);const young=partTimeOffers(life(16)),older=partTimeOffers(life(18));assert.ok(young.length>=1);assert.ok(older.length>=1);assert.ok([...young,...older].every(j=>Number.isInteger(j.hourlyWage)));assert.notDeepEqual(partTimeOffers(life(16)),partTimeOffers({...life(16),age:17}));
 for(const age of [16,17,18])for(const offer of partTimeOffers(life(age))){assert.ok(offer.weeklyHours>=10 && offer.weeklyHours<=20);assert.ok(offer.hourlyWage>=offer.hourlyWageRange[0] && offer.hourlyWage<=offer.hourlyWageRange[1]);}
 assert.deepEqual(partTimeOffers(life(16)),partTimeOffers(life(16)));const old=life(15);assert.equal(takePartTimeJob(old,'barista'),old);assert.equal(takePartTimeJob(old,'unknown'),old);
});
test('jobs save, contribute schedule hours and pay once on the next age up before popups without tax',()=>{
 const old=life(16);const hired=takePartTimeJob(old,'library-aide');assert.equal(hired.balance,old.balance);const job=hired.occupation.job,pay=yearlyPartTimePay(job);assert.equal(scheduleHours(hired),40+job.weeklyHours);
 // Optional career fields are absent in JSON for part-time jobs.
 assert.deepEqual(saved(hired),JSON.parse(JSON.stringify(hired)));
 const n=advanceYear(saved(hired));assert.equal(n.balance,Math.round((old.balance+pay)*100)/100);assert.equal(n.pendingEvent,undefined);assert.match(n.log.find(e=>e.age===17 && e.tag==='WORK').text,/earned/);assert.equal(clearEvents(n).balance,n.balance);assert.equal(restartLife(n).occupation,undefined);
 const bad=structuredClone(hired);bad.occupation.job.weeklyHours=21;assert.throws(()=>saved(bad));
});
test('school and credential labels use current attendance and majors without an MBA label',()=>{
 assert.equal(attendingSchool(6),'Attending elementary school');assert.equal(attendingSchool(10),'Attending middle school');assert.equal(attendingSchool(14),'Attending high school');assert.equal(playerEducation(life(14)),'Attending high school');
 assert.match(educationLabel('University','teacher','Teacher'),/^(Bachelor's|Master's) \(Education\)$/);assert.equal(educationLabel('MBA','id'),"Master's (Business Administration)");assert.equal(educationLabel('Medical degree','id'),'Doctor of Medicine');assert.equal(educationLabel('Law school','id'),'Juris Doctor');
 const p=characters(life(12)).school.find(p=>p.relation==='Classmate');assert.equal(p.education,'Attending middle school');assert.ok(p.extracurriculars.length<=2);
});
test('classmates have at most one club and one sport and some initially empty memberships fill over years',()=>{
 let changed=false;for(let i=0;i<20;i++){const id=`npc-${i}`,roster=initialSchoolRoster(id,10),next=advanceSchoolRoster(id,11,roster);for(const p of next.filter(p=>p.relation==='Classmate')){assert.ok(p.clubs.length<=1 && p.sports.length<=1);const old=roster.find(o=>o.id===p.id);if(old && old.clubs.length+old.sports.length===0 && p.clubs.length+p.sports.length>0)changed=true;}}assert.ok(changed);
});
test('Flirt has four narrative outcomes and applies its effects once per year',()=>{
 const effects={'critical-success':10,success:5,failure:-5,'critical-failure':-10};
 const seen=new Set();
 for(let i=0;i<60&&seen.size<4;i++){
  const before=life(16,`flirt-${i}`);
  before.relationships={f:{profile:{name:'Alex Smith',gender:'Female',ageOffset:0,education:'Middle school',occupation:'Student'},strength:50,status:'friend',friendship:true,stats:{Health:80,Happiness:70,Intelligence:70,Appearance:70}}};
  const friend=characters(before).personal.find(p=>p.id==='f');
  const {outcome}=socialInteractionResolution(before,friend,'Flirt');
  const after=interact(before,'f','Flirt');
  const result=interactionResult(before,after,friend,'Flirt');
  assert.ok(result.text.trim());
  assert.equal(result.meter,undefined);
  assert.equal(after.relationships.f.strength,50+effects[outcome]);
  assert.equal(after.relationships.f.stats.Happiness,70+effects[outcome]);
  assert.equal(after.stats.Happiness,70+effects[outcome]);
  const repeat=interact(after,'f','Flirt');
  assert.equal(repeat.relationships.f.strength,after.relationships.f.strength);
  assert.equal(repeat.relationships.f.stats.Happiness,after.relationships.f.stats.Happiness);
  assert.equal(repeat.stats.Happiness,after.stats.Happiness);
  seen.add(outcome);
 }
 assert.deepEqual(seen,new Set(Object.keys(effects)));
});
