import test from 'node:test';
import assert from 'node:assert/strict';
import {generateFamily} from '../src/family.ts';
import {characters} from '../src/relationships.ts';
import {takePartTimeJob} from '../src/partTimeWork.ts';

const life=(age=14,id='character-stats')=>{
 const family=generateFamily(id,'Smith');
 return {id,name:'Sam Smith',firstName:'Sam',lastName:'Smith',city:'New York City',age,birthYear:2000,balance:100,sexuality:'Bisexual',family,stats:{...family.birthStats},hiddenStats:{...family.birthHiddenStats},log:[]};
};

test('hidden and role-specific NPC stats are stable, bounded, and assigned to the correct roles',()=>{
 const current=life();
 assert.deepEqual(generateFamily(current.id,'Smith'),current.family);
 for(const parent of current.family.parents){
  assert.equal('generosity' in parent,false);
  assert.deepEqual(Object.keys(parent.hiddenStats).sort(),['Athleticism','Charisma','Craziness','Creativity','Discipline','Fertility'].sort());
 }
 const schoolFirst=characters(current).school,schoolSecond=characters(current).school;
 assert.deepEqual(schoolSecond,schoolFirst);
 for(const person of schoolFirst.filter(person=>person.relation!=='Classmate'))assert.ok(person.strictness>=0&&person.strictness<=100);
 for(const person of schoolFirst.filter(person=>person.relation==='Classmate')){assert.ok(person.grades>=0&&person.grades<=100);assert.ok(person.popularity>=0&&person.popularity<=100);}
 const employed=takePartTimeJob(life(16,'work-role-stats'),'library-aide'),work=characters(employed).work;
 assert.ok(work.length>0);
 for(const person of work){assert.ok(person.professionalism>=0&&person.professionalism<=100);assert.ok(person.coolness>=0&&person.coolness<=100);}
 assert.deepEqual(characters(employed).work,work);
});
