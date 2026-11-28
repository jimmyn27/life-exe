import test from 'node:test';
import assert from 'node:assert/strict';
import {generateFamily, promotionChance, siblingBirthChance} from '../src/family.ts';
import {characters,availableActions,interact,actionUnavailable,socialInteractionResolution} from '../src/relationships.ts';
import {socialOutcomeDelta} from '../src/socialInteractions.ts';
import {restartLife,parseStore,upsertLife,emptyStore} from '../src/saves.ts';
import {advanceYear,answerLifeEvent} from '../src/mail.ts';
const create=id=>restartLife({id,name:'Sam Smith',firstName:'Sam',lastName:'Smith',city:'New York City',birthYear:2000,age:0,balance:0,stats:{Health:90,Happiness:80,Appearance:60,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:60,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[],family:generateFamily(id,'Smith')});
test('birth has a complete introduction and no popup; single mothers and older siblings occur',()=>{
 let single=0,older=0;
 for(let i=0;i<100;i++) {const life=create('birth'+i);assert.equal(life.pendingEvent,undefined);assert.match(life.log[0].text,/I was born a (male|female) in New York City, United States/);assert.match(life.log[0].text,/My name is Sam Smith/);assert.match(life.log[0].text,/My mother is/);if(life.family.parents.length===1){single++;assert.ok(life.family.parents[0].name.endsWith(' Smith'));assert.doesNotMatch(life.log[0].text,/My father is/);}older+=life.family.siblings.length;for(const s of life.family.siblings)assert.ok(life.family.parents[0].ageAtBirth+s.birthAge>=18);}
 assert.ok(single>0);assert.ok(older>0);
});
test('family actions unlock at two and six and require sibling age too',()=>{
 const life=create('gates');const mother=characters(life).personal[0];
 for(const age of [0,1])assert.deepEqual(availableActions(mother,{...life,age}),[]);
 for(const age of [2,5])assert.deepEqual(availableActions(mother,{...life,age}),['Conversation','Spend time']);
 assert.deepEqual(availableActions(mother,{...life,age:6}),['Ask for money','Compliment','Conversation','Gift','Insult','Spend time']);
 assert.deepEqual(availableActions({...mother,parent:false,family:true,age:1},{...life,age:6}),[]);
 assert.deepEqual(availableActions({...mother,parent:false,family:true,age:2},{...life,age:6}),['Conversation','Spend time']);
});
test('stat effects apply once per action per person per year, persist, and reset next year',()=>{
 let life={...create('repeat'),age:6};const id=characters(life).personal[0].id;
 life=interact(life,id,'Compliment');const stats=structuredClone(life.stats),record=structuredClone(life.relationships[id]);
 life=interact(life,id,'Compliment');assert.deepEqual(life.stats,stats);assert.deepEqual(life.relationships[id],record);assert.equal(life.log.length,3);
 life=parseStore(JSON.stringify(upsertLife(emptyStore(),life))).lives[0];assert.deepEqual(interact(life,id,'Compliment').stats,stats);
 const next=interact({...life,age:7},id,'Compliment');assert.equal(next.relationships[id].usedAge,7);assert.deepEqual(next.relationships[id].usedActions,['Compliment']);assert.ok(next.log.length>life.log.length);
});
test('money requests use approach outcomes and successful or critical-failed requests close for the year',()=>{
 const scenario=(id,strength,charisma)=>{let current={...create(id),age:6,stats:{...create(id).stats,Happiness:50},hiddenStats:{...create(id).hiddenStats,Charisma:charisma}};const parent=characters(current).personal.find(p=>p.parent);current.relationships={[parent.id]:{strength,status:'friend',stats:{...parent.stats,Happiness:50},hiddenStats:{...parent.hiddenStats,Craziness:0}}};return {current,parent};};
 const won=scenario('money-won',100,100),success=interact(won.current,won.parent.id,'Ask for money',undefined,false,'Charisma');assert.ok(success.balance>won.current.balance);assert.equal(success.relationships[won.parent.id].strength,100);assert.equal(success.stats.Happiness,60);assert.equal(success.relationships[won.parent.id].stats.Happiness,50);assert.match(actionUnavailable(success,characters(success).personal.find(p=>p.id===won.parent.id),'Ask for money'),/already given/);
 const lost=scenario('money-lost',0,0),failure=interact(lost.current,lost.parent.id,'Ask for money',undefined,false,'Charisma');assert.equal(failure.balance,lost.current.balance);assert.equal(failure.relationships[lost.parent.id].strength,0);assert.equal(failure.stats.Happiness,40);assert.equal(failure.relationships[lost.parent.id].stats.Happiness,50);assert.match(actionUnavailable(failure,characters(failure).personal.find(p=>p.id===lost.parent.id),'Ask for money'),/stop asking/);assert.equal(actionUnavailable({...failure,age:7},characters({...failure,age:7}).personal.find(p=>p.id===lost.parent.id),'Ask for money'),null);
 assert.deepEqual(parseStore(JSON.stringify(upsertLife(emptyStore(),failure))).lives[0],JSON.parse(JSON.stringify(failure)));
});
test('all four money-request outcomes apply their approved relationship and happiness effects',()=>{
 const outcomes=new Set();for(let index=0;index<500&&outcomes.size<4;index++){let current={...create(`money-outcome-${index}`),age:6,stats:{...create(`money-outcome-${index}`).stats,Happiness:50},hiddenStats:{...create(`money-outcome-${index}`).hiddenStats,Charisma:50}};const parent=characters(current).personal.find(p=>p.parent);current.relationships={[parent.id]:{strength:50,status:'friend',stats:{...parent.stats,Happiness:50},hiddenStats:{...parent.hiddenStats,Craziness:0}}};const person=characters(current).personal.find(p=>p.id===parent.id),resolution=socialInteractionResolution(current,person,'Ask for money','Charisma'),delta=socialOutcomeDelta('Ask for money',resolution.outcome),after=interact(current,parent.id,'Ask for money',undefined,false,'Charisma');outcomes.add(resolution.outcome);assert.equal(after.relationships[parent.id].strength,50+delta);assert.equal(after.stats.Happiness,50+delta);assert.equal(after.relationships[parent.id].stats.Happiness,50);assert.equal(after.balance>current.balance,resolution.accepted);}
 assert.deepEqual([...outcomes].sort(),['critical-failure','critical-success','failure','success']);
});
test('experience increases promotion odds and maternal age and family size reduce births',()=>{
 assert.ok(promotionChance(10)>promotionChance(1));assert.ok(siblingBirthChance(25,2)>siblingBirthChance(40,2));assert.ok(siblingBirthChance(25,2)>siblingBirthChance(25,4));assert.equal(siblingBirthChance(45,1),0);
});
test('annual family simulation is deterministic, births create events and restart restores birth family',()=>{
 let births=0;
 for(let i=0;i<100;i++) {const life=create('annual'+i),next=advanceYear(life);assert.deepEqual(advanceYear(life),next);assert.ok(next.family.money>=life.family.money);assert.deepEqual(restartLife(next).family,life.family);
 if(next.pendingEvent?.event.category==='Family'){births++;const answered=answerLifeEvent(next,0);assert.equal(answered.pendingEvent,undefined);assert.deepEqual(parseStore(JSON.stringify(upsertLife(emptyStore(),next))).lives[0],JSON.parse(JSON.stringify(next)));}}
 assert.ok(births>0);
});

test('regular money-request failures can repeat with five-point penalties',()=>{
 const current={...create('refused-money'),age:6,stats:{...create('refused-money').stats,Happiness:50},hiddenStats:{...create('refused-money').hiddenStats,Charisma:100}};const parent=characters(current).personal.find(p=>p.parent);
 current.relationships={[parent.id]:{strength:0,status:'friend',stats:parent.stats,hiddenStats:{...parent.hiddenStats,Craziness:0}}};
 const denied=interact(current,parent.id,'Ask for money');assert.match(denied.log.at(-1).text,/declined|refused|not convinced|not think|failed to persuade/);assert.equal(denied.balance,current.balance);assert.equal(denied.stats.Happiness,45);assert.equal(actionUnavailable(denied,characters(denied).personal.find(p=>p.id===parent.id),'Ask for money'),null);
 const again=interact(denied,parent.id,'Ask for money');assert.equal(again.balance,denied.balance);assert.equal(again.stats.Happiness,40);
});
