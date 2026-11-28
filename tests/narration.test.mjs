import test from 'node:test';
import assert from 'node:assert/strict';
import {toSecondPerson} from '../src/narration.ts';
import {characters,interact} from '../src/relationships.ts';
import {interactionResult} from '../src/interactionResults.ts';

const life=id=>({id,name:'Sam Smith',city:'New York City',age:18,birthYear:2000,balance:1000,stats:{Health:90,Happiness:80,Appearance:60,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:60,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});

test('popup narration converts first-person outcome language to second person',()=>{
 assert.equal(toSecondPerson('I tried to befriend Noah Reed, but he rejected me.'),'You tried to befriend Noah Reed, but he rejected you.');
 assert.equal(toSecondPerson('My parents agreed, and I enrolled at a new school.'),'Your parents agreed, and you enrolled at a new school.');
 assert.equal(toSecondPerson('The school nurse examined me and determined that I was fine.'),'The school nurse examined you and determined that you were fine.');
 assert.equal(toSecondPerson('We spent time together and strengthened our relationship.'),'You both spent time together and strengthened your relationship.');
});

test('interaction popup is second person while its Command Prompt entry stays first person',()=>{
 const before=life('befriend-narration'),person={...characters(before).personal.find(candidate=>candidate.id==='maya-chen'),strength:0};
 before.relationships={[person.id]:{strength:0,status:'acquaintance',friendship:false,stats:person.stats}};
 const after=interact(before,person.id,'Befriend');
 const popup=interactionResult(before,after,person,'Befriend');
 assert.match(popup.text,/^You /);
 assert.doesNotMatch(popup.text,/\b(?:I|me|my)\b/);
 assert.match(after.log.at(-1).text,/^I /);
 assert.match(after.log.at(-1).text,/Maya Chen/);
});



