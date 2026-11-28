import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceYear,answerLifeEvent} from '../src/mail.ts';
import {getOccupation} from '../src/occupation.ts';
import {initialSchoolRoster} from '../src/schoolCommunity.ts';
import {generateFamily} from '../src/family.ts';
import {UNIVERSITY_ANNUAL_TUITION,UNIVERSITY_TOTAL_COST,parentUniversityPaymentChance,stateUniversityName,universityAcceptanceChance,universityApplicationEvent,universityPaymentEvent} from '../src/university.ts';

const makeLife=(grades=100,balance=0)=>{const life={id:'university-test-'+grades+'-'+balance,name:'Alex Rivera',firstName:'Alex',lastName:'Rivera',city:'New York City',locationId:'us-36-51000',age:17,birthYear:2000,balance,stats:{Health:80,Happiness:80,Appearance:70,Intelligence:75},hiddenStats:{Athleticism:50,Charisma:50,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]};const occupation=getOccupation(life);occupation.school={...occupation.school,grades};return {...life,occupation};};
const pick=(life,label,major)=>answerLifeEvent(life,life.pendingEvent.event.choices.findIndex(choice=>choice.label===label),major);
const openApplication=life=>pick(pick(life,'OK'),'Apply to university');

test('graduation saves final grades and opens the major application after the next-chapter choice',()=>{
 let life=advanceYear(makeLife(88)); assert.equal(life.lastHighSchoolGrades,88); assert.equal(life.pendingEvent.event.title,'High school graduation');
 life=pick(life,'OK'); assert.deepEqual(life.pendingEvent.event.choices.map(choice=>choice.label),['Apply to university','Look for a job','Take some time off']);
 life=pick(life,'Apply to university'); assert.equal(life.pendingEvent.event.title,'University'); assert.equal(life.pendingEvent.event.majorSelect,true); assert.equal(life.pendingEvent.event.mustChoose,true);assert.equal(life.pendingEvent.event.choices.find(choice=>choice.label==='Nevermind').showInList,true);assert.equal(life.pendingEvent.event.text,'Apply to university today!');
});

test('admission chance is exactly the final high-school grade and accepted students see tuition totals',()=>{
 assert.equal(universityAcceptanceChance(0),0); assert.equal(universityAcceptanceChance(73),73); assert.equal(universityAcceptanceChance(100),100);
 let life=openApplication(advanceYear(makeLife(100))); life=pick(life,'Apply to university','biology'); assert.equal(life.pendingEvent.event.title,'University acceptance');assert.equal(life.pendingEvent.event.mustChoose,undefined);assert.deepEqual(life.pendingEvent.event.choices.map(choice=>choice.label),['OK']);
 life=pick(life,'OK'); assert.match(life.pendingEvent.event.text,/Annual tuition: \$15,000/); assert.match(life.pendingEvent.event.text,/Program length: 4 years/); assert.match(life.pendingEvent.event.text,/Total cost: \$60,000/); assert.equal(life.pendingEvent.event.mustChoose,true);assert.equal(life.pendingEvent.event.choices.some(choice=>choice.label==='Apply for a student loan'),true);const nevermind=life.pendingEvent.event.choices.find(choice=>choice.label==="Nevermind, university isn't for me");assert.equal(nevermind.showInList,true);
});

test('a perfect-grade scholarship awards enrollment in the selected major',()=>{
 let life=openApplication(advanceYear(makeLife(100))); life=pick(life,'Apply to university','physics'); life=pick(life,'OK'); life=pick(life,'Apply for a scholarship');
 assert.match(life.pendingEvent.event.text,/has been awarded/); life=pick(life,'OK'); assert.match(life.pendingEvent.event.text,/now enrolled/); assert.equal(life.occupation.school.name,'New York University'); assert.equal(life.occupation.school.majorId,'physics'); assert.equal(life.occupation.school.funding,'Scholarship'); assert.equal(life.occupation.school.annualTuition,UNIVERSITY_ANNUAL_TUITION);
});

test('rejected scholarship and parent requests return without the failed option',()=>{
 let scholarship={...makeLife(99),age:18,lastHighSchoolGrades:99}; scholarship={...scholarship,pendingEvent:{age:18,event:universityPaymentEvent(scholarship,'biology')}}; scholarship=pick(scholarship,'Apply for a scholarship'); assert.match(scholarship.pendingEvent.event.text,/rejected/); scholarship=pick(scholarship,'OK'); assert.equal(scholarship.pendingEvent.event.choices.some(choice=>choice.label==='Apply for a scholarship'),false);
 const family=generateFamily('parent-payment','Rivera','Male'); family.money=0; const relationships=Object.fromEntries(family.parents.map(parent=>[parent.id,{strength:0,status:'friend',friendship:true,stats:parent.stats}])); let parents={...makeLife(100),age:18,lastHighSchoolGrades:100,family,relationships}; parents={...parents,pendingEvent:{age:18,event:universityPaymentEvent(parents,'biology')}}; assert.equal(parentUniversityPaymentChance(parents),0); parents=pick(parents,'Ask my parents to pay'); assert.match(parents.pendingEvent.event.text,/declined/); parents=pick(parents,'OK'); assert.equal(parents.pendingEvent.event.choices.some(choice=>choice.label==='Ask my parents to pay'),false);
});

test('cash payment only appears when affordable and deducts the full program cost',()=>{
 let poor=makeLife(100,UNIVERSITY_TOTAL_COST-1); poor={...poor,age:18,lastHighSchoolGrades:100,pendingEvent:{age:18,event:universityPaymentEvent(poor,'biology')}}; assert.equal(poor.pendingEvent.event.choices.some(choice=>choice.label==='Pay with cash'),false);
 let life=makeLife(100,UNIVERSITY_TOTAL_COST+500); life={...life,age:18,lastHighSchoolGrades:100,pendingEvent:{age:18,event:universityPaymentEvent(life,'biology')}}; life=pick(life,'Pay with cash'); assert.equal(life.balance,500); assert.equal(life.occupation.school.funding,'Cash'); assert.equal(stateUniversityName(life),'New York University');
});

test('university staff include one dean and generic professors',()=>{
 const roster=initialSchoolRoster('university-staff',18,50,70,60,50);
 assert.equal(roster.filter(person=>person.relation==='Dean').length,1);
 assert.ok(roster.filter(person=>person.relation==='Professor').length>=3);
 assert.ok(roster.filter(person=>person.relation==='Professor').every(person=>person.subject===undefined));
});

test('community college uses the major application flow and enrolls accepted students for free',()=>{
 let life={...makeLife(100),age:18,lastHighSchoolGrades:100};
 const application=universityApplicationEvent('community-college',true);
 life={...life,pendingEvent:{age:18,event:application}};
 assert.equal(application.title,'Community College');
 assert.equal(application.majorSelect,true);
 life=pick(life,'Apply to community college','biology');
 assert.equal(life.occupation.school.credential,'Associate');
 assert.equal(life.occupation.school.duration,2);
 assert.equal(life.occupation.school.annualTuition,0);
 assert.equal(life.occupation.school.funding,'Free');
 assert.match(life.pendingEvent.event.text,/Tuition is free/);
});


