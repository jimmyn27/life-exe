import test from 'node:test';
import assert from 'node:assert/strict';
import {answerLifeEvent,advanceYear} from '../src/mail.ts';
import {schoolAction,university} from '../src/occupation.ts';
import {createStudentLoan,STUDENT_LOAN_ANNUAL_PAYMENT} from '../src/studentLoans.ts';
import {universityPaymentEvent,UNIVERSITY_TOTAL_COST} from '../src/university.ts';
import {parseStore,emptyStore,upsertLife,restartLife} from '../src/saves.ts';

const base=(age=18)=>({id:'loan-test',name:'Alex Rivera',firstName:'Alex',lastName:'Rivera',city:'New York City',locationId:'us-36-51000',age,birthYear:2000,balance:0,lastHighSchoolGrades:100,stats:{Health:80,Happiness:80,Appearance:70,Intelligence:75},hiddenStats:{Athleticism:50,Charisma:50,Creativity:50,Discipline:50,Fertility:50,Karma:50},log:[]});
const pick=(life,label)=>answerLifeEvent(life,life.pendingEvent.event.choices.findIndex(choice=>choice.label===label));
const enrolled=(age=18)=>{let life=base(age);life={...life,pendingEvent:{age,event:universityPaymentEvent(life,'biology')}};life=pick(life,'Apply for a student loan');return life;};

test('student-loan financing creates deferred debt and queues enrollment confirmation',()=>{
 let life=enrolled(); assert.match(life.pendingEvent.event.text,/took out a student loan/); assert.equal(life.studentLoan.principal,UNIVERSITY_TOTAL_COST); assert.equal(life.studentLoan.balance,UNIVERSITY_TOTAL_COST); assert.equal(life.studentLoan.status,'Deferred'); assert.equal(life.occupation.school.funding,'Student loan');
 life=pick(life,'OK'); assert.match(life.pendingEvent.event.text,/now enrolled/); assert.equal(life.balance,0);
 const restored=parseStore(JSON.stringify(upsertLife(emptyStore(),life))).lives[0]; assert.deepEqual(restored,life); const restarted=restartLife(life); assert.equal(restarted.studentLoan,undefined); assert.equal(restarted.lastHighSchoolGrades,undefined);
});

test('repayment begins at graduation and automatically deducts one annual payment',()=>{
 const life={...base(21),occupation:{highestEducation:'Secondary school',school:university(18,'New York University','biology',80,15000,'Student loan'),job:null,jobs:[]},studentLoan:createStudentLoan('New York University','biology',UNIVERSITY_TOTAL_COST,18)};
 const next=advanceYear(life); assert.equal(next.age,22); assert.equal(next.occupation.school,null); assert.equal(next.occupation.highestEducation,'University'); assert.equal(next.studentLoan.status,'Repayment'); assert.equal(next.studentLoan.repaymentStartAge,22); assert.equal(next.studentLoan.balance,UNIVERSITY_TOTAL_COST-STUDENT_LOAN_ANNUAL_PAYMENT); assert.equal(next.balance,-STUDENT_LOAN_ANNUAL_PAYMENT); assert.match(next.log.at(-1).text,/student loan/);
});

test('dropping out activates repayment and the next age-up makes the first deduction',()=>{
 const loan=createStudentLoan('New York University','biology',UNIVERSITY_TOTAL_COST,18); const student={...base(19),occupation:{highestEducation:'Secondary school',school:university(18,'New York University','biology',80,15000,'Student loan'),job:null,jobs:[]},studentLoan:loan};
 const dropout=schoolAction(student,'Drop out'); assert.equal(dropout.occupation.school,null); assert.equal(dropout.studentLoan.status,'Repayment'); assert.equal(dropout.studentLoan.balance,UNIVERSITY_TOTAL_COST);
 const next=advanceYear(dropout); assert.equal(next.studentLoan.balance,UNIVERSITY_TOTAL_COST-STUDENT_LOAN_ANNUAL_PAYMENT); assert.equal(next.balance,-STUDENT_LOAN_ANNUAL_PAYMENT);
});

