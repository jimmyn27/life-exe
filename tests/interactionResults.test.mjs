import {personAddress} from '../src/personAddress.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {characters,interact,availableActions,actionUnavailable} from '../src/relationships.ts';
import {interactionResult} from '../src/interactionResults.ts';
const life=id=>({id,name:'Sam Smith',city:'New York City',age:18,birthYear:2000,balance:1000,stats:{Health:90,Happiness:80,Appearance:60,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:60,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
test('approach interactions are narrative-only while existing reaction interactions retain meters',()=>{
 const current=life('response-bars'),people=characters(current),friend=people.personal.find(p=>p.id==='maya-chen');
 for(const person of [friend,people.personal[0],characters({...current,age:12}).school.find(p=>p.relation==='Teacher')]){
  const before=person.relation==='Teacher'?{...current,age:12}:current;
  for(const action of availableActions(person,before).filter(action=>!actionUnavailable(before,person,action))){
   const after=interact(before,person.id,action,action==='Gift'?'flowers':undefined);assert.notEqual(after,before);
   const result=interactionResult(before,after,person,action,action==='Gift'?'flowers':undefined);
   assert.equal(Boolean(result.meter),['Gift','Suck up'].includes(action));assert.ok(result.title && result.icon);assert.match(result.text,/^You/);assert.ok(result.text.includes(personAddress(person)) || action==='Ask for money');
   if(action==='Gift')assert.match(result.meter.label,/appreciation/);
  }
 }
});
test('compliment and conversation results hide rolls and outcome labels',()=>{
 for(const action of ['Compliment','Conversation'])for(let i=0;i<20;i++){const before=life(`narrative-${action}-${i}`),person=characters(before).personal.find(p=>p.id==='maya-chen'),after=interact(before,person.id,action,undefined,false,'Creativity'),result=interactionResult(before,after,person,action);assert.equal(result.meter,undefined);assert.doesNotMatch(result.text,/critical|success|failure|roll|target/i);}
});
test('make love results no longer show legacy enjoyment bars',()=>{
 for(let index=0;index<100;index++){const before=life(`make-love-result-${index}`),base=characters(before).personal.find(p=>p.id==='maya-chen');before.relationships={'maya-chen':{strength:50,status:'dating',stats:{...base.stats,Happiness:50},hiddenStats:{...base.hiddenStats,Craziness:0}}};const person=characters(before).personal.find(p=>p.id==='maya-chen'),after=interact(before,person.id,'Make love');if(after.log.at(-1)?.text.includes('shared an intimate moment')){assert.equal(interactionResult(before,after,person,'Make love').bars,undefined);return;}}
 assert.fail('Expected a successful Make love roll');
});
test('gift result reflects its actual effect; repeat outcomes clearly report no additional gain',()=>{
 const before=life('gift-results'),person=characters(before).personal[0];
 const after=interact(before,person.id,'Gift','soap'),result=interactionResult(before,after,person,'Gift','soap');assert.ok(result.change<0);assert.ok(result.meter.value<=15);assert.match(result.text,/deodorant/);
 const currentPerson=characters(after).personal.find(p=>p.id===person.id),repeat=interact(after,person.id,'Gift','flowers');
 const repeated=interactionResult(after,repeat,currentPerson,'Gift','flowers');assert.equal(repeated.change,0);assert.equal(repeated.meter,undefined);assert.match(repeated.text,/already|wait|occasion|gesture/i);assert.doesNotMatch(repeated.text,/\\b(they|them|their)\\b/i);
});

test('family and teacher actions use familiar forms of address while preserving full profile names',()=>{
 const before=life('names-test'),parent=characters(before).personal[0];assert.equal(personAddress(parent),'your mother');
 const compliment=interact(before,parent.id,'Compliment');assert.match(compliment.log.at(-1).text,/my mother/);assert.ok(!compliment.log.at(-1).text.includes(parent.name));
 assert.match(interactionResult(before,compliment,parent,'Compliment').text,/your mother/);
 const sibling={...parent,parent:false,relation:'Sister',name:'Sofia Smith'};assert.equal(personAddress(sibling),'your sister');
 for(const gender of ['Male','Female']){const teacher={...parent,parent:false,family:false,relation:'Teacher',name:'Alex Smith',gender,occupation:'Math teacher'};assert.equal(personAddress(teacher),`${gender==='Male'?'Mr.':'Ms.'} Smith`);assert.equal(personAddress({...teacher,relation:'Friend'}),personAddress(teacher));}
});
