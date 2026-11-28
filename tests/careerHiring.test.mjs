import test from 'node:test';
import assert from 'node:assert/strict';
import {careers,positions} from '../src/catalogs/us/fullTimeCareers.ts';
import {FULL_TIME_JOB_COUNT,acceptFullTimeJob,acceptMilitaryJob,applyAutomaticPromotion,careerEmoji,careerSalaryText,careerTitleFor,employerForPosition,experienceRequirementText,fullTimeVacancies,militaryBranches,militaryEntryBlockedReason,militaryOfficerEligible,militaryVacancy,qualificationRejection,requestFullTimeRaise,resolveSalaryNegotiation,vacancyEligibility,workplaceGroupFor,workplaceGroupForPosition,workplaceGroupsFor} from '../src/careerHiring.ts';
import {advanceOccupation,getOccupation,occupationContacts,occupationJobs,withOccupationJobs} from '../src/occupation.ts';

const life=(id='career-hiring',age=24)=>({id,name:'Alex Smith',city:'New York City',age,birthYear:2000,balance:0,stats:{Health:80,Happiness:70,Appearance:70,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:70,Creativity:70,Discipline:60,Fertility:50,Karma:50},log:[],occupation:{...getOccupation({id,name:'Alex Smith',city:'New York City',age,birthYear:2000,balance:0,stats:{Health:80,Happiness:70,Appearance:70,Intelligence:70},hiddenStats:{Athleticism:50,Charisma:70,Creativity:70,Discipline:60,Fertility:50,Karma:50},log:[]}),highestEducation:'University'}});

test('workbook career catalog has stable ladders with salary and experience requirements',()=>{
 assert.equal(positions.length,472);
 assert.equal(careers.length,157);
 assert.equal(careers.some(career=>career.name==='Corporate Law'),false);
 for(const position of positions){
  assert.ok(position.salaryRange[0]>0&&position.salaryRange[1]>position.salaryRange[0]);
  assert.ok(Number.isInteger(position.experience)&&position.experience>=0);
  assert.ok(position.education);
 }
});

test('public safety uses the approved ladders and geographic department names',()=>{
 const expected=new Map([
  ['City Police',['Cadet','Police Officer','Corporal','Sergeant','Lieutenant','Captain']],
  ['State Police',['Cadet','Trooper','Corporal','Sergeant','Lieutenant','Captain']],
  ['Fire Department',['Probationary Firefighter','Firefighter','Driver Engineer','Lieutenant','Captain']],
  ['EMS',['Emergency Medical Responder','Emergency Medical Technician','Advanced Emergency Medical Technician','Paramedic']],
  ['Corrections',['Junior Corrections Officer','Corrections Officer','Senior Corrections Officer']],
 ]);
 for(const [career,titles] of expected){
  const ladder=positions.filter(position=>position.career===career);
  assert.ok(ladder.every(position=>position.category==='Public Safety'));
  assert.deepEqual(ladder.map(position=>position.title),titles);
 }
 const current=life();
 assert.equal(employerForPosition(current,positions.find(position=>position.career==='City Police')),'New York City Police Department');
 assert.equal(employerForPosition(current,positions.find(position=>position.career==='State Police')),'New York State Police');
 assert.equal(employerForPosition(current,positions.find(position=>position.career==='Fire Department')),'New York City Fire Department');
});

test('government careers are separate from public safety',()=>{
 const government=positions.filter(position=>position.category==='Government');
 assert.deepEqual([...new Set(government.map(position=>position.career))],['Government Policy','Lobbying','Tax Administration','City Planning']);
 assert.ok(government.length>0);
 assert.equal(positions.some(position=>position.category==='Public Safety and Government'),false);
});

test('government includes the city planning ladder',()=>{
 const planning=positions.filter(position=>position.career==='City Planning');
 assert.deepEqual(planning.map(position=>position.title),['Junior City Planner','City Planner','Senior City Planner']);
 assert.ok(planning.every(position=>position.category==='Government'&&position.education==='University'));
 assert.equal(careerEmoji(planning[0]),'🏙️');
});

test('religious careers use the approved ladders, education, and gender requirements',()=>{
 const priesthood=positions.filter(position=>position.career==='Priesthood');
 const sisterhood=positions.filter(position=>position.career==='Sisterhood');
 assert.deepEqual(priesthood.map(position=>[position.title,position.education]),[['Deacon','University'],['Priest','Graduate School'],['Bishop','Graduate School']]);
 assert.deepEqual(sisterhood.map(position=>[position.title,position.education]),[['Nun','High School/GED']]);
 const male={...life(),family:{gender:'Male'}};
 const female={...life(),family:{gender:'Female'}};
 const deacon={...fullTimeVacancies(male).find(vacancy=>vacancy.positionId===priesthood[0].id),positionId:priesthood[0].id,careerId:priesthood[0].careerId,education:priesthood[0].education,experience:priesthood[0].experience};
 const nun={...fullTimeVacancies(female).find(vacancy=>vacancy.positionId===sisterhood[0].id),positionId:sisterhood[0].id,careerId:sisterhood[0].careerId,education:sisterhood[0].education,experience:sisterhood[0].experience};
 assert.equal(vacancyEligibility(male,deacon).gender,true);
 assert.equal(vacancyEligibility(female,deacon).reason,'Male only');
 assert.equal(vacancyEligibility(female,nun).gender,true);
 assert.equal(vacancyEligibility(male,nun).reason,'Female only');
 const priest={...deacon,positionId:priesthood[1].id,education:priesthood[1].education,experience:priesthood[1].experience};
 assert.equal(vacancyEligibility(male,priest).reason,'Graduate School required');
});

