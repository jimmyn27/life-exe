import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceYear,answerLifeEvent} from '../src/mail.ts';
import {getOccupation} from '../src/occupation.ts';
const life = (age = 17) => ({ id:'mail-test', name:'Alex', city:'New York City', locationId:'us-36-51000', age, birthYear:2000, balance:0, stats:{Health:94,Happiness:99,Appearance:68,Intelligence:76}, hiddenStats:{Athleticism:50,Charisma:68,Creativity:50,Discipline:50,Fertility:50,Karma:50}, log:[] });

test('graduation and the next-chapter decision remain required', () => {
  const old=life(); const next=advanceYear(old);
  assert.equal(next.age,18); assert.equal(next.inbox,undefined);
  assert.equal(next.pendingEvent.event.title,'High school graduation');
  assert.equal(next.lastHighSchoolGrades,getOccupation(old).school.grades);
  assert.equal(advanceYear(next),next);
  const graduated=answerLifeEvent(next,0);
  assert.equal(graduated.pendingEvent.event.title,'Your next chapter');
  const completed=answerLifeEvent(graduated,2);
  assert.equal(completed.pendingEvent,undefined); assert.equal(completed.age,18);
  assert.equal(completed.log.at(-1).text,'I decided to take some time off after graduating from high school.');
});

test('current age-up simulation updates school before decisions and creates no mail', () => {
  const current=life(9); const next=advanceYear(current);
  assert.equal(next.age,10); assert.equal(next.occupation.school.level,'Middle school');
  assert.equal(next.occupation.highestEducation,'Primary school'); assert.equal(next.inbox,undefined);
  assert.equal(next.pendingEvent,undefined);
});

test('adult age up has no ambient year-by-year random event',()=>{
 const next=advanceYear(life(19));assert.equal(next.age,20);assert.equal(next.pendingEvent,undefined);
});
