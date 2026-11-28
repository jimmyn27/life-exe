import test from 'node:test';
import assert from 'node:assert/strict';
import { befriendRoll, characters, interact } from '../src/relationships.ts';
import { interactionConfirmation } from '../src/interactionConfirmations.ts';

const sequence = (...values) => {
  let index = 0;
  return () => values[index++];
};

test('befriend uses one relationship roll for two distinct outcomes', () => {
  assert.equal(befriendRoll(50,20,sequence(.5,.49)).outcome,'critical-success');
  assert.equal(befriendRoll(50,20,sequence(.5,.5)).outcome,'critical-failure');
});

test('zero always fails, one hundred always succeeds, and craziness sets the full modifier range', () => {
  const zero = befriendRoll(0,0,sequence(.5,0));
  assert.equal(zero.outcome,'critical-failure');
  assert.equal(zero.relationshipRoll,1);

  const hundred = befriendRoll(100,0,sequence(.5,.999));
  assert.equal(hundred.outcome,'critical-success');
  assert.equal(hundred.relationshipRoll,100);

  assert.equal(befriendRoll(50,20,sequence(0,0)).crazinessModifier,-10);
  assert.equal(befriendRoll(50,20,sequence(.999,0)).crazinessModifier,10);
  assert.equal(befriendRoll(50,100,sequence(.999,0)).effectiveRelationship,100);
});

test('interactions apply both befriend outcomes and rejection attempts receive fresh rolls', () => {
  const outcomes = new Set();
  let freshRetry = false;
  for (let index = 0; index < 2000 && (outcomes.size < 2 || !freshRetry); index += 1) {
    const before = {
      id:`befriend-outcome-${index}`,name:'Sam Smith',city:'New York City',age:18,birthYear:2000,balance:0,
      stats:{Health:50,Happiness:50,Intelligence:50,Appearance:50},
      hiddenStats:{Athleticism:50,Charisma:50,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[],
    };
    const person = characters(before).personal.find(candidate=>candidate.id==='maya-chen');
    before.relationships = {[person.id]:{strength:50,status:'acquaintance',friendship:false,stats:{...person.stats,Happiness:50},hiddenStats:{...person.hiddenStats,Craziness:0}}};
    const after = interact(before,person.id,'Befriend');
    const change = after.relationships[person.id].strength-50;
    outcomes.add(change);
    assert.equal(after.stats.Happiness-50,change);
    assert.equal(after.relationships[person.id].stats.Happiness-50,change);
    assert.equal(after.relationships[person.id].friendship,change>0);
    if(change<0){
      const retry = interact(after,person.id,'Befriend');
      const retryChange = retry.relationships[person.id].strength-after.relationships[person.id].strength;
      freshRetry ||= retryChange!==change;
    }
  }
  assert.deepEqual([...outcomes].sort((a,b)=>a-b),[-20,20]);
  assert.equal(freshRetry,true);
});

test('befriend uses a single confirmation with the character profile', () => {
  const life = { id:'chance-display', name:'Alex Morgan', city:'New York City', age:14, birthYear:2000, balance:0, stats:{Health:50,Happiness:50,Intelligence:50,Appearance:50}, log:[] };
  const person = { id:'classmate', name:'Jamie Lee', relation:'Classmate', group:'School', strength:50, gender:'Female', age:14, education:'Attending high school', occupation:'Student', sexuality:'Straight', stats:{Health:50,Happiness:50,Intelligence:50,Appearance:50}, parent:false, family:false, friendship:false, status:'acquaintance' };
  const confirmation = interactionConfirmation(life, person, 'Befriend');
  assert.doesNotMatch(confirmation.text, /Success chance/);
  assert.equal(confirmation.title, 'Befriend');
  assert.equal(confirmation.profileId,person.id);
  assert.equal(confirmation.choices.length,2);
  assert.equal(confirmation.choices[0].relationship.approach,undefined);
});






