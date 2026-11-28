import type {LifeEvent,PostsecondaryType} from './data.ts';
import type {Life} from './saves.ts';
import {majors,type MajorId} from './catalogs/us/education.ts';
import {resolveCity,stateById,cityById} from './catalogs/us/index.ts';
import {familyMoney,seededRandom} from './family.ts';
import {communityCollege,getOccupation,university} from './occupation.ts';
import {createStudentLoan} from './studentLoans.ts';

export const UNIVERSITY_ANNUAL_TUITION=15000;
export const UNIVERSITY_YEARS=4;
export const UNIVERSITY_TOTAL_COST=UNIVERSITY_ANNUAL_TUITION*UNIVERSITY_YEARS;

const dollars=(value:number)=>'$'+value.toLocaleString('en-US');
const isMajor=(value:string|undefined):value is MajorId=>Boolean(value&&majors.some(major=>major.id===value));
const nextPending=(life:Life,event:LifeEvent,queue:LifeEvent[]=[]):Life=>({...life,pendingEvent:{age:life.age,event,...(queue.length?{queue}:{})}});
const log=(life:Life,text:string):Life=>text?{...life,log:[...life.log,{age:life.age,tag:'EDUCATION',text}]}:life;

export function stateUniversityName(life:Pick<Life,'city'|'locationId'>):string{
 const city=life.locationId?cityById(life.locationId):resolveCity(life.city);
 return city?stateById(city.stateId).name+' University':'State University';
}
export function stateCommunityCollegeName(life:Pick<Life,'city'|'locationId'>):string{
 const city=life.locationId?cityById(life.locationId):resolveCity(life.city);
 return city?stateById(city.stateId).name+' Community College':'State Community College';
}
const schoolName=(life:Pick<Life,'city'|'locationId'>,programType:PostsecondaryType)=>programType==='community-college'?stateCommunityCollegeName(life):stateUniversityName(life);
const programLabel=(programType:PostsecondaryType)=>programType==='community-college'?'community college':'university';
export const universityAcceptanceChance=(grades:number)=>Math.max(0,Math.min(100,grades));
export function parentUniversityPaymentChance(life:Life):number{
 const parents=life.family?.parents??[];
 const relationship=parents.length?parents.reduce((sum,parent)=>sum+(life.relationships?.[parent.id]?.strength??100),0)/parents.length:0;
 return Math.max(0,Math.min(100,relationship*.6+familyMoney(life.family)*.4));
}

export function graduationEvents():LifeEvent[]{
 return [
  {category:'Education',title:'High school graduation',icon:'🎓',text:'You graduated from high school. A whole new chapter is ahead.',acknowledge:true,choices:[{label:'OK',hint:'',outcome:'I graduated from high school.'}]},
  postGraduationEvent()
 ];
}
export function postGraduationEvent():LifeEvent{
 return {category:'Education',title:'Your next chapter',icon:'🧭',text:'What would you like to do after high school?',choices:[
  {label:'Apply to university',hint:'',outcome:'',universityDecision:{kind:'open-application'}},
  {label:'Look for a job',hint:'',outcome:'',universityDecision:{kind:'look-for-job'}},
  {label:'Take some time off',hint:'',outcome:'',universityDecision:{kind:'time-off'}}
 ]};
}
export function universityApplicationEvent(programType:PostsecondaryType='university',standalone=false):LifeEvent{
 const label=programLabel(programType),title=programType==='community-college'?'Community College':'University';
 return {category:'University',title,icon:programType==='community-college'?'🏫':'🏛',text:`Apply to ${label} today!`,majorSelect:true,mustChoose:true,choices:[
  {label:`Apply to ${label}`,hint:'',outcome:'',universityDecision:{kind:'submit-application',programType}},
  {label:'Nevermind',hint:'Return to your plans.',showInList:true,outcome:'',universityDecision:{kind:standalone?'cancel-application':'back-to-plans',programType}}
 ]};
}
export function universityPaymentEvent(life:Life,majorId:MajorId,scholarshipAvailable=true,parentsAvailable=true):LifeEvent{
 const major=majors.find(item=>item.id===majorId)!;
 const choices:LifeEvent['choices']=[];
 if(life.balance>=UNIVERSITY_TOTAL_COST)choices.push({label:'Pay with cash',hint:'',outcome:'',universityDecision:{kind:'pay-cash',majorId}});
 if(scholarshipAvailable)choices.push({label:'Apply for a scholarship',hint:'',outcome:'',universityDecision:{kind:'scholarship',majorId}});
 if(parentsAvailable&&life.family?.parents.length)choices.push({label:'Ask my parents to pay',hint:'',outcome:'',universityDecision:{kind:'parents',majorId}});
 choices.push({label:'Apply for a student loan',hint:'',outcome:'',universityDecision:{kind:'student-loan',majorId}});
 choices.push({label:"Nevermind, university isn't for me",hint:'Return to your plans.',showInList:true,outcome:'',universityDecision:{kind:'back-to-plans'}});
 return {category:'University',title:'University',icon:'🏛',mustChoose:true,text:`How will you pay for your ${major.name} program at ${stateUniversityName(life)}?\nAnnual tuition: ${dollars(UNIVERSITY_ANNUAL_TUITION)}\nProgram length: ${UNIVERSITY_YEARS} years\nTotal cost: ${dollars(UNIVERSITY_TOTAL_COST)}`,choices};}