test('sales and service uses the revised retail, food, casino, and massage ladders',()=>{
 const expected=new Map([
  ['Retail',['Junior Sales Associate','Sales Associate','Senior Sales Associate']],
  ['Fast Food',['Junior Crew Member','Crew Member','Senior Crew Member']],
  ['Grocery',['Junior Grocery Clerk','Grocery Clerk','Senior Grocery Clerk']],
  ['Baking',['Apprentice Baker','Baker','Master Baker']],
  ['Butchery',['Apprentice Butcher','Butcher','Master Butcher']],
  ['Casino',['Dealer','Floorperson','Pit Boss']],
  ['Massage Therapy',['Apprentice Massage Therapist','Massage Therapist','Master Massage Therapist']],
 ]);
 for(const [career,titles] of expected)assert.deepEqual(positions.filter(position=>position.career===career).map(position=>position.title),titles);
 const floorperson=positions.find(position=>position.career==='Casino'&&position.title==='Floorperson');
 assert.equal(careerTitleFor({...life(),family:{gender:'Male'}},floorperson),'Floorman');
 assert.equal(careerTitleFor({...life(),family:{gender:'Female'}},floorperson),'Floorwoman');
});

test('career emojis use specific service and industry symbols',()=>{
 const expected=new Map([['Bartending','🍸'],['Barber','💈'],['Fast Food','🍔'],['Culinary','🍳'],['Butchery','🥩'],['Corporate Sales','💰'],['Oil and Gas','🛢️'],['Car Dealership','🚘'],['Corrections','🔒'],['EMS','🚑'],['Fire Department','🚒'],['Government Policy','🏛️'],['Mental Health Therapy','🧠'],['Public Relations','📣'],['Real Estate','🏠']]);
 for(const [career,emoji] of expected)assert.equal(careerEmoji(positions.find(position=>position.career===career)),emoji);
});

test('science includes the new three-position specialties',()=>{
 const expected=[
  ['Astronomy',['Junior Astronomer','Astronomer','Senior Astronomer'],'🔭'],
  ['Meteorology',['Junior Meteorologist','Meteorologist','Senior Meteorologist'],'🌦️'],
  ['Marine Biology',['Junior Marine Biologist','Marine Biologist','Senior Marine Biologist'],'🐋'],
  ['Forensic Science',['Junior Forensic Scientist','Forensic Scientist','Senior Forensic Scientist'],'🔍'],
 ];
 for(const [career,titles,emoji] of expected){
  const ladder=positions.filter(position=>position.career===career);
  assert.deepEqual(ladder.map(position=>position.title),titles);
  assert.deepEqual(ladder.map(position=>position.education),['University','Graduate School','Graduate School']);
  assert.equal(careerEmoji(ladder[0]),emoji);
 }
});

test('technology includes the approved new three-position careers',()=>{
 const expected=[
  ['Network Administration',['Junior Network Administrator','Network Administrator','Senior Network Administrator'],['Community College','University','University'],'🌐'],
  ['Database Administration',['Junior Database Administrator','Database Administrator','Senior Database Administrator'],['Community College','University','University'],'🗄️'],
  ['Cloud Engineering',['Junior Cloud Engineer','Cloud Engineer','Senior Cloud Engineer'],['University','University','University'],'☁️'],
  ['Web Development',['Junior Web Developer','Web Developer','Senior Web Developer'],['Community College','University','University'],'🌍'],
 ];
 for(const [career,titles,education,emoji] of expected){
  const ladder=positions.filter(position=>position.career===career);
  assert.deepEqual(ladder.map(position=>position.title),titles);
  assert.deepEqual(ladder.map(position=>position.education),education);
  assert.equal(careerEmoji(ladder[0]),emoji);
 }
 assert.equal(positions.some(position=>position.career==='Quality Assurance'),false);
});

test('transportation uses the revised shipping and postal ladders',()=>{
 assert.deepEqual(positions.filter(position=>position.career==='Shipping').map(position=>position.title),['Deckhand']);
 assert.deepEqual(positions.filter(position=>position.career==='Postal Service').map(position=>position.title),['Junior Mail Carrier','Mail Carrier','Senior Mail Carrier']);
});

test('manufacturing includes the approved single-position careers',()=>{
 const manufacturing=positions.filter(position=>position.category==='Manufacturing');
 const approved=[['Textile Manufacturing','Textile Worker','None','🧵'],['Food Manufacturing','Food Processing Worker','None','🥫'],['Electronics Manufacturing','Electronics Assembler','High School/GED','🔌'],['Packaging','Packaging Worker','None','📦']];
 for(const [career,title,education,emoji] of approved){
  const ladder=manufacturing.filter(position=>position.career===career);
  assert.equal(ladder.length,1);
  assert.equal(ladder[0].title,title);
  assert.equal(ladder[0].education,education);
  assert.equal(careerEmoji(ladder[0]),emoji);
 }
});

test('law includes the court administration clerk ladder',()=>{
 const court=positions.filter(position=>position.career==='Court Administration');
 assert.deepEqual(court.map(position=>position.title),['Junior Court Clerk','Court Clerk','Senior Court Clerk']);
 assert.deepEqual(court.map(position=>position.education),['High School/GED','Community College','Community College']);
 assert.equal(careerEmoji(court[0]),'🏛️');
});

