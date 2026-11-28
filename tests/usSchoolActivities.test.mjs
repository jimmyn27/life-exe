import test from 'node:test';
import assert from 'node:assert/strict';
import {getOccupation,university} from '../src/occupation.ts';
import {schoolActivities,schoolActivityName,applySchoolActivity} from '../src/schoolActivities.ts';
import {parseStore,upsertLife,emptyStore} from '../src/saves.ts';
const life=age=>({id:'us-school',name:'Sam Smith',city:'New York City',age,birthYear:2000,balance:100,stats:{Health:90,Happiness:80,Appearance:60,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:60,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
test('US schooling follows four-year stages and normalizes existing school saves',()=>{
 for(let age=6;age<18;age++){const current=life(age),school=getOccupation(current).school;assert.equal(school.level,age<10?'Primary school':age<14?'Middle school':'Secondary school');assert.equal(school.duration,4);assert.equal(school.startAge,age<10?6:age<14?10:14);}
 const legacy={...life(14),occupation:{highestEducation:'Primary school',job:null,school:{name:'Old school',level:'Middle school',startAge:12,duration:3,grades:80,popularity:60,memberships:['chess']}}};
 const upgraded=getOccupation(legacy);assert.equal(upgraded.school.level,'Secondary school');assert.equal(upgraded.school.grades,legacy.stats.Intelligence*.65+legacy.hiddenStats.Discipline*.35);assert.equal(upgraded.school.startAge,14);assert.deepEqual(upgraded.school.memberships,[]);
});
test('selected clubs and sports are eligible at ten, save correctly, and support gendered baseball labels',()=>{
 assert.equal(schoolActivities.filter(a=>a.group==='Sports').length,12);assert.equal(new Set(schoolActivities.map(a=>a.id)).size,schoolActivities.length);
 for(const activity of schoolActivities){if(activity.group==='Clubs' && activity.name!=='Student Council')assert.ok(activity.name.endsWith(' Club'));if(activity.group==='Sports')assert.ok(activity.name.endsWith(' Team'));}
 const baseball=schoolActivities.find(a=>a.id==='baseball');assert.equal(schoolActivityName(baseball,'Female'),'Softball Team');assert.equal(schoolActivityName(baseball,'Male'),'Baseball Team');
 assert.equal(applySchoolActivity(life(9),'robotics').age,9);assert.equal(applySchoolActivity(life(9),'robotics').occupation,undefined);
 const next=applySchoolActivity(life(10),'robotics');assert.ok(next.occupation.school.activityAttempts.robotics);assert.deepEqual(parseStore(JSON.stringify(upsertLife(emptyStore(),next))).lives[0],next);
});
test('university students can apply for extracurricular activities',()=>{
 const current={...life(18),occupation:{highestEducation:'Secondary school',school:university(18,'New York University','biology'),job:null,jobs:[]}};
 const next=applySchoolActivity(current,'robotics');
 assert.ok(next.occupation.school.activityAttempts.robotics);
});