const acknowledgement=(title:string,text:string,outcome:string,icon='🏛'):LifeEvent=>({category:'University',title,icon,text,acknowledge:true,choices:[{label:'OK',hint:'',outcome}]});
const enrolledEvent=(life:Life,majorId:MajorId):LifeEvent=>{
 const major=majors.find(item=>item.id===majorId)!;
 return acknowledgement('University enrollment','You are now enrolled in the '+major.name+' program at '+stateUniversityName(life)+'.','I enrolled in the '+major.name+' program at '+stateUniversityName(life)+'.');
};
const communityCollegeEnrolledEvent=(life:Life,majorId:MajorId):LifeEvent=>{
 const major=majors.find(item=>item.id===majorId)!;
 return acknowledgement('Community College enrollment','You are now enrolled in the '+major.name+' program at '+stateCommunityCollegeName(life)+'.','I enrolled in the '+major.name+' program at '+stateCommunityCollegeName(life)+'.','🏫');
};
function enroll(life:Life,majorId:MajorId,funding:'Cash'|'Scholarship'|'Parents'|'Student loan'):Life{
 const occupation=getOccupation(life);
 return {...life,occupation:{...occupation,school:university(life.age,stateUniversityName(life),majorId,life.lastHighSchoolGrades??50,UNIVERSITY_ANNUAL_TUITION,funding)}};
}
function enrollCommunityCollege(life:Life,majorId:MajorId):Life{
 const occupation=getOccupation(life);
 return {...life,occupation:{...occupation,school:communityCollege(life.age,stateCommunityCollegeName(life),majorId,life.lastHighSchoolGrades??50)}};
}