test('healthcare uses the revised nursing ladder and includes optometry',()=>{
 const nursing=positions.filter(position=>position.career==='Nursing');
 const optometry=positions.filter(position=>position.career==='Optometry');
 assert.deepEqual(nursing.map(position=>position.title),['Practical Nurse','Registered Nurse','Charge Nurse']);
 assert.deepEqual(nursing.map(position=>position.education),['Community College','Community College','University']);
 assert.deepEqual(optometry.map(position=>position.title),['Junior Optometrist','Optometrist','Senior Optometrist']);
 assert.ok(optometry.every(position=>position.education==='Medical School'));
 assert.equal(careerEmoji(optometry[0]),'👁️');
});

test('surgery uses the approved junior-to-senior titles and psychologists use the brain emoji',()=>{
 assert.deepEqual(positions.filter(position=>position.career==='Surgery').map(position=>position.title),['Junior Surgeon','Surgeon','Senior Surgeon']);
 assert.equal(careerEmoji(positions.find(position=>position.career==='Psychology')),'🧠');
});

test('engineering includes the approved new disciplines only',()=>{
 const engineering=positions.filter(position=>position.category==='Engineering');
 for(const career of ['Aerospace Engineering','Chemical Engineering','Biomedical Engineering','Environmental Engineering']){
  const ladder=engineering.filter(position=>position.career===career);
  assert.equal(ladder.length,3);
  assert.deepEqual(ladder.map(position=>position.education),['University','University','Graduate School']);
 }
 assert.ok(!engineering.some(position=>position.career==='Industrial Engineering'));
 assert.ok(!engineering.some(position=>position.career==='Robotics Engineering'));
 assert.equal(careerEmoji(engineering.find(position=>position.career==='Aerospace Engineering')),'✈️');
 assert.equal(careerEmoji(engineering.find(position=>position.career==='Chemical Engineering')),'🧪');
 assert.equal(careerEmoji(engineering.find(position=>position.career==='Biomedical Engineering')),'🧬');
 assert.equal(careerEmoji(engineering.find(position=>position.career==='Environmental Engineering')),'🌱');
});

test('energy careers use one roughneck role and include sanitation work',()=>{
 const oilAndGas=positions.filter(position=>position.career==='Oil and Gas');
 const sanitation=positions.filter(position=>position.career==='Waste Management');
 assert.deepEqual(oilAndGas.map(position=>position.title),['Roughneck']);
 assert.equal(oilAndGas[0].experience,0);
 assert.deepEqual(sanitation.map(position=>position.title),['Sanitation Worker']);
 assert.equal(sanitation[0].experience,0);
 assert.equal(careerEmoji(sanitation[0]),'🗑️');
});

test('art galleries and museums are separate three-position careers',()=>{
 const gallery=positions.filter(position=>position.career==='Art Gallery');
 const museum=positions.filter(position=>position.career==='Museum');
 assert.deepEqual(gallery.map(position=>position.title),['Gallery Attendant','Gallery Assistant','Gallery Curator']);
 assert.deepEqual(museum.map(position=>position.title),['Museum Attendant','Museum Assistant','Museum Curator']);
 assert.notEqual(gallery[0].careerId,museum[0].careerId);
 assert.equal(careerEmoji(gallery[0]),'🖼️');
 assert.equal(careerEmoji(museum[0]),'🏛️');
});

test('creative arts uses cinematography titles and includes illustration',()=>{
 const cinematography=positions.filter(position=>position.career==='Cinematography');
 const illustration=positions.filter(position=>position.career==='Illustration');
 assert.deepEqual(cinematography.map(position=>position.title),['Junior Camera Operator','Camera Operator','Senior Camera Operator']);
 assert.deepEqual(illustration.map(position=>position.title),['Junior Illustrator','Illustrator','Senior Illustrator']);
 assert.ok(!positions.some(position=>position.career==='Film Production'));
 assert.equal(careerEmoji(cinematography[0]),'🎥');
 assert.equal(careerEmoji(illustration[0]),'🖌️');
});

test('journalism and reporting use separate career ladders',()=>{
 assert.deepEqual(positions.filter(position=>position.career==='Journalism').map(position=>position.title),['Junior Journalist','Journalist','Senior Journalist']);
 assert.deepEqual(positions.filter(position=>position.career==='Reporting').map(position=>position.title),['Junior Reporter','Reporter','Senior Reporter']);
});

test('bank tellers and bankers are separate careers at the same bank',()=>{
 const teller=positions.find(position=>position.title==='Junior Bank Teller');
 const banker=positions.find(position=>position.title==='Junior Banker');
 const lender=positions.find(position=>position.title==='Junior Loan Officer');
 assert.equal(teller.career,'Bank Teller');
 assert.equal(banker.career,'Banker');
 assert.equal(teller.education,'High School/GED');
 assert.notEqual(teller.careerId,banker.careerId);
 assert.equal(workplaceGroupFor(teller),workplaceGroupFor(banker));
 assert.equal(workplaceGroupFor(teller),workplaceGroupFor(lender));
 assert.equal(employerForPosition(life(),teller),employerForPosition(life(),banker));
 assert.equal(employerForPosition(life(),teller),employerForPosition(life(),lender));
});

