import test from 'node:test';
import assert from 'node:assert/strict';
import { actionUnavailable,characters, availableActions, interact, relationshipActions, socialAppearanceModifier, socialInteractionResolution } from '../src/relationships.ts';
import {socialOutcomeDelta} from '../src/socialInteractions.ts';
import { parseStore, upsertLife, emptyStore, restartLife } from '../src/saves.ts';
const life = age => ({id:'social-test',name:'Alex',city:'Toronto',age,birthYear:2000,balance:100,stats:{Health:94,Happiness:82,Appearance:68,Intelligence:76},hiddenStats:{Athleticism:50,Charisma:68,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
test('profiles have player stats, age with the player, and correct parent action restrictions', () => {
  const groups = characters(life(18)); const parent = groups.personal[0]; const maya = groups.personal.find(person => person.id === 'maya-chen');
  assert.deepEqual(Object.keys(parent.stats),['Health','Happiness','Appearance','Intelligence']); assert.equal(parent.age,46);
  assert.equal(characters(life(19)).personal[0].age,47);
  assert.deepEqual(availableActions(parent),['Ask for money','Compliment','Conversation','Gift','Insult','Spend time']);
  assert.deepEqual(availableActions(maya),relationshipActions.filter(action=>!['Ask for money','Befriend','Act up','Disrespect','Suck up','Make love','Break up'].includes(action)));
  for (const action of ['Ask out','Unfriend']) { const current=life(18); assert.equal(interact(current,parent.id,action),current); }
});
test('appearance modifiers exclude family and minor-adult pairings',()=>{
 const adult=life(18),groups=characters(adult),parent=groups.personal.find(person=>person.parent),peer=groups.personal.find(person=>person.id==='maya-chen');
 assert.equal(socialAppearanceModifier(adult,peer,'Compliment',true),4);
 assert.equal(socialAppearanceModifier(adult,peer,'Befriend',true),0);
 assert.equal(socialAppearanceModifier(adult,parent,'Compliment',true),0);
 assert.equal(socialAppearanceModifier(adult,{...peer,parent:false,family:true,relation:'Sister'},'Compliment',true),0);
 assert.equal(socialAppearanceModifier(adult,{...peer,age:17},'Compliment',true),0);
 assert.equal(socialAppearanceModifier(life(17),{...peer,age:18},'Flirt',true),0);
});
test('interactions change relationships, gifting charges money once per action, and failed gifting is a no-op', () => {
  const current = life(18); const compliment = interact(current,'maya-chen','Compliment');
  assert.ok(compliment.relationships['maya-chen'].strength!==93); assert.equal(current.relationships,undefined);
  const insult = interact(compliment,'maya-chen','Insult'); assert.equal(insult.relationships['maya-chen'].strength,Math.max(0,compliment.relationships['maya-chen'].strength-20));
  const gift = interact(insult,'maya-chen','Gift'); assert.equal(gift.balance,75); assert.equal(gift.log.length,3);
  const broke = {...current,balance:24}; assert.equal(interact(broke,'maya-chen','Gift'),broke);
});
test('dating starts at twelve while intimacy requires adults and acceptance, and unfriending removes friends and ends dating', () => {
  const teenager = life(17); assert.equal(interact(teenager,'maya-chen','Ask out',undefined,true).relationships['maya-chen'].status,'dating'); assert.equal(interact(teenager,'maya-chen','Make love'),teenager);
  const dated = interact(life(18),'maya-chen','Ask out',undefined,true); assert.equal(dated.relationships['maya-chen'].status,'dating');
  const partner=characters(dated).personal.find(person=>person.id==='maya-chen'); assert.ok(!availableActions(partner,dated).includes('Hook up')); assert.ok(availableActions(partner,dated).includes('Make love'));
  const declined = interact({...dated,relationships:{'maya-chen':{...dated.relationships['maya-chen'],status:'friend',strength:20}}},'maya-chen','Ask out');
  assert.equal(declined.relationships['maya-chen'].status,'friend'); assert.match(declined.log.at(-1).text,/declined|turned me down|said no|not interested|remain friends/);
  const broken=interact(dated,'maya-chen','Break up');assert.equal(broken.relationships['maya-chen'].status,'friend');const removed = interact(broken,'maya-chen','Unfriend'); assert.equal(removed.relationships['maya-chen'].status,'unfriended'); assert.ok(!characters(removed).personal.some(person => person.id === 'maya-chen'));
});
test('relationship state saves per character and restart preserves the saved snapshot', () => {
  const current=interact(life(18),'maya-chen','Conversation'); const store=upsertLife(emptyStore(),current);
  assert.deepEqual(parseStore(JSON.stringify(store)).lives[0],current);
  assert.equal(restartLife(current).relationships,undefined); assert.equal(store.lives[0].relationships['maya-chen'].strength,current.relationships['maya-chen'].strength);
  const invalid=structuredClone(current); invalid.relationships['maya-chen'].stats.Health=101; assert.throws(() => parseStore(JSON.stringify(upsertLife(emptyStore(),invalid))));
});

test('asking out can be retried with full four-outcome effects',()=>{
 let initial;for(let index=0;index<100&&!initial;index++){const current={...life(17),id:`ask-retry-${index}`},maya=characters(current).personal.find(p=>p.id==='maya-chen');current.relationships={'maya-chen':{strength:60,status:'friend',stats:{...maya.stats,Happiness:50},hiddenStats:maya.hiddenStats}};current.stats.Happiness=50;const person=characters(current).personal.find(p=>p.id==='maya-chen'),resolution=socialInteractionResolution(current,person,'Ask out','Charisma');if(!resolution.accepted)initial={current,person,resolution};}
 assert.ok(initial);const expectedFirst=socialOutcomeDelta('Ask out',initial.resolution.outcome),rejected=interact(initial.current,'maya-chen','Ask out');assert.equal(rejected.relationships['maya-chen'].strength,60+expectedFirst);assert.equal(rejected.stats.Happiness,50+expectedFirst);assert.equal(rejected.relationships['maya-chen'].status,'friend');
 const retryPerson=characters(rejected).personal.find(p=>p.id==='maya-chen'),retryResolution=socialInteractionResolution(rejected,retryPerson,'Ask out','Charisma'),expectedRetry=socialOutcomeDelta('Ask out',retryResolution.outcome),retry=interact(rejected,'maya-chen','Ask out');assert.equal(retry.relationships['maya-chen'].strength,Math.max(0,Math.min(100,rejected.relationships['maya-chen'].strength+expectedRetry)));assert.equal(retry.stats.Happiness,Math.max(0,Math.min(100,rejected.stats.Happiness+expectedRetry)));
 assert.deepEqual(parseStore(JSON.stringify(upsertLife(emptyStore(),retry))).lives[0],retry);
});

test('make love uses one relationship roll and applies hook-up critical effects',()=>{
 const found={};for(let index=0;index<300&&(!found.accepted||!found.rejected);index++){const current={...life(18),id:`make-love-${index}`,stats:{...life(18).stats,Happiness:50,Appearance:50}},maya=characters(current).personal.find(p=>p.id==='maya-chen');current.relationships={'maya-chen':{strength:50,status:'dating',friendship:false,stats:{...maya.stats,Happiness:50},hiddenStats:{...maya.hiddenStats,Craziness:0}}};const person=characters(current).personal.find(p=>p.id==='maya-chen'),resolution=socialInteractionResolution(current,person,'Make love');found[resolution.accepted?'accepted':'rejected']={current,person};}
 assert.ok(found.accepted&&found.rejected);
 for(const [kind,{current}] of Object.entries(found)){const after=interact(current,'maya-chen','Make love'),delta=kind==='accepted'?20:-20;assert.equal(after.relationships['maya-chen'].strength,50+delta);assert.equal(after.stats.Happiness,50+delta);assert.equal(after.relationships['maya-chen'].stats.Happiness,50+delta);}
});

test('critical failures block ask out and hook up retries until the next year',()=>{
 for(const action of ['Ask out','Hook up']){const current={...life(18),id:`blocked-${action}`,hiddenStats:{...life(18).hiddenStats,Charisma:0}},maya=characters(current).personal.find(p=>p.id==='maya-chen');current.relationships={'maya-chen':{strength:0,status:'friend',stats:maya.stats,hiddenStats:{...maya.hiddenStats,Craziness:0}}};const failed=interact(current,'maya-chen',action,undefined,false,'Charisma'),person=characters(failed).personal.find(p=>p.id==='maya-chen');assert.match(actionUnavailable(failed,person,action),/again this year/);assert.equal(interact(failed,'maya-chen',action),failed);const next={...failed,age:19};assert.equal(actionUnavailable(next,characters(next).personal.find(p=>p.id==='maya-chen'),action),null);}
});