export function answerUniversityDecision(life:Life,kind:string,majorValue?:string,programType:PostsecondaryType='university'):Life|null{
 const pending=life.pendingEvent;
 if(!pending)return null;
 const remaining=pending.queue??[];
 if(kind==='open-application')return nextPending(life,universityApplicationEvent('university'),remaining);
 if(kind==='back-to-plans')return nextPending(life,postGraduationEvent(),remaining);
 if(kind==='cancel-application')return {...life,pendingEvent:remaining.length?{age:life.age,event:remaining[0],...(remaining.length>1?{queue:remaining.slice(1)}:{})}:undefined};
 if(kind==='look-for-job')return {...log(life,'I decided to look for a job after graduating from high school.'),pendingEvent:remaining.length?{age:life.age,event:remaining[0],...(remaining.length>1?{queue:remaining.slice(1)}:{})}:undefined};
 if(kind==='time-off')return {...log(life,'I decided to take some time off after graduating from high school.'),pendingEvent:remaining.length?{age:life.age,event:remaining[0],...(remaining.length>1?{queue:remaining.slice(1)}:{})}:undefined};
 if(!isMajor(majorValue))return life;
 const majorId=majorValue;
 const major=majors.find(item=>item.id===majorId)!;
 if(kind==='submit-application'){
  const name=schoolName(life,programType),grades=life.lastHighSchoolGrades??0,chance=universityAcceptanceChance(grades),accepted=seededRandom(life.id+':'+programType+':'+life.age+':'+majorId+':admission')()*100<chance;
  if(!accepted)return nextPending(log(life,'I applied to '+name+' to study '+major.name+', but I was rejected.'),acknowledgement(programType==='community-college'?'Community College application':'University application','Your application to study '+major.name+' at '+name+' has been rejected.','I was rejected by '+name+'.',programType==='community-college'?'🏫':'🏛'),remaining);
  if(programType==='community-college'){
   const enrolled=enrollCommunityCollege(life,majorId);
   return nextPending(log(enrolled,'I was accepted into the '+major.name+' program at '+name+'.'),acknowledgement('Community College acceptance','You have been accepted into the '+major.name+' program at '+name+'! Tuition is free.','I was accepted into the '+major.name+' program at '+name+'.','🏫'),[communityCollegeEnrolledEvent(enrolled,majorId),...remaining]);
  }
  const payment=universityPaymentEvent(life,majorId);
  return nextPending(log(life,'I was accepted into the '+major.name+' program at '+stateUniversityName(life)+'.'),acknowledgement('University acceptance','You have been accepted into the '+major.name+' program at '+stateUniversityName(life)+'!','I was accepted into the '+major.name+' program at '+stateUniversityName(life)+'.'),[payment,...remaining]);
 }
 if(kind==='pay-cash'){
  if(life.balance<UNIVERSITY_TOTAL_COST)return life;
  const paid=enroll({...life,balance:life.balance-UNIVERSITY_TOTAL_COST},majorId,'Cash');
  return nextPending(log(paid,'I paid '+dollars(UNIVERSITY_TOTAL_COST)+' in cash for university tuition.'),enrolledEvent(paid,majorId),remaining);
 }
 if(kind==='student-loan'){
  const enrolled=enroll({...life,studentLoan:createStudentLoan(stateUniversityName(life),majorId,UNIVERSITY_TOTAL_COST,life.age)},majorId,'Student loan');
  const borrowed=acknowledgement('Student loan','You took out a student loan to pay for your university tuition.','I took out a student loan to pay for my university tuition.');
  return nextPending(log(enrolled,'I took out a student loan to pay for my university tuition.'),borrowed,[enrolledEvent(enrolled,majorId),...remaining]);
 } if(kind==='scholarship'){
  if((life.lastHighSchoolGrades??0)===100){
   const enrolled=enroll(life,majorId,'Scholarship');
   const awarded=acknowledgement('University scholarship','Your application for a scholarship to university has been awarded!','I was awarded a university scholarship.');
   return nextPending(log(enrolled,'I was awarded a university scholarship.'),awarded,[enrolledEvent(enrolled,majorId),...remaining]);
  }
  const payment=universityPaymentEvent(life,majorId,false,true);
  return nextPending(log(life,'My application for a university scholarship was rejected.'),acknowledgement('University scholarship','Your application for a scholarship to university has been rejected.','My university scholarship application was rejected.'),[payment,...remaining]);
 }
 if(kind==='parents'){
  const chance=parentUniversityPaymentChance(life),accepted=seededRandom(life.id+':university:'+life.age+':'+majorId+':parents')()*100<chance;
  if(accepted){
   const enrolled=enroll(life,majorId,'Parents');
   const agreed=acknowledgement('University tuition','Your parents agreed to pay for your university program.','My parents agreed to pay for my university program.');
   return nextPending(log(enrolled,'My parents agreed to pay for my university program.'),agreed,[enrolledEvent(enrolled,majorId),...remaining]);
  }
  const payment=universityPaymentEvent(life,majorId,true,false);
  return nextPending(log(life,'My parents declined to pay for my university program.'),acknowledgement('University tuition','Your parents declined to pay for your university program.','My parents declined to pay for my university program.'),[payment,...remaining]);
 }
 return null;
}