test('business and finance includes the approved careers and education gates',()=>{
 const business=positions.filter(position=>position.category==='Business & Finance');
 assert.ok(business.some(position=>position.career==='Stock Brokerage'));
 assert.ok(!business.some(position=>position.career==='Securities Brokerage'));
 for(const career of ['Lending','Financial Advising','Actuarial'])assert.equal(business.filter(position=>position.career===career).length,3);
 assert.ok(!business.some(position=>position.career==='Compliance'));
 assert.equal(business.find(position=>position.title==='Junior Accountant').education,'Community College');
 assert.equal(business.find(position=>position.title==='Accountant').education,'University');
 assert.equal(business.find(position=>position.title==='Senior Accountant').education,'University');
 assert.equal(careerEmoji(business.find(position=>position.career==='Lending')),'🏦');
 assert.equal(careerEmoji(business.find(position=>position.career==='Financial Advising')),'📊');
 assert.equal(careerEmoji(business.find(position=>position.career==='Actuarial')),'🧮');
 assert.equal(careerEmoji(business.find(position=>position.career==='Insurance')),'📑');
});

test('financial advisors can work at either the shared bank or an advisory firm',()=>{
 const advisor=positions.find(position=>position.title==='Junior Financial Advisor');
 const teller=positions.find(position=>position.title==='Junior Bank Teller');
 assert.deepEqual(workplaceGroupsFor(advisor),['retail-banking','financial-advising']);
 const placements=new Map();
 for(let age=18;age<60;age++){
  const current=life('advisor-workplaces',age),group=workplaceGroupForPosition(current,advisor);
  placements.set(group,employerForPosition(current,advisor));
  if(group==='retail-banking')assert.equal(employerForPosition(current,advisor),employerForPosition(current,teller));
 }
 assert.ok(placements.has('retail-banking'));
 assert.ok(placements.has('financial-advising'));
 assert.match(placements.get('retail-banking'),/ Bank$/);
 assert.match(placements.get('financial-advising'),/Financial Advisory Firm$/);
});

test('related careers share realistic employers while keeping separate ladders',()=>{
 const current=life('shared-workplaces',30);
 const employer=(career)=>employerForPosition(current,positions.find(position=>position.career===career));
 assert.equal(employer('Hotel'),employer('Hotel Housekeeping'));
 assert.equal(employer('Restaurant'),employer('Culinary'));
 assert.equal(employer('Nursing'),employer('Medicine'));
 assert.equal(employer('Medicine'),employer('Surgery'));
 assert.equal(employer('Paralegal'),employer('Law Firm'));
 assert.equal(employer('Commercial Pilot'),employer('Flight Attendant'));
 assert.match(employer('Priesthood'),/ Diocese$/);
 assert.match(employer('Sisterhood'),/ Convent$/);
 assert.notEqual(employer('Priesthood'),employer('Sisterhood'));
 assert.equal(employer('Government Policy'),employer('Tax Administration'));
 assert.equal(employer('Tax Administration'),employer('City Planning'));
});

test('banks keep the approved eleven-person roster and replace one same-role employee yearly',()=>{
 const current=life('bank-roster',24),position=positions.find(item=>item.career==='Bank Teller'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),before=occupationContacts(hired).work;
 assert.equal(before.filter(person=>person.relation==='Manager').length,1);
 const coworkers=before.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Bank Teller':3,Banker:2,Lending:1,'Financial Advising':2,Security:1,Janitorial:1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
 const age=hired.age+1,advanced={...hired,age,occupation:advanceOccupation(hired,age)},after=occupationContacts(advanced).work,beforeIds=new Set(before.map(person=>person.id)),afterIds=new Set(after.map(person=>person.id)),departed=before.find(person=>!afterIds.has(person.id)),replacement=after.find(person=>!beforeIds.has(person.id));
 assert.equal([...beforeIds].filter(id=>!afterIds.has(id)).length,1);
 assert.equal([...afterIds].filter(id=>!beforeIds.has(id)).length,1);
 assert.equal(replacement.relation,departed.relation);
 assert.equal(replacement.career,departed.career);
 assert.equal(replacement.slot,departed.slot);
 let rolling=advanced,managerId=after.find(person=>person.relation==='Manager').id,managerReplaced=false;
 for(let nextAge=age+1;nextAge<=age+40;nextAge++){rolling={...rolling,age:nextAge,occupation:advanceOccupation(rolling,nextAge)};const nextManager=occupationContacts(rolling).work.find(person=>person.relation==='Manager').id;if(nextManager!==managerId){managerReplaced=true;break;}managerId=nextManager;}
 assert.equal(managerReplaced,true);
});

test('hospitals keep the approved fifteen-person roster and randomize valid position levels',()=>{
 const current=life('hospital-roster',30),position=positions.find(item=>item.career==='Nursing'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,14);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Nursing:5,Medicine:3,Surgery:2,Psychology:1,'Physical Therapy':1,Pharmacy:1,Janitorial:1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
 const age=hired.age+1,advanced={...hired,age,occupation:advanceOccupation(hired,age)},after=occupationContacts(advanced).work,beforeIds=new Set(roster.map(person=>person.id)),afterIds=new Set(after.map(person=>person.id)),departed=roster.find(person=>!afterIds.has(person.id)),replacement=after.find(person=>!beforeIds.has(person.id));
 assert.equal([...beforeIds].filter(id=>!afterIds.has(id)).length,1);
 assert.equal([...afterIds].filter(id=>!beforeIds.has(id)).length,1);
 assert.equal(replacement.relation,departed.relation);
 assert.equal(replacement.career,departed.career);
 assert.equal(replacement.slot,departed.slot);
});

