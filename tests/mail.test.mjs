import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceYear, answerMail, answerLifeEvent, hasRequiredDecisions, setMailRead, archiveMail } from '../src/mail.ts';
import {getOccupation} from '../src/occupation.ts';
import { parseStore, emptyStore, upsertLife, restartLife } from '../src/saves.ts';
const life = (age = 17) => ({ id:'mail-test', name:'Alex', city:'New York City', locationId:'us-36-51000', age, birthYear:2000, balance:0, stats:{Health:94,Happiness:99,Appearance:68,Intelligence:76}, hiddenStats:{Athleticism:50,Charisma:68,Creativity:50,Discipline:50,Fertility:50,Karma:50}, log:[] });
const restore = current => parseStore(JSON.stringify(upsertLife(emptyStore(),current))).lives[0];

test('graduation and the next-chapter decision are required yearly popups, never email', () => {
  const old=life(); const next=advanceYear(old,true);
  assert.equal(next.age,18); assert.equal(next.inbox.length,0);
  assert.equal(next.pendingEvent.event.title,'High school graduation');
  assert.equal(next.lastHighSchoolGrades,getOccupation(old).school.grades);
  assert.equal(advanceYear(next,true),next);
  const graduated=answerLifeEvent(next,0);
  assert.equal(graduated.pendingEvent.event.title,'Your next chapter');
  const completed=answerLifeEvent(graduated,2);
  assert.equal(completed.pendingEvent,undefined); assert.equal(completed.age,18);
  assert.equal(completed.log.at(-1).text,'I decided to take some time off after graduating from high school.');
});

test('adult age up creates genuine mail without a recurring random popup', () => {
  const pending=advanceYear(life(19),true);
  assert.equal(pending.age,20); assert.equal(pending.inbox.length,1);
  assert.match(pending.inbox[0].event.title,/job opportunities/i); assert.equal(pending.pendingEvent,undefined);
  assert.equal(advanceYear(pending,true),pending);
  const completed=answerMail(pending,pending.inbox[0].id,1); assert.equal(hasRequiredDecisions(completed),false);
});

test('email responses apply exactly once without incrementing age', () => {
  const pending=advanceYear(life(19),true); const id=pending.inbox[0].id;
  assert.equal(answerMail(pending,id,-1),pending); assert.equal(answerMail(pending,id,1.5),pending);
  const answered=answerMail(pending,id,0);
  assert.equal(answered.age,20); assert.equal(answered.stats.Happiness,100);
  assert.equal(answered.inbox[0].read,true); assert.equal(answered.inbox[0].decision,0);
  assert.equal(answerMail(answered,id,1),answered);
});

test('read state and archiving preserve decisions and cannot bypass required responses', () => {
  const pending=advanceYear(life(19),true); const id=pending.inbox[0].id;
  assert.equal(archiveMail(pending,id,true),pending);
  const read=setMailRead(pending,id,true); assert.equal(read.inbox[0].read,true); assert.equal(hasRequiredDecisions(read),true);
  const answered=answerMail(setMailRead(read,id,false),id,1);
  const archived=archiveMail(setMailRead(answered,id,false),id,true);
  assert.equal(archived.inbox.filter(mail=>!mail.archived&&!mail.read).length,0);
  assert.equal(archived.inbox[0].decision,1); assert.equal(hasRequiredDecisions(archived),false);
  assert.deepEqual(restore(archived),JSON.parse(JSON.stringify(archived)));
});

test('saves preserve pending popups and emails; restart clears runtime decisions', () => {
  const pending=advanceYear(life(19),true); const store=upsertLife(emptyStore(),pending);
  assert.deepEqual(restore(pending),pending); assert.equal(advanceYear(restore(pending),true).age,20);
  assert.equal(restartLife(pending).inbox,undefined); assert.equal(restartLife(pending).pendingEvent,undefined);
  assert.equal(store.lives[0].inbox.length,1); assert.equal(store.lives[0].pendingEvent,undefined);
});

test('malformed popup and email saves reject duplicates, future ages, invalid effects and archived pending mail', () => {
  const initial=advanceYear(life(19),true);
  for(const mutate of [l=>l.inbox.push(structuredClone(l.inbox[0])),l=>l.inbox[0].age++,l=>l.inbox[0].decision=100,l=>l.inbox[0].event.choices[0].effect={Health:'bad'},l=>l.inbox[0].archived=true,l=>l.inbox[0].archived='bad']){
    const changed=structuredClone(initial); mutate(changed); assert.throws(()=>restore(changed));
  }
});

test('current age-up simulation updates school before decisions and creates no mail', () => {
  const current=life(9); const next=advanceYear(current);
  assert.equal(next.age,10); assert.equal(next.occupation.school.level,'Middle school');
  assert.equal(next.occupation.highestEducation,'Primary school'); assert.equal(next.inbox.length,0);
  assert.equal(next.pendingEvent,undefined);
});

test('adult age up has no ambient year-by-year random event',()=>{
 const next=advanceYear(life(18));assert.equal(next.age,19);assert.equal(next.pendingEvent,undefined);
});
