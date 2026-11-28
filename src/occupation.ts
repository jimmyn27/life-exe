import {initialRelationship} from './relationshipModel.ts';
import {advanceClassmate} from './npcSchool.ts';
import {advanceSchoolRoster,initialSchoolRoster,type SchoolPerson} from './schoolCommunity.ts';
import { familyMoney, seededRandom } from './family.ts';
import {playerHiddenStats,roleStat} from './characterStats.ts';
import type { Life } from './saves';
import {advanceWorkplaceRoster,ensureWorkplaceRoster,type WorkplacePerson} from './workplaces.ts';

export type School = { majorId?:string;credential?:'Associate'|'Bachelor';annualTuition?:number;funding?:'Free'|'Cash'|'Scholarship'|'Parents'|'Student loan'; name: string; level: 'Primary school' | 'Middle school' | 'Secondary school' | 'University'; startAge: number; duration: number; grades: number; popularity: number; transfers?:number; transferStages?: Array<'Primary school'|'Middle school'|'Secondary school'>; danceAskedIds?:string[]; yearActions?: SchoolAction[]; roster?: SchoolPerson[]; activityDetails?:Record<string,import('./schoolCommitments').Membership>; memberships?: string[]; activityAttempts?: Record<string,{age:number;accepted:boolean;count?:number}> };
export type Job = { actionAge?:number;usedActions?:import('./partTimeWork').WorkAction[];hoursRequestRejectedAge?:number;id?:string;hourlyWage?:number;weeklyHours?:number;positionId?:string;careerId?:string;category?:string;positionRank?:number;employmentRecordId?:string;employmentType?:'part-time'|'full-time';position: string; employer: string; salary: number; performance: number; startAge: number; hours: string };
export type EmploymentRecord={id:string;positionId?:string;careerId?:string;category?:string;employmentType?:'part-time'|'full-time';position:string;employer:string;startAge:number;endAge?:number;startingSalary:number;latestSalary:number;years:number};
export type WorkExperience={positions:Record<string,number>;careers:Record<string,number>;categories:Record<string,number>};
export type Occupation = { highestEducation: 'None' | 'Primary school' | 'Middle school' | 'Secondary school' | 'Associate degree' | 'University'; school: School | null; job: Job | null; jobs?: Job[]; droppedOut?:boolean; lastFullTimeRaiseRequestAge?:number;fullTimeApplicationAge?:number;failedApplicationIds?:string[];declinedOfferIds?:string[];employmentHistory?:EmploymentRecord[];workExperience?:WorkExperience;workRosterEmployer?:string;workRoster?:WorkplacePerson[] };
export const occupationJobs=(occupation:Occupation):Job[]=>occupation.jobs?.length?occupation.jobs:occupation.job?[occupation.job]:[];
export const withOccupationJobs=(occupation:Occupation,jobs:Job[]):Occupation=>({...occupation,jobs,job:jobs[0]??null});
export function beginEmployment(occupation:Occupation,job:Job):{occupation:Occupation;job:Job}{
 const history=occupation.employmentHistory??[],recordId=`${job.id??job.position}:${job.startAge}:${history.length}`,nextJob={...job,employmentRecordId:recordId};
 const record:EmploymentRecord={id:recordId,positionId:job.positionId,careerId:job.careerId,category:job.category,employmentType:job.employmentType,position:job.position,employer:job.employer,startAge:job.startAge,startingSalary:job.salary,latestSalary:job.salary,years:0};
 return {occupation:{...occupation,employmentHistory:[...history,record]},job:nextJob};
}
export function closeEmployment(occupation:Occupation,job:Job,age:number):Occupation{return {...occupation,employmentHistory:(occupation.employmentHistory??[]).map(record=>record.id===job.employmentRecordId?{...record,endAge:age,latestSalary:job.salary}:record)};}
const normalizeOccupation=(occupation:Occupation):Occupation=>withOccupationJobs(occupation,occupationJobs(occupation));
function ensureEmploymentHistory(occupation:Occupation,age:number):Occupation{
 let history=[...(occupation.employmentHistory??[])],workExperience=occupation.workExperience??{positions:{},careers:{},categories:{}};const jobs=occupationJobs(occupation).map((job,index)=>{if(job.employmentRecordId)return job;const years=Math.max(0,age-job.startAge),recordId=`legacy:${job.id??job.position}:${job.startAge}:${index}`;history.push({id:recordId,positionId:job.positionId,careerId:job.careerId,category:job.category,employmentType:job.employmentType,position:job.position,employer:job.employer,startAge:job.startAge,startingSalary:job.salary,latestSalary:job.salary,years});if(job.employmentType==='full-time'){if(job.positionId)workExperience={...workExperience,positions:{...workExperience.positions,[job.positionId]:Math.max(workExperience.positions[job.positionId]??0,years)}};if(job.careerId)workExperience={...workExperience,careers:{...workExperience.careers,[job.careerId]:Math.max(workExperience.careers[job.careerId]??0,years)}};if(job.category)workExperience={...workExperience,categories:{...workExperience.categories,[job.category]:Math.max(workExperience.categories[job.category]??0,years)}};}return {...job,employmentRecordId:recordId};});return {...withOccupationJobs(occupation,jobs),employmentHistory:history,workExperience};
}
export const university = (age:number,name='State University',majorId?:string,grades=78,annualTuition=15000,funding?:'Cash'|'Scholarship'|'Parents'|'Student loan'):School=>({name,level:'University',credential:'Bachelor',startAge:age,duration:4,grades,popularity:50,majorId,annualTuition,funding});
export const communityCollege = (age:number,name='State Community College',majorId?:string,grades=78):School=>({name,level:'University',credential:'Associate',startAge:age,duration:2,grades,popularity:50,majorId,annualTuition:0,funding:'Free'});
export const libraryJob = (age: number): Job => ({ position: 'Library assistant', employer: 'Riverside Library', salary: 32000, performance: 72, startAge: age, hours: 'Full time · 35 hours / week' });
export function schoolPopularity(life:Life,school:School):number {
 const classmates=(school.roster??initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline)).filter(p=>p.relation==='Classmate');
 return classmates.length?Math.round(classmates.reduce((total,p)=>total+(life.relationships?.[p.id]?.strength??p.strength),0)/classmates.length*10)/10:0;
}
function withPopularity(life:Life,occupation:Occupation):Occupation {return occupation.school?{...occupation,school:{...occupation.school,popularity:schoolPopularity(life,occupation.school)}}:occupation;}
export function getOccupation(life: Life): Occupation {
  if (life.occupation) {
    const saved=ensureEmploymentHistory(normalizeOccupation(life.occupation),life.age);
    if(saved.school && saved.school.level!=='University' && life.age>=6 && life.age<18){
      const level=life.age<10?'Primary school':life.age<14?'Middle school':'Secondary school';
      const changed=saved.school.level!==level;
      return ensureWorkplaceRoster(life,withPopularity(life,{...saved,highestEducation:life.age<10?'None':life.age<14?'Primary school':'Middle school',school:{...saved.school,level,startAge:life.age<10?6:life.age<14?10:14,duration:4,roster:changed?initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline):saved.school.roster??initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline),...(changed?{name:life.age<10?'Maplewood Elementary School':life.age<14?'Brookfield Middle School':'Brookfield High School',grades:initialGrades(life),memberships:[],activityDetails:{},activityAttempts:{}}:{})}}));
    }
    return ensureWorkplaceRoster(life,withPopularity(life,{...saved,school:saved.school?{...saved.school,roster:saved.school.roster??initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline)}:null}));
  }
  const school: School | null = life.age >= 6 && life.age < 10 ? { name: 'Maplewood Elementary School', level: 'Primary school', startAge: 6, duration: 4, grades: initialGrades(life), popularity: 50 } : life.age >= 10 && life.age < 18 ? { name: life.age<14?'Brookfield Middle School':'Brookfield High School', level: life.age<14?'Middle school':'Secondary school', startAge: life.age<14?10:14, duration: 4, grades: initialGrades(life), popularity: 50 } : null;
  const result: Occupation = { highestEducation: life.age >= 18 ? 'Secondary school' : life.age >= 14 ? 'Middle school' : life.age >= 10 ? 'Primary school' : 'None', school, job: null, jobs: [] };
  const employment = life.inbox?.find(mail => mail.event.category === 'Job offer' && mail.decision === 0);
  if (employment) { result.job = libraryJob(employment.age); result.jobs=[result.job]; }
  if(result.school) result.school.roster=initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline);
  return ensureWorkplaceRoster(life,withPopularity(life,result));
}
export function advanceOccupation(life: Life, age: number): Occupation {
  const current = getOccupation(life);
  const active=occupationJobs(current),activeRecords=new Map(active.map(job=>[job.employmentRecordId,job])),prior=current.workExperience??{positions:{},careers:{},categories:{}},workExperience:WorkExperience={positions:{...prior.positions},careers:{...prior.careers},categories:{...prior.categories}};
  for(const job of active.filter(item=>item.employmentType==='full-time')){if(job.positionId)workExperience.positions[job.positionId]=(workExperience.positions[job.positionId]??0)+1;if(job.careerId)workExperience.careers[job.careerId]=(workExperience.careers[job.careerId]??0)+1;if(job.category)workExperience.categories[job.category]=(workExperience.categories[job.category]??0)+1;}
  const employmentHistory=(current.employmentHistory??[]).map(record=>{const job=activeRecords.get(record.id);return job?{...record,latestSalary:job.salary,years:record.years+1}:record;});
  const occupation: Occupation = { ...current,employmentHistory,workExperience, school: current.school ? { ...current.school, yearActions: [], activityAttempts:{}, danceAskedIds:[], roster:advanceSchoolRoster(life.id,age,current.school.roster,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline) } : null };
  if (occupation.school && age >= occupation.school.startAge + occupation.school.duration) {
    if(occupation.school.level!=='Secondary school' || age>=18) occupation.highestEducation = occupation.school.credential==='Associate'?'Associate degree':occupation.school.level;
    occupation.school = null;
  }
  if (!occupation.droppedOut && (age === 6 || age === 10 || age === 14)) {
    const next = getOccupation({ ...life, occupation: undefined, inbox: undefined, age }).school;
    if(next && current.school?.roster) next.roster=advanceSchoolRoster(life.id,age,current.school.roster,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline);
    occupation.school = next;
  }
  return withPopularity({...life,age},advanceWorkplaceRoster({...life,age},occupation,age));
}
export const schoolYear = (life: Life, school: School) => Math.max(1, Math.min(school.duration, life.age - school.startAge + 1));
export type Contact = { id?: string; gender?: string; ageOffset?: number; subject?: string; strictness?:number; professionalism?:number; coolness?:number;position?:string;career?:string;slot?:string; name: string; relation: string; strength: number; group: string };
export function occupationContacts(life: Life): { work: Contact[]; school: Contact[] } {
  const occupation = getOccupation(life);
  return {
    work: occupationJobs(occupation).length ? occupation.workRoster??[{id:'grace-turner',name:'Grace Turner',relation:'Manager',strength:initialRelationship(life.id,'grace-turner',playerHiddenStats(life).Charisma,life.stats.Appearance),group:'Management',professionalism:roleStat(life.id+':grace-turner','professionalism'),coolness:roleStat(life.id+':grace-turner','coolness')},{id:'noah-reed',name:'Noah Reed',relation:'Coworker',strength:initialRelationship(life.id,'noah-reed',playerHiddenStats(life).Charisma,life.stats.Appearance),group:'Coworkers',professionalism:roleStat(life.id+':noah-reed','professionalism'),coolness:roleStat(life.id+':noah-reed','coolness')},{id:'priya-shah',name:'Priya Shah',relation:'Coworker',strength:initialRelationship(life.id,'priya-shah',playerHiddenStats(life).Charisma,life.stats.Appearance),group:'Coworkers',professionalism:roleStat(life.id+':priya-shah','professionalism'),coolness:roleStat(life.id+':priya-shah','coolness')}] : [],
    school: occupation.school ? occupation.school.roster??initialSchoolRoster(life.id,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline) : [],
  };
}
const clamp = (value: number) => Math.max(0,Math.min(100,value));
function initialGrades(life: Life) { return clamp(life.stats.Intelligence*.65+playerHiddenStats(life).Discipline*.35); }
export type SchoolAction = 'Study harder' | 'Study hard' | 'Join an activity' | 'Change schools' | 'Drop out' | 'Nurse' | 'Skip school' | 'School dance';
export const schoolActions=(age:number):SchoolAction[]=>age<10?['Change schools','Drop out','Nurse','Study harder']:age<14?['Change schools','Drop out','Nurse','Skip school','Study harder']:['Change schools','Nurse','School dance','Drop out','Skip school','Study harder'];
export const nextSchoolName=(life:Life,school:School)=>`${['Pinecrest','Riverside','Oakridge','Cedar Grove'][(school.transfers??0)%4]} ${schoolStage(life,school)}`;
export function schoolStage(life: Life, school: School): string { return school.level === 'University' ? school.credential==='Associate'?'Community College':'University' : life.age < 10 ? 'Elementary school' : life.age < 14 ? 'Middle school' : 'High school'; }
export function schoolName(_life: Life, school: School): string { return school.name; }
export function schoolAction(life: Life, requested: SchoolAction): Life {
 const action=requested==='Study hard'?'Study harder':requested,occupation=getOccupation(life),school=occupation.school;
 if(life.pendingEvent || !school || ![...schoolActions(life.age),'Join an activity'].includes(action) || action==='Join an activity' && life.age<10 || action==='Drop out' && life.age<16 || action==='School dance')return life;
 const used=school.yearActions?.includes(action) || action==='Study harder' && school.yearActions?.includes('Study hard');
 if(used && !['Study harder','Nurse','Skip school'].includes(action))return life;
 const stats={...life.stats},hiddenStats={...playerHiddenStats(life)},nextSchool={...school,yearActions:used?[...(school.yearActions??[])]:[...(school.yearActions??[]),action]},nextOccupation:Occupation={...occupation,school:nextSchool};
 const random=seededRandom(`${life.id}:school-action:${life.age}:${action}`);
 let text='';
 if(action==='Study harder'){if(!used){stats.Intelligence=clamp(stats.Intelligence+1);stats.Happiness=clamp(stats.Happiness-5);nextSchool.grades=clamp(school.grades+10);hiddenStats.Discipline=clamp(hiddenStats.Discipline+1);}text=used?['I had already pushed my studying as far as I could this year.','I tried another study session, but my mind needed a break.','I reviewed my notes again, but I could not improve any further this year.'][Math.floor(random()*3)]:'I studied harder and improved my grades and intelligence.';}
 if(action==='Join an activity'){stats.Happiness=clamp(stats.Happiness+2);text='I joined a school activity.';}
 if(action==='Nurse'){text=used?'The school nurse reprimanded me for trying to waste time in her office.':'The school nurse examined me and determined that I was fine.';}
 if(action==='Skip school'){if(!used){stats.Happiness=clamp(stats.Happiness+5);stats.Intelligence=clamp(stats.Intelligence-1);nextSchool.grades=clamp(school.grades-5);hiddenStats.Discipline=clamp(hiddenStats.Discipline-1);}text=used?'I skipped school again, but it did not affect my stats further.':'I skipped school. It was fun, but my grades and intelligence suffered.';}
 if(action==='Drop out'){nextOccupation.school=null;nextOccupation.droppedOut=true;text=school.level==='University'?'I dropped out of university.':'I dropped out of high school without a diploma.';}
 if(action==='Change schools'){
  if(school.level==='University')return life;
  if((school.transferStages??[]).includes(school.level)){text='My parents would not let me change schools again.';return {...life,log:[...life.log,{age:life.age,tag:'EDUCATION',text}]};}
  const parents=life.family?.parents??[];const relationship=parents.length?parents.reduce((sum,p)=>sum+(life.relationships?.[p.id]?.strength??(p.relation==='Mother'?86:79)),0)/parents.length:70;
  const allowed=random()<Math.min(.95,.1+relationship/150+familyMoney(life.family)/400);
  if(allowed){const serial=(school.transfers??0)+1;nextSchool.transfers=serial;nextSchool.transferStages=[...(school.transferStages??[]),school.level];nextSchool.name=nextSchoolName(life,school);nextSchool.roster=initialSchoolRoster(`${life.id}:transfer:${serial}`,life.age,playerHiddenStats(life).Charisma,life.stats.Intelligence,life.stats.Appearance,playerHiddenStats(life).Discipline).map(p=>advanceClassmate({...p,id:`transfer-${serial}-${p.id}`,gradeAge:undefined},life.id,life.age,true));nextSchool.memberships=[];nextSchool.activityDetails={};nextSchool.activityAttempts={};text=`My parents agreed to change schools. I enrolled at ${nextSchool.name}.`;}
  else text='My parents declined my request to change schools.';
 }
 if(nextOccupation.school)nextOccupation.school.popularity=schoolPopularity(life,nextOccupation.school);
 const studentLoan=action==='Drop out'&&school.level==='University'&&life.studentLoan?.status==='Deferred'?{...life.studentLoan,status:'Repayment' as const,repaymentStartAge:life.age}:life.studentLoan;
 return {...life,stats,hiddenStats,occupation:nextOccupation,...(studentLoan?{studentLoan}:{}),log:[...life.log,{age:life.age,tag:'EDUCATION',text}]};
}