test('schools keep the approved eleven-person roster without a security guard',()=>{
 const current=life('school-workplace-roster',26),position=positions.find(item=>item.career==='School'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ School$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{School:6,Psychology:1,'Social Work':1,Library:1,Janitorial:1});
 assert.equal(coworkers.some(person=>person.career==='Security'),false);
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('hotels keep the approved eleven-person roster without HR or security',()=>{
 const current=life('hotel-workplace-roster',25),position=positions.find(item=>item.career==='Hotel'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Hotel$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Hotel:4,'Hotel Housekeeping':3,Restaurant:1,Culinary:1,Janitorial:1});
 assert.equal(coworkers.some(person=>['Human Resources','Security'].includes(person.career)),false);
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('restaurants keep the approved eleven-person roster with two bartenders and no janitor',()=>{
 const current=life('restaurant-workplace-roster',23),position=positions.find(item=>item.career==='Restaurant'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Restaurant$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Restaurant:4,Culinary:4,Bartending:2});
 assert.equal(coworkers.some(person=>person.career==='Janitorial'),false);
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('grocery stores keep the approved nine-person roster with bakers and butchers',()=>{
 const current=life('grocery-workplace-roster',22),position=positions.find(item=>item.career==='Grocery'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Market$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,8);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Grocery:4,Baking:2,Butchery:2});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('law firms keep the approved eleven-person roster with lawyers and paralegals',()=>{
 const current=life('law-firm-workplace-roster',31),position=positions.find(item=>item.career==='Paralegal'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Law Group$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Law Firm':7,Paralegal:3});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('corporate offices keep the approved thirteen-person mixed-career roster',()=>{
 const current=life('corporate-office-workplace-roster',29),position=positions.find(item=>item.career==='Corporate Finance'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Metro Corporation',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Corporation$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,12);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Corporate Finance':2,'Business Analysis':2,'Business Operations':2,'Corporate Sales':2,'Human Resources':1,Accounting:2,'IT Support':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('technology companies keep the approved thirteen-person mixed-career roster',()=>{
 const current=life('technology-company-workplace-roster',27),position=positions.find(item=>item.career==='Software Development'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Technology Solutions$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,12);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Software Development':3,'IT Support':2,Cybersecurity:1,'Data Analysis':2,'Network Administration':1,'Database Administration':1,'Cloud Engineering':1,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('city government keeps the approved eleven-person mixed-career roster',()=>{
 const current=life('city-government-workplace-roster',28),position=positions.find(item=>item.career==='Government Policy'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(vacancy.employer,'New York City City Government');
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Government Policy':3,'Tax Administration':3,'City Planning':3,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('airlines keep the approved eleven-person roster with pilots, flight attendants, and baggage handlers',()=>{
 const current=life('airline-workplace-roster',30),position=positions.find(item=>item.career==='Commercial Pilot'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Airlines$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,10);
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Commercial Pilot':3,'Flight Attendant':5,Airport:2});
 assert.ok(coworkers.filter(person=>person.career==='Airport').every(person=>person.position==='Baggage Handler'));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('city police departments keep eight police employees and one manager',()=>{
 const current=life('city-police-workplace-roster',28),position=positions.find(item=>item.career==='City Police'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(vacancy.employer,'New York City Police Department');
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,8);
 assert.ok(coworkers.every(person=>person.career==='City Police'));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career==='City Police'&&candidate.title===person.position)));
});

for(const [career,employer] of [['State Police','New York State Police'],['Fire Department','New York City Fire Department']])test(`${career} workplaces keep eight employees and one manager`,()=>{
 const current=life(`${career.toLowerCase().replaceAll(' ','-')}-workplace-roster`,28),position=positions.find(item=>item.career===career&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(vacancy.employer,employer);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,8);
 assert.ok(coworkers.every(person=>person.career===career));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===career&&candidate.title===person.position)));
});

for(const career of ['EMS','Corrections'])test(`${career} workplaces keep six employees and one manager`,()=>{
 const current=life(`${career.toLowerCase()}-workplace-roster`,28),position=positions.find(item=>item.career===career&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career===career));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===career&&candidate.title===person.position)));
});

for(const [career,suffix] of [['Priesthood',' Diocese'],['Sisterhood',' Convent']])test(`${career} workplaces keep six employees and one manager`,()=>{
 const current={...life(`${career.toLowerCase()}-workplace-roster`,30),family:{gender:career==='Priesthood'?'Male':'Female',parents:[],siblings:[]}},position=positions.find(item=>item.career===career&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.ok(vacancy.employer.endsWith(suffix));
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career===career));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===career&&candidate.title===person.position)));
});

test('casinos keep six casino employees, two bartenders, two security guards, and one manager',()=>{
 const current=life('casino-workplace-roster',28),position=positions.find(item=>item.career==='Casino'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Casino$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Casino:6,Bartending:2,Security:2});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('retail stores keep six retail employees and one manager',()=>{
 const current=life('retail-store-workplace-roster',24),position=positions.find(item=>item.career==='Retail'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Retail Store$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career==='Retail'));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career==='Retail'&&candidate.title===person.position)));
});

test('fast food restaurants keep six fast food employees and one manager',()=>{
 const current=life('fast-food-workplace-roster',24),position=positions.find(item=>item.career==='Fast Food'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Fast Food Restaurant$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career==='Fast Food'));
});

