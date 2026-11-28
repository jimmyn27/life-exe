import test from 'node:test';
import assert from 'node:assert/strict';
import {getOccupation,advanceOccupation,occupationContacts,schoolYear,university,communityCollege,libraryJob,withOccupationJobs} from '../src/occupation.ts';
import {parseStore,emptyStore,upsertLife,restartLife} from '../src/saves.ts';
const life=age=>({id:'occupation-test',name:'Alex',city:'New York City',locationId:'us-36-51000',age,birthYear:2000,balance:100,stats:{Health:94,Happiness:82,Appearance:68,Intelligence:76},hiddenStats:{Athleticism:50,Charisma:68,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
const save=current=>parseStore(JSON.stringify(upsertLife(emptyStore(),current))).lives[0];
test('older saves get age-appropriate schooling without invented employment',()=>{
 assert.equal(getOccupation(life(0)).school,null); const primary=getOccupation(life(6)); assert.equal(primary.school.level,'Primary school'); assert.equal(schoolYear(life(6),primary.school),1); assert.equal(schoolYear(life(9),primary.school),4);
 const secondary=getOccupation(life(12)); assert.equal(secondary.highestEducation,'Primary school'); assert.equal(secondary.school.level,'Middle school'); assert.equal(getOccupation(life(18)).highestEducation,'Secondary school'); assert.equal(getOccupation(life(30)).job,null);
});
test('school transitions update completed education and current year',()=>{
 const secondary=advanceOccupation(life(9),10); assert.equal(secondary.highestEducation,'Primary school'); assert.equal(secondary.school.startAge,10);
 const graduate=advanceOccupation({...life(17),occupation:getOccupation(life(17))},18); assert.equal(graduate.highestEducation,'Secondary school'); assert.equal(graduate.school,null);
});
test('university and employment records retain contacts and complete independently',()=>{
 const base=life(18); const school=university(18,'New York University','biology',100,15000,'Scholarship'); const student={...base,occupation:{highestEducation:'Secondary school',school,job:null,jobs:[]}};
 assert.equal(schoolYear(student,student.occupation.school),1); assert.equal(occupationContacts(student).school.length,31); assert.equal(occupationContacts(student).work.length,0);
 const job=libraryJob(20); const employed={...student,age:20,occupation:withOccupationJobs(student.occupation,[job])}; assert.equal(occupationContacts(employed).work.length,3); assert.equal(occupationContacts(employed).school.length,31); assert.deepEqual(save(employed),JSON.parse(JSON.stringify(employed)));
 const qualified=advanceOccupation({...employed,age:21},22); assert.equal(qualified.highestEducation,'University'); assert.equal(qualified.school,null); assert.equal(qualified.job.startAge,20); assert.equal(restartLife(employed).occupation,undefined);
});
test('community college awards an associate degree after two years',()=>{
 const current={...life(19),occupation:{highestEducation:'Secondary school',school:communityCollege(18,'New York Community College','biology',90),job:null,jobs:[]}};
 const graduate=advanceOccupation(current,20);
 assert.equal(graduate.highestEducation,'Associate degree');
 assert.equal(graduate.school,null);
});
test('occupation validation rejects corrupt salary, grades, dates and levels',()=>{
 const base=life(18); const student={...base,occupation:{highestEducation:'Secondary school',school:university(18,'New York University','biology',100,15000,'Scholarship'),job:null,jobs:[]}};
 for(const mutate of [l=>l.occupation.school.grades=101,l=>l.occupation.school.startAge=30,l=>l.occupation.highestEducation='invalid',l=>l.occupation.job={position:'Assistant',employer:'Library',salary:-1,performance:50,startAge:18,hours:'Full time'}]){const changed=structuredClone(student);mutate(changed);assert.throws(()=>save(changed));}
});
