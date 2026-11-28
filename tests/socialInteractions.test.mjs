import test from 'node:test';
import assert from 'node:assert/strict';
import {aftermathRoll,chooseSafeSexScenario,npcAffinity,resolveSafeSexChoice,singleRelationshipRoll,socialApproachRoll,socialNarrative,socialNarrativeVariantCount,socialOutcomeDelta} from '../src/socialInteractions.ts';

const sequence=(...values)=>{let index=0;return()=>values[index++];};

test('npc affinity spans minus ten to plus ten around a neutral midpoint',()=>{
 assert.equal(npcAffinity(0),-10);
 assert.equal(npcAffinity(50),0);
 assert.equal(npcAffinity(100),10);
});

test('approach rolls produce all four outcomes and include affinity and craziness',()=>{
 assert.equal(socialApproachRoll(50,50,50,20,sequence(.5,.49,.49)).outcome,'critical-success');
 assert.equal(socialApproachRoll(50,50,50,20,sequence(.5,.49,.5)).outcome,'success');
 assert.equal(socialApproachRoll(50,50,50,20,sequence(.5,.5,.49)).outcome,'failure');
 assert.equal(socialApproachRoll(50,50,50,20,sequence(.5,.5,.5)).outcome,'critical-failure');
 const favored=socialApproachRoll(50,50,100,20,sequence(.999,0,0));
 assert.equal(favored.affinity,10);
 assert.equal(favored.crazinessModifier,10);
 assert.equal(favored.effectiveRelationship,70);
});

test('approved effects and narrative pools are preserved',()=>{
 assert.deepEqual(['critical-success','critical-failure'].map(outcome=>socialOutcomeDelta('Befriend',outcome)),[20,-20]);
 assert.deepEqual(['critical-success','success','failure','critical-failure'].map(outcome=>socialOutcomeDelta('Compliment',outcome)),[10,5,-5,-10]);
 assert.equal(socialNarrativeVariantCount,5);
 for(const action of ['Befriend','Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up'])for(const outcome of ['critical-success','success','failure','critical-failure'])for(const approach of ['Charisma','Intelligence','Creativity']){
  const seen=new Set();for(let index=0;index<5;index++)seen.add(socialNarrative(action,'Jamie Lee',outcome,approach,()=>index/5));
  assert.equal(seen.size,5);
 }
 for(const action of ['Compliment','Conversation','Flirt'])for(const outcome of ['critical-success','success','failure','critical-failure']){
  const pools=['Charisma','Intelligence','Creativity'].map(approach=>Array.from({length:5},(_,index)=>socialNarrative(action,'Jamie Lee',outcome,approach,()=>index/5)));
  assert.equal(new Set(pools.flat()).size,15);
 }
 assert.equal(socialNarrative('Compliment','Jamie Lee','critical-success','Charisma',()=>0,'Female'),'I gave Jamie Lee a warm, confident compliment that made her light up.');
 assert.equal(socialNarrative('Compliment','Jamie Lee','critical-success','Charisma',()=>0,'Male'),'I gave Jamie Lee a warm, confident compliment that made him light up.');
 for(const gender of ['Female','Male'])for(const action of ['Befriend','Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up'])for(const outcome of ['critical-success','success','failure','critical-failure'])for(const approach of ['Charisma','Intelligence','Creativity'])for(let index=0;index<5;index++){
  const text=socialNarrative(action,'Jamie Lee',outcome,approach,()=>index/5,gender);
  assert.doesNotMatch(text,/\b(?:they|them|their)\b/);
 }
});

test('appearance and incompatibility modify the NPC target before the roll',()=>{
 const compatible=socialApproachRoll(60,70,70,0,sequence(0,.5,.5),6,1);
 const incompatible=socialApproachRoll(60,70,70,0,sequence(0,.5,.5),6,.5);
 assert.equal(compatible.effectiveRelationship,70);
 assert.equal(incompatible.effectiveRelationship,35);
});

test('single relationship rolls combine relationship, craziness, and appearance without a second check',()=>{
 const favored=singleRelationshipRoll(50,20,10,sequence(.999,.69));assert.equal(favored.crazinessModifier,10);assert.equal(favored.effectiveRelationship,70);assert.equal(favored.relationshipRoll,70);assert.equal(favored.success,true);
 const unfavored=singleRelationshipRoll(50,20,-10,sequence(0,.4));assert.equal(unfavored.crazinessModifier,-10);assert.equal(unfavored.effectiveRelationship,30);assert.equal(unfavored.relationshipRoll,41);assert.equal(unfavored.success,false);
});

test('aftermath and safe-sex decisions preserve the approved risk rules',()=>{
 assert.deepEqual([0,.2,.4,.6,.8,.999].map(value=>chooseSafeSexScenario(sequence(value))),[0,1,2,3,4,4]);
 assert.deepEqual([0,.25,.5,.75,.999].map(value=>chooseSafeSexScenario(sequence(value),false)),[0,2,3,4,4]);
 assert.equal(aftermathRoll(50,20,sequence(.999,.59)).target,60);
 assert.equal(aftermathRoll(50,20,sequence(0,.4)).target,40);
 assert.equal(resolveSafeSexChoice(0,'condom',0,sequence()).pregnancyRisk,false);
 assert.equal(resolveSafeSexChoice(1,'unprotected',0,sequence(.49)).pregnancyRisk,false);
 assert.equal(resolveSafeSexChoice(1,'unprotected',0,sequence(.5)).pregnancyRisk,true);
 assert.equal(resolveSafeSexChoice(2,'withdrawal',100,sequence(.999)).pregnancyRisk,false);
 assert.equal(resolveSafeSexChoice(2,'withdrawal',0,sequence(0)).pregnancyRisk,true);
 assert.equal(resolveSafeSexChoice(3,'unprotected',50,sequence()).stdRisk,true);
 assert.equal(resolveSafeSexChoice(4,'condom',50,sequence()).stdRisk,false);
 const sameSex=resolveSafeSexChoice(3,'unprotected',50,sequence(),false);assert.equal(sameSex.pregnancyRisk,false);assert.equal(sameSex.stdRisk,true);assert.equal(sameSex.birthControlClaimed,undefined);
 assert.equal(resolveSafeSexChoice(4,'cancel',50,sequence()),null);
});