test('car dealerships keep four sales employees, four automotive employees, and one manager',()=>{
 const current=life('car-dealership-workplace-roster',26),position=positions.find(item=>item.career==='Car Dealership'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Car Dealership$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Car Dealership':4,Automotive:4});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('beauty salons keep the approved mixed-service roster and one manager',()=>{
 const current=life('beauty-salon-workplace-roster',26),position=positions.find(item=>item.career==='Hairdressing'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Beauty Salon$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Hairdressing:4,'Nail Technician':3,'Massage Therapy':2,'Makeup Artistry':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('barbershops keep four barbers and one manager',()=>{
 const current=life('barbershop-workplace-roster',26),position=positions.find(item=>item.career==='Barber'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Barbershop$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,4);
 assert.ok(coworkers.every(person=>person.career==='Barber'));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career==='Barber'&&candidate.title===person.position)));
});

for(const [career,suffix,count] of [['Tattoo Artistry',' Tattoo Studio',4],['Real Estate',' Real Estate Agency',6]])test(`${career} workplaces keep the approved roster and one manager`,()=>{
 const current=life(`${career.toLowerCase().replaceAll(' ','-')}-workplace-roster`,26),position=positions.find(item=>item.career===career&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.ok(vacancy.employer.endsWith(suffix));
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,count);
 assert.ok(coworkers.every(person=>person.career===career));
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===career&&candidate.title===person.position)));
});

test('security companies keep six guards and one manager',()=>{
 const current=life('security-company-workplace-roster',26),position=positions.find(item=>item.career==='Security'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Metro Security',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career==='Security'));
});

test('strip clubs keep six dancers, two bartenders, two guards, and one manager',()=>{
 const current=life('strip-club-workplace-roster',26),position=positions.find(item=>item.career==='Strip Club'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Strip Club$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Strip Club':6,Bartending:2,Security:2});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('bakeries keep six bakers and one manager',()=>{
 const current=life('bakery-workplace-roster',26),position=positions.find(item=>item.career==='Baking'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Riverside Bakery',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.equal(coworkers.length,6);
 assert.ok(coworkers.every(person=>person.career==='Baking'));
});

test('accounting firms keep six accountants, one IT employee, one HR employee, and one manager',()=>{
 const current=life('accounting-firm-workplace-roster',28),position=positions.find(item=>item.career==='Accounting'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Metro Accounting',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Accounting$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Accounting:6,'IT Support':1,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('investment firms keep four investment bankers, three stockbrokers, two corporate finance employees, one HR employee, and one manager',()=>{
 const current=life('investment-firm-workplace-roster',30),position=positions.find(item=>item.career==='Investment Banking'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Investment Firm$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Investment Banking':4,'Stock Brokerage':3,'Corporate Finance':2,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('insurance companies keep six insurance employees, one accountant, one HR employee, and one manager',()=>{
 const current=life('insurance-company-workplace-roster',28),position=positions.find(item=>item.career==='Insurance'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Insurance Company$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Insurance:6,Accounting:1,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('financial advisory firms keep six advisors, one accountant, one HR employee, and one manager',()=>{
 const current=life('financial-advisory-workplace-roster',30),position=positions.find(item=>item.career==='Financial Advising'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Riverside Financial Advisory Firm',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Financial Advising':6,Accounting:1,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('business consulting firms keep three analysts, three operations employees, one economist, one accountant, one HR employee, and one manager',()=>{
 const current=life('business-consulting-workplace-roster',30),position=positions.find(item=>item.career==='Economics'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Business Consulting Firm$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Business Analysis':3,'Business Operations':3,Economics:1,Accounting:1,'Human Resources':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('news organizations keep four journalists, two reporters, one editor, one photographer, two camera people, and one manager',()=>{
 const current=life('news-organization-workplace-roster',28),position=positions.find(item=>item.career==='Journalism'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ News Organization$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Journalism:4,Reporting:2,Publishing:1,Photography:1,Cinematography:2});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('publishing houses keep four editors, three copywriters, one graphic designer, and one manager',()=>{
 const current=life('publishing-house-workplace-roster',28),position=positions.find(item=>item.career==='Publishing'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:'Riverside Publishing House',education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Publishing:4,Copywriting:3,'Graphic Design':1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('art galleries keep five gallery employees, two illustrators, one archivist, and one manager',()=>{
 const current=life('art-gallery-workplace-roster',28),position=positions.find(item=>item.career==='Art Gallery'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Art Gallery$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{'Art Gallery':5,Illustration:2,Archives:1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('museums keep five museum employees, two archaeologists, one archivist, and one manager',()=>{
 const current=life('museum-workplace-roster',28),position=positions.find(item=>item.career==='Museum'&&item.rank===1),vacancy={id:`full-time:${current.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:position.title,employer:employerForPosition(current,position),education:position.education,experience:position.experience,postedSalary:position.salaryRange[0],salaryRange:position.salaryRange,weeklyHours:40},hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),roster=occupationContacts(hired).work;
 assert.match(vacancy.employer,/ Museum$/);
 assert.equal(roster.filter(person=>person.relation==='Manager').length,1);
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 assert.deepEqual(Object.fromEntries([...new Set(coworkers.map(person=>person.career))].map(career=>[career,coworkers.filter(person=>person.career===career).length])),{Museum:5,Archaeology:2,Archives:1});
 assert.ok(coworkers.every(person=>positions.some(candidate=>candidate.career===person.career&&candidate.title===person.position)));
});

test('agriculture has four single-position careers with a gendered fishing title',()=>{
 const agriculture=positions.filter(position=>position.category==='Agriculture and Primary Industries');
 assert.deepEqual(agriculture.map(position=>[position.career,position.title]),[['Farming','Farmer'],['Fishing','Fisher'],['Ranching','Rancher'],['Beekeeping','Beekeeper']]);
 assert.ok(agriculture.every(position=>position.experience===0));
 const fisher=agriculture.find(position=>position.career==='Fishing');
 assert.equal(careerTitleFor({...life(),family:{gender:'Male'}},fisher),'Fisherman');
 assert.equal(careerTitleFor({...life(),family:{gender:'Female'}},fisher),'Fisherwoman');
 assert.equal(careerEmoji(agriculture.find(position=>position.career==='Farming')),'🌾');
 assert.equal(careerEmoji(fisher),'🎣');
 assert.equal(careerEmoji(agriculture.find(position=>position.career==='Ranching')),'🐄');
 assert.equal(careerEmoji(agriculture.find(position=>position.career==='Beekeeping')),'🐝');
});

test('agriculture uses distinct fixed salary bands with no entry requirements',()=>{
 const expected=new Map([
  ['Farming',[32000,50000]],
  ['Fishing',[30000,48000]],
  ['Ranching',[34000,54000]],
  ['Beekeeping',[30000,44000]],
 ]);
 for(const [career,salaryRange] of expected){
  const position=positions.find(item=>item.category==='Agriculture and Primary Industries'&&item.career===career);
  assert.deepEqual(position.salaryRange,salaryRange);
  assert.equal(position.education,'None');
  assert.equal(position.experience,0);
 }
});

test('business and finance uses broader position salary bands',()=>{
 const expected=new Map([
  ['Accounting',[[38000,65000],[55000,95000],[75000,130000]]],
  ['Bank Teller',[[28000,45000],[32000,55000],[38000,68000]]],
  ['Investment Banking',[[70000,130000],[95000,180000],[130000,250000]]],
  ['Actuarial',[[55000,95000],[75000,130000],[100000,175000]]],
 ]);
 for(const [career,ranges] of expected)assert.deepEqual(positions.filter(position=>position.career===career).map(position=>position.salaryRange),ranges);
});

test('full-time market exposes 48 salary-ranked annual vacancies and refreshes next year',()=>{
 const current=life(),again=fullTimeVacancies(current),next=fullTimeVacancies({...current,age:current.age+1});
 assert.equal(again.length,FULL_TIME_JOB_COUNT);
 assert.deepEqual(again,fullTimeVacancies(current));
 assert.notDeepEqual(again.map(v=>v.id),next.map(v=>v.id));
 for(const vacancy of again)assert.ok(vacancy.postedSalary>=vacancy.salaryRange[0]&&vacancy.postedSalary<=vacancy.salaryRange[1]);
 assert.ok(again.some(vacancy=>vacancy.postedSalary%1000!==0));
 assert.ok(again.every(vacancy=>vacancy.category!=='Military and Defence'));
 for(let index=1;index<again.length;index++)assert.ok(again[index-1].postedSalary>=again[index].postedSalary);
 for(const vacancy of again)assert.ok(careerEmoji(vacancy));
});

test('military branches start enlisted and officer applicants at the bottom of their tracks',()=>{
 const current=life();
 assert.equal(militaryBranches.length,5);
 assert.equal(militaryBranches.find(branch=>branch.name==='Army').emoji,'🛡️');
 assert.equal(militaryBranches.find(branch=>branch.name==='Marine Corps').emoji,'🦅');
 assert.equal(militaryBranches.find(branch=>branch.name==='Coast Guard').emoji,'🚤');
 for(const branch of militaryBranches){
  const ladder=positions.filter(position=>position.careerId===branch.careerId);
  const enlistedCount=['Navy','Coast Guard'].includes(branch.name)?7:8;
  assert.equal(ladder.filter(position=>position.education==='High School/GED').length,enlistedCount);
  assert.equal(ladder.filter(position=>position.education==='University').length,5);
  const enlisted=militaryVacancy(current,branch.careerId,'enlisted'),officer=militaryVacancy(current,branch.careerId,'officer');
  assert.ok(enlisted&&officer);
  assert.equal(enlisted.education,'High School/GED');
  assert.equal(officer.education,'University');
  assert.notEqual(enlisted.positionId,officer.positionId);
 }
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Army').careerId,'enlisted').title,'Private');
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Army').careerId,'officer').title,'Lieutenant');
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Navy').careerId,'enlisted').title,'Seaman Recruit');
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Navy').careerId,'officer').title,'Ensign');
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Coast Guard').careerId,'enlisted').title,'Seaman Recruit');
 assert.equal(militaryVacancy(current,militaryBranches.find(branch=>branch.name==='Coast Guard').careerId,'officer').title,'Ensign');
 const withoutUniversity={...current,occupation:{...current.occupation,highestEducation:'Secondary school'}};
 assert.equal(militaryOfficerEligible(withoutUniversity),false);
 const officer=militaryVacancy(withoutUniversity,militaryBranches[0].careerId,'officer');
 assert.equal(acceptMilitaryJob(withoutUniversity,officer,'officer'),withoutUniversity);
 assert.equal(militaryOfficerEligible(current),true);
});

test('unqualified applications receive a stable automatic rejection',()=>{
 const current={...life(),occupation:{...life().occupation,highestEducation:'Secondary school'}},vacancy=fullTimeVacancies(current).find(item=>!vacancyEligibility(current,item).eligible);
 assert.ok(vacancy);
 const rejection=qualificationRejection(current,vacancy);
 assert.ok(rejection.length>20);
 assert.equal(rejection,qualificationRejection(current,vacancy));
});

test('eligible vacancies can be accepted at the posted or negotiated salary',()=>{
 const current=life(),vacancy=fullTimeVacancies(current).find(item=>vacancyEligibility(current,item).eligible);
 assert.ok(vacancy);
 const negotiation=resolveSalaryNegotiation(current,vacancy,'Charisma');
 assert.ok(negotiation.salary>=vacancy.postedSalary);
 if(!negotiation.withdrawn){
  const hired=acceptFullTimeJob(current,vacancy,negotiation.salary),job=occupationJobs(hired.occupation).find(item=>item.employmentType==='full-time');
  assert.equal(job.positionId,vacancy.positionId);
  assert.equal(job.salary,negotiation.salary);
  assert.ok(!fullTimeVacancies(hired).some(item=>item.positionId===vacancy.positionId));
 }
});

test('salary negotiation can exceed the original position salary range',()=>{
 const base=life('uncapped-negotiation'),vacancy=fullTimeVacancies(base).find(item=>vacancyEligibility(base,item).eligible),atCeiling={...vacancy,postedSalary:vacancy.salaryRange[1]};
 const results=Array.from({length:100},(_,index)=>resolveSalaryNegotiation({...base,id:`uncapped-negotiation-${index}`},atCeiling,'Charisma'));
 assert.ok(results.some(result=>result.salary>atCeiling.salaryRange[1]));
});

test('advanced job requirements disclose only the actual previous position',()=>{
 const current=life('experience-wording'),advanced=fullTimeVacancies(current).find(vacancy=>vacancy.experience>0),position=positions.find(item=>item.id===advanced.positionId),previous=positions.find(item=>item.careerId===position.careerId&&item.rank===position.rank-1);
 assert.equal(experienceRequirementText(current,advanced),careerTitleFor(current,previous));
});

test('career salaries display as whole dollars without a currency suffix',()=>{assert.equal(careerSalaryText(43975.49),'$43,975');});

test('full-time raise requests use four outcomes once yearly across full-time jobs without a salary cap',()=>{
 const current=life('full-time-raise'),vacancy=fullTimeVacancies(current).find(item=>vacancyEligibility(current,item).eligible);
 const hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),job=occupationJobs(getOccupation(hired)).find(item=>item.employmentType==='full-time');
 const uncappedJob={...job,salary:vacancy.salaryRange[1]*1.2,performance:100};
 const ready={...hired,age:hired.age+1,stats:{...hired.stats,Intelligence:100},hiddenStats:{...hired.hiddenStats,Charisma:100,Creativity:100},relationships:{'grace-turner':{strength:100,status:'acquaintance',stats:{Happiness:50,Health:50,Intelligence:50,Appearance:50}}},occupation:withOccupationJobs(getOccupation(hired),[uncappedJob])};
 const result=requestFullTimeRaise(ready,uncappedJob.id,'Charisma');
 assert.equal(result.outcome,'critical-success');
 assert.ok(result.percentage>=.04&&result.percentage<=.06);
 assert.ok(occupationJobs(getOccupation(result.life))[0].salary>uncappedJob.salary);
 assert.equal(requestFullTimeRaise(result.life,uncappedJob.id,'Intelligence').life,result.life);
});

test('a raise cannot be requested during the first year of a full-time job',()=>{
 const current=life('first-year-raise'),vacancy=fullTimeVacancies(current).find(item=>vacancyEligibility(current,item).eligible);
 const hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),job=occupationJobs(getOccupation(hired)).find(item=>item.employmentType==='full-time');
 const result=requestFullTimeRaise(hired,job.id,'Charisma');
 assert.equal(result.life,hired);
 assert.match(result.text,/just started/);
});

test('employment history and position experience accumulate before an Age Up promotion',()=>{
 const current=life('resume-promotion'),vacancy=fullTimeVacancies(current).find(item=>{const position=positions.find(candidate=>candidate.id===item.positionId);return position?.rank===1&&positions.some(candidate=>candidate.careerId===position.careerId&&candidate.rank===2)&&vacancyEligibility(current,item).eligible;});
 let hired=acceptFullTimeJob(current,vacancy,vacancy.postedSalary),job=occupationJobs(getOccupation(hired))[0],nextPosition=positions.find(position=>position.careerId===job.careerId&&position.rank===2);
 hired={...hired,occupation:withOccupationJobs(getOccupation(hired),[{...job,performance:100}])};
 for(let year=1;year<=nextPosition.experience;year++){const age=hired.age+1;hired={...hired,age,occupation:advanceOccupation(hired,age)};}
 assert.equal(getOccupation(hired).workExperience.positions[job.positionId],nextPosition.experience);
 const promoted=applyAutomaticPromotion(hired);
 assert.equal(occupationJobs(getOccupation(promoted.life))[0].positionId,nextPosition.id);
 assert.equal(getOccupation(promoted.life).employmentHistory.length,2);
 assert.equal(getOccupation(promoted.life).employmentHistory[0].years,nextPosition.experience);
 assert.equal(promoted.life.stats.Happiness,Math.min(100,current.stats.Happiness+20));
 assert.equal(promoted.event.title,`You've been promoted to ${nextPosition.title}`);
 assert.match(promoted.event.details[0].value,/^\$[\d,]+ per year$/);
});

test('school and full-time employment block military entry',()=>{
 const current=life('military-entry'),branch=militaryBranches[0],vacancy=militaryVacancy(current,branch.careerId,'enlisted');
 const studying={...current,occupation:{...getOccupation(current),school:{name:'State University',level:'University',startAge:current.age,duration:4,grades:80,popularity:50}}};
 assert.match(militaryEntryBlockedReason(studying,branch.name),/attending school/);
 assert.equal(acceptMilitaryJob(studying,vacancy,'enlisted'),studying);
 const civilian=fullTimeVacancies(current).find(item=>vacancyEligibility(current,item).eligible),employed=acceptFullTimeJob(current,civilian,civilian.postedSalary);
 assert.match(militaryEntryBlockedReason(employed,branch.name),/working full-time/);
 assert.equal(acceptMilitaryJob(employed,vacancy,'enlisted'),employed);
});
