import {playerHiddenStats} from './characterStats.ts';
import {seededRandom} from './family.ts';
import {beginEmployment,closeEmployment,getOccupation,occupationContacts,occupationJobs,withOccupationJobs,type Job} from './occupation.ts';
import {positionById,positions,type CareerPosition,type EducationRequirement} from './catalogs/us/fullTimeCareers.ts';
import {resolveCity,stateById} from './catalogs/us/index.ts';
import type {Life} from './saves.ts';
import type {LifeEvent} from './data.ts';
import {initializeWorkRelationships} from './relationships.ts';

export const FULL_TIME_JOB_COUNT=48;
export type HiringApproach='Charisma'|'Intelligence'|'Creativity';
export type HiringOutcome='critical-success'|'success'|'failure'|'critical-failure';
export type MilitaryPath='enlisted'|'officer';
export type MilitaryBranch={id:string;careerId:string;name:string;emoji:string};
export type FullTimeVacancy={
 id:string;
 positionId:string;
 careerId:string;
 category:string;
 career:string;
 title:string;
 employer:string;
 education:EducationRequirement;
 experience:number;
 postedSalary:number;
 salaryRange:readonly [number,number];
 weeklyHours:40;
};

const clamp=(value:number)=>Math.max(0,Math.min(100,value));
const educationRank:Readonly<Record<EducationRequirement,number>>={None:0,'High School/GED':1,'Community College':2,University:3,'Graduate School':4,'Business School':4,'Law School':5,'Medical School':5};
const playerEducationRank=(life:Life)=>{
 const education=getOccupation(life).highestEducation;
 return education==='University'?3:education==='Associate degree'?2:education==='Secondary school'?1:0;
};
const approachStat=(life:Life,approach:HiringApproach)=>approach==='Intelligence'?life.stats.Intelligence:playerHiddenStats(life)[approach];

function shuffle<T>(items:readonly T[],seed:string):T[]{
 const result=[...items],random=seededRandom(seed);
 for(let index=result.length-1;index>0;index--){const next=Math.floor(random()*(index+1));[result[index],result[next]]=[result[next],result[index]];}
 return result;
}
function employerFor(position:CareerPosition,seed:string,workplaceGroup:string):string{
 const prefixes=['Northstar','Riverside','Pioneer','Summit','Harbor','Evergreen','Cedar','Metro'];
 const random=seededRandom(seed);
 if(workplaceGroup==='retail-banking')return prefixes[Math.floor(random()*prefixes.length)]+' Bank';
 if(workplaceGroup==='corporate-office')return prefixes[Math.floor(random()*prefixes.length)]+' Corporation';
 if(workplaceGroup==='hotel')return prefixes[Math.floor(random()*prefixes.length)]+' Hotel';
 if(workplaceGroup==='restaurant')return prefixes[Math.floor(random()*prefixes.length)]+' Restaurant';
 if(workplaceGroup==='hospital')return prefixes[Math.floor(random()*prefixes.length)]+' Medical Center';
 if(workplaceGroup==='school')return prefixes[Math.floor(random()*prefixes.length)]+' School';
 if(workplaceGroup==='law-firm')return prefixes[Math.floor(random()*prefixes.length)]+' Law Group';
 if(workplaceGroup==='airline')return prefixes[Math.floor(random()*prefixes.length)]+' Airlines';
 if(workplaceGroup==='grocery-store')return prefixes[Math.floor(random()*prefixes.length)]+' Market';
 if(workplaceGroup==='bakery')return prefixes[Math.floor(random()*prefixes.length)]+' Bakery';
 if(workplaceGroup==='investment-firm')return prefixes[Math.floor(random()*prefixes.length)]+' Investment Firm';
 if(workplaceGroup==='insurance-company')return prefixes[Math.floor(random()*prefixes.length)]+' Insurance Company';
 if(workplaceGroup==='financial-advising')return prefixes[Math.floor(random()*prefixes.length)]+' Financial Advisory Firm';
 if(workplaceGroup==='business-consulting')return prefixes[Math.floor(random()*prefixes.length)]+' Business Consulting Firm';
 if(workplaceGroup==='news-organization')return prefixes[Math.floor(random()*prefixes.length)]+' News Organization';
 if(workplaceGroup==='publishing-house')return prefixes[Math.floor(random()*prefixes.length)]+' Publishing House';
 if(workplaceGroup==='art-gallery')return prefixes[Math.floor(random()*prefixes.length)]+' Art Gallery';
 if(workplaceGroup==='museum')return prefixes[Math.floor(random()*prefixes.length)]+' Museum';
 if(workplaceGroup==='casino')return prefixes[Math.floor(random()*prefixes.length)]+' Casino';
 if(workplaceGroup==='retail-store')return prefixes[Math.floor(random()*prefixes.length)]+' Retail Store';
 if(workplaceGroup==='fast-food-restaurant')return prefixes[Math.floor(random()*prefixes.length)]+' Fast Food Restaurant';
 if(workplaceGroup==='car-dealership')return prefixes[Math.floor(random()*prefixes.length)]+' Car Dealership';
 if(workplaceGroup==='beauty-salon')return prefixes[Math.floor(random()*prefixes.length)]+' Beauty Salon';
 if(workplaceGroup==='barbershop')return prefixes[Math.floor(random()*prefixes.length)]+' Barbershop';
 if(workplaceGroup==='tattoo-studio')return prefixes[Math.floor(random()*prefixes.length)]+' Tattoo Studio';
 if(workplaceGroup==='real-estate-agency')return prefixes[Math.floor(random()*prefixes.length)]+' Real Estate Agency';
 if(workplaceGroup==='strip-club')return prefixes[Math.floor(random()*prefixes.length)]+' Strip Club';
 if(workplaceGroup==='bakery')return prefixes[Math.floor(random()*prefixes.length)]+' Bakery';
 if(workplaceGroup==='security-company')return prefixes[Math.floor(random()*prefixes.length)]+' Security';
 if(workplaceGroup==='facilities-services')return prefixes[Math.floor(random()*prefixes.length)]+' Facilities Services';
 if(workplaceGroup==='technology-services')return prefixes[Math.floor(random()*prefixes.length)]+' Technology Solutions';
 if(workplaceGroup==='religious-organization')return prefixes[Math.floor(random()*prefixes.length)]+' Diocese';
 if(workplaceGroup==='convent')return prefixes[Math.floor(random()*prefixes.length)]+' Convent';
 if(workplaceGroup==='accounting-firm')return prefixes[Math.floor(random()*prefixes.length)]+' Accounting';
 const suffix=/government|public safety|military/i.test(position.category)?'Department':/education/i.test(position.category)?'Institute':/healthcare/i.test(position.category)?'Health':/law/i.test(position.category)?'Group':'Company';
 return prefixes[Math.floor(random()*prefixes.length)]+' '+position.career+' '+suffix;
}
export function workplaceGroupsFor(position:Pick<CareerPosition,'career'|'careerId'>):readonly string[]{
 if(['Bank Teller','Banker','Lending'].includes(position.career))return ['retail-banking'];
 if(position.career==='Financial Advising')return ['retail-banking','financial-advising'];
 if(['Hotel','Hotel Housekeeping'].includes(position.career))return ['hotel'];
 if(['Restaurant','Culinary'].includes(position.career))return ['restaurant'];
 if(position.career==='Bartending')return ['restaurant','strip-club'];
 if(['Nursing','Medicine','Surgery'].includes(position.career))return ['hospital'];
 if(position.career==='School')return ['school'];
 if(position.career==='Psychology')return ['hospital','school',position.careerId];
 if(position.career==='Social Work')return ['school',position.careerId];
 if(position.career==='Library')return ['school',position.careerId];
 if(position.career==='Physical Therapy')return ['hospital',position.careerId];
 if(position.career==='Pharmacy')return ['hospital',position.careerId];
 if(['Paralegal','Law Firm'].includes(position.career))return ['law-firm'];
 if(['Commercial Pilot','Flight Attendant','Airport'].includes(position.career))return ['airline'];
 if(position.career==='Grocery')return ['grocery-store'];
 if(position.career==='Baking')return ['grocery-store','bakery'];
 if(position.career==='Butchery')return ['grocery-store'];
 if(position.career==='Casino')return ['casino'];
 if(position.career==='Retail')return ['retail-store'];
 if(position.career==='Fast Food')return ['fast-food-restaurant'];
 if(['Car Dealership','Automotive'].includes(position.career))return ['car-dealership'];
 if(['Hairdressing','Nail Technician','Massage Therapy','Makeup Artistry'].includes(position.career))return ['beauty-salon'];
 if(position.career==='Barber')return ['barbershop'];
 if(position.career==='Tattoo Artistry')return ['tattoo-studio'];
 if(position.career==='Real Estate')return ['real-estate-agency'];
 if(position.career==='Security')return ['security-company','casino','retail-banking','strip-club'];
 if(position.career==='Strip Club')return ['strip-club'];
 if(position.career==='Janitorial')return ['facilities-services','hotel','hospital','corporate-office','school'];
 if(position.career==='Priesthood')return ['religious-organization'];
 if(position.career==='Sisterhood')return ['convent'];
 if(position.career==='Corporate Finance')return ['corporate-office','investment-firm'];
 if(['Business Analysis','Business Operations'].includes(position.career))return ['corporate-office','business-consulting'];
 if(position.career==='Corporate Sales')return ['corporate-office'];
 if(position.career==='Economics')return ['business-consulting'];
 if(['Investment Banking','Stock Brokerage'].includes(position.career))return ['investment-firm'];
 if(position.career==='Insurance')return ['insurance-company'];
 if(position.career==='Human Resources')return ['corporate-office','retail-banking','city-government','accounting-firm','investment-firm','insurance-company','financial-advising','business-consulting'];
 if(position.career==='Accounting')return ['accounting-firm','corporate-office','insurance-company','financial-advising','business-consulting'];
 if(position.career==='IT Support')return ['technology-services','corporate-office','accounting-firm'];
 if(['Software Development','Cybersecurity','Data Analysis','Network Administration','Database Administration','Cloud Engineering'].includes(position.career))return ['technology-services'];
 if(['Journalism','Reporting'].includes(position.career))return ['news-organization'];
 if(position.career==='Publishing')return ['news-organization','publishing-house'];
 if(['Copywriting','Graphic Design'].includes(position.career))return ['publishing-house',position.careerId];
 if(['Photography','Cinematography'].includes(position.career))return ['news-organization',position.careerId];
 if(position.career==='Art Gallery')return ['art-gallery'];
 if(position.career==='Museum')return ['museum'];
 if(position.career==='Illustration')return ['art-gallery',position.careerId];
 if(position.career==='Archives')return ['art-gallery','museum',position.careerId];
 if(position.career==='Archaeology')return ['museum',position.careerId];
 return [position.careerId];
}
export function workplaceGroupFor(position:Pick<CareerPosition,'career'|'careerId'>):string{return workplaceGroupsFor(position)[0];}
export function workplaceGroupForPosition(life:Life,position:Pick<CareerPosition,'career'|'careerId'>):string{
 const groups=workplaceGroupsFor(position);if(groups.length===1)return groups[0];
 const random=seededRandom(`${life.id}:${life.age}:${position.careerId}:workplace`);
 return groups[Math.floor(random()*groups.length)];
}
export function employerForPosition(life:Life,position:CareerPosition):string{
 if(position.career==='City Police')return `${life.city} Police Department`;
 if(position.career==='State Police'){
  const city=life.locationId?resolveCity(life.locationId):resolveCity(life.city);
  return `${city?stateById(city.stateId).name:life.city} State Police`;
 }
 if(position.career==='Fire Department')return `${life.city} Fire Department`;
 if(['Government Policy','Tax Administration','City Planning'].includes(position.career))return `${life.city} City Government`;
 const group=workplaceGroupForPosition(life,position);
 if(group==='city-government')return `${life.city} City Government`;
 return employerFor(position,`${life.id}:${life.age}:${group}:employer`,group);
}
export function careerTitleFor(life:Life,position:Pick<CareerPosition,'career'|'title'>):string{
 if(position.career==='Fishing'&&position.title==='Fisher')return life.family?.gender==='Female'?'Fisherwoman':'Fisherman';
 if(position.career==='Casino'&&position.title==='Floorperson')return life.family?.gender==='Female'?'Floorwoman':'Floorman';
 return position.title;
}
function vacancyFor(life:Life,position:CareerPosition):FullTimeVacancy{
 const random=seededRandom(`${life.id}:${life.age}:full-time-vacancy:${position.id}`);
 const [minimum,maximum]=position.salaryRange;
 const postedSalary=Math.round(minimum+random()**2*(maximum-minimum));
 return {id:`full-time:${life.age}:${position.id}`,positionId:position.id,careerId:position.careerId,category:position.category,career:position.career,title:careerTitleFor(life,position),employer:employerForPosition(life,position),education:position.education,experience:position.experience,postedSalary,salaryRange:position.salaryRange,weeklyHours:40};
}
const civilian=positions.filter(position=>position.category!=='Military and Defence');
const entryPositions=civilian.filter(position=>position.rank===1);
const advancedPositions=civilian.filter(position=>position.rank>1);
export function fullTimeVacancies(life:Life):FullTimeVacancy[]{
 const entry=shuffle(entryPositions,`${life.id}:${life.age}:entry-jobs`).slice(0,32);
 const advanced=shuffle(advancedPositions,`${life.id}:${life.age}:advanced-jobs`).slice(0,16);
 const currentPositionIds=new Set(occupationJobs(getOccupation(life)).filter(job=>job.employmentType==='full-time').map(job=>job.positionId));
 return [...entry,...advanced].filter(position=>!currentPositionIds.has(position.id)).map(position=>vacancyFor(life,position)).sort((left,right)=>right.postedSalary-left.postedSalary||left.title.localeCompare(right.title));
}
export const militaryBranches:readonly MilitaryBranch[]=[...new Map(positions.filter(position=>position.category==='Military and Defence').map(position=>[position.careerId,{id:`military-branch:${position.careerId}`,careerId:position.careerId,name:position.career,emoji:position.career==='Air Force'?'✈️':position.career==='Navy'?'⚓':position.career==='Coast Guard'?'🚤':position.career==='Marine Corps'?'🦅':'🛡️'}])).values()];
export function militaryBranch(id:string):MilitaryBranch|undefined{return militaryBranches.find(branch=>branch.id===id);}
export function militaryVacancy(life:Life,careerId:string,path:MilitaryPath):FullTimeVacancy|undefined{
 const choices=positions.filter(position=>position.category==='Military and Defence'&&position.careerId===careerId&&(path==='officer'?position.education==='University':position.education==='High School/GED'));
 const position=choices.sort((left,right)=>left.rank-right.rank)[0];
 if(!position)return undefined;
 const vacancy=vacancyFor(life,position);
 return {...vacancy,id:`military:${life.age}:${careerId}:${path}`,employer:`United States ${position.career}`};
}
export function fullTimeVacancy(life:Life,id:string):FullTimeVacancy|undefined{
 const military=/^military:\d+:([^:]+):(enlisted|officer)$/.exec(id);
 if(military)return militaryVacancy(life,military[1],military[2] as MilitaryPath);
 return fullTimeVacancies(life).find(vacancy=>vacancy.id===id);
}

export function vacancyEligibility(life:Life,vacancy:FullTimeVacancy):{eligible:boolean;education:boolean;experience:boolean;gender:boolean;reason:string}{
 const education=playerEducationRank(life)>=educationRank[vacancy.education];
 const position=positionById(vacancy.positionId)!;
 const requiredGender=position.career==='Priesthood'?'Male':position.career==='Sisterhood'?'Female':undefined;
 const gender=!requiredGender||life.family?.gender===requiredGender;
 const previousPosition=positions.find(item=>item.careerId===position.careerId&&item.rank===position.rank-1);
 const occupation=getOccupation(life),prior=occupationJobs(occupation).find(job=>job.employmentType==='full-time'&&job.careerId===vacancy.careerId&&job.positionRank===position.rank-1);
 const years=previousPosition?occupation.workExperience?.positions[previousPosition.id]??(prior?life.age-prior.startAge:0):0;
 const experience=vacancy.experience===0||years>=vacancy.experience;
 const reason=!gender?`${requiredGender} only`:!education?`${vacancy.education} required`:!experience?`${vacancy.experience} years as ${previousPosition?careerTitleFor(life,previousPosition):'the previous position'} required`:'';
 return {eligible:gender&&education&&experience,education,experience,gender,reason};
}
export function qualificationRejection(life:Life,vacancy:FullTimeVacancy):string{
 const eligibility=vacancyEligibility(life,vacancy);
 const education=[
  'The hiring manager took one look at your education and rejected your application.',
  'They laughed at your resume before tossing it in the trash.',
  'Your application did not make it past the education check.',
  'They wondered why you applied without the necessary education and sent an immediate rejection.',
  'Your resume was screened out before anyone considered giving you an interview.'
 ];
 const experience=[
  'They rejected your application because you did not have enough experience in the previous position.',
  'The hiring manager skimmed your work history, shook their head, and threw your resume away.',
  'Your application did not survive the experience check.',
  'They decided your work history was nowhere near what the position needed.',
  'They passed on your application without offering an interview.'
 ];
 const gender=[
  'Your application was rejected because you did not meet the gender requirement for this religious role.',
  'The religious order informed you that this position was not open to applicants of your gender.',
  'Your application could not proceed because this religious vocation has a gender requirement.'
 ];
 const options=!eligibility.gender?gender:eligibility.education?experience:education;
 const random=seededRandom(`${life.id}:${life.age}:${vacancy.id}:qualification-rejection`);
 return options[Math.floor(random()*options.length)];
}
export function experienceRequirementText(life:Life,vacancy:FullTimeVacancy):string{
 if(!vacancy.experience)return 'None';const position=positionById(vacancy.positionId),previous=position&&positions.find(item=>item.careerId===position.careerId&&item.rank===position.rank-1);return previous?careerTitleFor(life,previous):'Relevant experience';
}
export const careerSalaryText=(value:number)=>`$${Math.round(value).toLocaleString('en-US')}`;
export function careerEmoji(vacancy:Pick<FullTimeVacancy,'category'|'career'|'title'>):string{
 const text=`${vacancy.category} ${vacancy.career} ${vacancy.title}`.toLowerCase();
 const matches=(pattern:RegExp)=>pattern.test(text);
 if(matches(/psycholog/))return '🧠';
 if(matches(/\bems\b|emergency medical/))return '🚑';
 if(matches(/dent/))return '🦷';
 if(matches(/optometr/))return '👁️';
 if(matches(/pharmac/))return '💊';
 if(matches(/doctor|physician|surgeon|\bmedical\b|nurs|chiropr|physical therap|kinesiolog/))return '🩺';
 if(matches(/veterinar/))return '🐾';
 if(matches(/court clerk|court administration/))return '🏛️';
 if(matches(/city planning|city planner/))return '🏙️';
 if(matches(/law|legal|judge|attorney|lawyer|paralegal|lobbyist/))return '⚖️';
 if(matches(/teacher|professor|education|school/))return '🍎';
 if(matches(/library|librarian|archive/))return '📚';
 if(matches(/network administr/))return '🌐';
 if(matches(/database administr/))return '🗄️';
 if(matches(/cloud engineer/))return '☁️';
 if(matches(/web develop/))return '🌍';
 if(matches(/software|technology|cyber|it technician|data analys|game design/))return '💻';
 if(matches(/aerospace engineer/))return '✈️';
 if(matches(/chemical engineer/))return '🧪';
 if(matches(/biomedical engineer/))return '🧬';
 if(matches(/environmental engineer/))return '🌱';
 if(matches(/civil engineer/))return '🏗️';
 if(matches(/electrical engineer/))return '⚡';
 if(matches(/architecture|architect/))return '📐';
 if(matches(/engineer/))return '⚙️';
 if(matches(/bank teller|banker|lending|loan officer/))return '🏦';
 if(matches(/financial advis/))return '📊';
 if(matches(/actuar/))return '🧮';
 if(matches(/compliance/))return '✅';
 if(matches(/account/))return '🧾';
 if(matches(/investment|stock/))return '📈';
 if(matches(/econom/))return '📉';
 if(matches(/insurance/))return '📑';
 if(matches(/finance|financial/))return '💰';
 if(matches(/corporate sales/))return '💰';
 if(matches(/human resources|business analysis|business operations/))return '🏢';
 if(matches(/journal|reporter|publishing|editor|copywriter/))return '📰';
 if(matches(/cinematograph|camera operator/))return '🎥';
 if(matches(/photograph/))return '📷';
 if(matches(/illustrat/))return '🖌️';
 if(matches(/museum/))return '🏛️';
 if(matches(/gallery/))return '🖼️';
 if(matches(/butcher/))return '🥩';
 if(matches(/graphic|interior|fashion|animation|artist/))return '🎨';
 if(matches(/archaeolog/))return '🏺';
 if(matches(/astronom/))return '🔭';
 if(matches(/meteorolog/))return '🌦️';
 if(matches(/marine biolog/))return '🐋';
 if(matches(/forensic science|forensic scientist/))return '🔍';
 if(matches(/biology|chemistry|physics|scientist|science/))return '🔬';
 if(matches(/environment|forestry/))return '🌿';
 if(matches(/geolog|mining/))return '⛏️';
 if(matches(/beekeep|beekeeper/))return '🐝';
 if(matches(/ranch|rancher/))return '🐄';
 if(matches(/fishing|fisher/))return '🎣';
 if(matches(/farm|agriculture/))return '🌾';
 if(matches(/electric/))return '⚡';
 if(matches(/plumb/))return '🔧';
 if(matches(/carpent|construction|mason|roof/))return '🔨';
 if(matches(/mechanic|automotive/))return '🚗';
 if(matches(/weld/))return '🔥';
 if(matches(/sanitation|waste management/))return '🗑️';
 if(matches(/oil and gas|roughneck/))return '🛢️';
 if(matches(/hvac|utility|power plant|water treatment|gas technician/))return '🛠️';
 if(matches(/tailor/))return '🧵';
 if(matches(/textile/))return '🧵';
 if(matches(/food manufacturing|food processing/))return '🥫';
 if(matches(/electronics manufactur|electronics assembler/))return '🔌';
 if(matches(/packaging/))return '📦';
 if(matches(/manufactur|factory|machine|assembly/))return '🏭';
 if(matches(/corrections|correctional/))return '🔒';
 if(matches(/\bems\b|emergency medical/))return '🚑';
 if(matches(/firefighter|fire service|fire department/))return '🚒';
 if(matches(/coast guard/))return '🚤';
 if(matches(/marine corps/))return '🦅';
 if(matches(/coast guard/))return '🚤';
 if(matches(/navy/))return '⚓';
 if(matches(/air force/))return '✈️';
 if(matches(/army|military|defence|soldier|officer/))return '🛡️';
 if(matches(/police|detective|probation/))return '👮';
 if(matches(/firefighter|fire service|fire department/))return '🚒';
 if(matches(/corrections|correctional/))return '🔒';
 if(matches(/\bems\b|emergency medical/))return '🚑';
 if(matches(/government policy|policy analyst/))return '🏛️';
 if(matches(/mental health/))return '🧠';
 if(matches(/public relations/))return '📣';
 if(matches(/real estate/))return '🏠';
 if(matches(/car dealership|salesperson/))return '🚘';
 if(matches(/social work|counsel|psycholog|social services/))return '🤝';
 if(matches(/religion|priest|nun|clergy/))return '⛪';
 if(matches(/pilot|flight attendant|air traffic|airport/))return '✈️';
 if(matches(/train|rail|transit/))return '🚆';
 if(matches(/truck|mail carrier|postal|supply chain|warehouse|logistics/))return '🚚';
 if(matches(/shipping|port|dock|boatswain|captain|deckhand/))return '⚓';
 if(matches(/hotel|guest services/))return '🏨';
 if(matches(/housekeep|janitor|clean/))return '🧹';
 if(matches(/culinary|chef|cook/))return '🍳';
 if(matches(/bak/))return '🥐';
 if(matches(/restaurant|server|host/))return '🍽️';
 if(matches(/fast food/))return '🍔';
 if(matches(/grocery/))return '🛒';
 if(matches(/retail/))return '🛍️';
 if(matches(/casino/))return '🎰';
 if(matches(/security/))return '🛡️';
 if(matches(/bartend/))return '🍸';
 if(matches(/barber/))return '💈';
 if(matches(/hair|nail|makeup/))return '💄';
 if(matches(/massage/))return '💆';
 if(matches(/tattoo/))return '🖋️';
 if(matches(/dancer|strip club/))return '💃';
 return '💼';
}
function outcome(first:boolean,second:boolean):HiringOutcome{return first&&second?'critical-success':first?'success':second?'failure':'critical-failure';}
function employerModifier(life:Life,vacancy:FullTimeVacancy,stage:string):number{
 const random=seededRandom(`${life.id}:${life.age}:${vacancy.id}:${stage}:employer`);
 return Math.floor(random()*21)-10;
}
function rollOutcome(life:Life,vacancy:FullTimeVacancy,approach:HiringApproach,stage:string,firstTarget:number):HiringOutcome{
 const random=seededRandom(`${life.id}:${life.age}:${vacancy.id}:${stage}:${approach}`);
 return outcome(random()*100<clamp(firstTarget),random()*100<clamp(approachStat(life,approach)+employerModifier(life,vacancy,stage)));
}
export function resolveInterview(life:Life,vacancy:FullTimeVacancy,approach:HiringApproach):HiringOutcome{
 const eligibility=vacancyEligibility(life,vacancy);
 if(!eligibility.eligible)return 'critical-failure';
 const position=positionById(vacancy.positionId)!;
 const educationSurplus=Math.max(0,playerEducationRank(life)-educationRank[vacancy.education]);
 const current=occupationJobs(getOccupation(life)).find(job=>job.careerId===vacancy.careerId);
 const performanceBonus=current?Math.max(0,current.performance-50)*.2:0;
 return rollOutcome(life,vacancy,approach,'interview',55+position.rank*2+educationSurplus*8+performanceBonus);
}
export const interviewSucceeded=(result:HiringOutcome)=>result==='critical-success'||result==='success';

export function resolveSalaryNegotiation(life:Life,vacancy:FullTimeVacancy,approach:HiringApproach):{outcome:HiringOutcome;salary:number;withdrawn:boolean}{
 const result=rollOutcome(life,vacancy,approach,'salary-negotiation',50);
 const random=seededRandom(`${life.id}:${life.age}:${vacancy.id}:salary-increase:${approach}`);
 const increase=result==='critical-success'?.08+random()*.04:result==='success'?.04+random()*.03:0;
 return {outcome:result,salary:Math.round(vacancy.postedSalary*(1+increase)),withdrawn:result==='critical-failure'};
}

export function requestFullTimeRaise(life:Life,jobId:string,approach:HiringApproach):{life:Life;text:string;outcome?:HiringOutcome;percentage:number}{
 const occupation=getOccupation(life),jobs=occupationJobs(occupation),index=jobs.findIndex(job=>job.id===jobId),job=jobs[index];
 if(!job||job.employmentType!=='full-time')return {life,text:'You do not have that full-time job.',percentage:0};
 if(job.startAge===life.age)return {life,text:"You can't request a raise because you just started this job.",percentage:0};
 if(occupation.lastFullTimeRaiseRequestAge===life.age)return {life,text:"You've already requested a raise this year.",percentage:0};
 const currentActions=job.actionAge===life.age?job.usedActions??[]:[];
 if(currentActions.includes('Raise'))return {life,text:"You've already requested a raise this year.",percentage:0};
 const random=seededRandom(`${life.id}:${job.id}:${life.age}:full-time-raise:${approach}`);
 const tenure=Math.max(0,life.age-job.startAge),performanceTarget=clamp(job.performance+Math.min(10,tenure*2));
 const managerId=occupationContacts(life).work.find(person=>person.relation==='Manager')?.id,managerRelationship=managerId?life.relationships?.[managerId]?.strength??50:50;
 const approachTarget=clamp(approachStat(life,approach)+(managerRelationship-50)*.2);
 const result=outcome(random()*100<performanceTarget,random()*100<approachTarget);
 const percentage=result==='critical-success'?.04+random()*.02:result==='success'?.01+random()*.02:0;
 const happiness=result==='critical-success'?10:result==='success'?5:result==='failure'?-5:-10;
 const performanceLoss=result==='failure'?5:result==='critical-failure'?10:0;
 const updated:Job={...job,actionAge:life.age,usedActions:[...currentActions,'Raise'],salary:Math.round(job.salary*(1+percentage)),performance:clamp(job.performance-performanceLoss)};
 const text=result==='critical-success'?`Your case was exceptionally persuasive. Your employer approved a ${(percentage*100).toFixed(2)}% raise, bringing your salary to $${updated.salary.toLocaleString()} per year.`:result==='success'?`Your employer approved a ${(percentage*100).toFixed(2)}% raise. Your salary is now $${updated.salary.toLocaleString()} per year.`:result==='failure'?'Your employer declined your raise request.':'Your raise request went badly, and your employer firmly rejected it.';
 const nextJobs=jobs.map((item,jobIndex)=>jobIndex===index?updated:item);
 const employmentHistory=(occupation.employmentHistory??[]).map(record=>record.id===job.employmentRecordId?{...record,latestSalary:updated.salary}:record);
 const nextOccupation={...withOccupationJobs(occupation,nextJobs),employmentHistory,lastFullTimeRaiseRequestAge:life.age};
 const next={...life,stats:{...life.stats,Happiness:clamp(life.stats.Happiness+happiness)},occupation:nextOccupation,log:[...life.log,{age:life.age,tag:'WORK',text:text.replace(/^Your /,'My ').replace(/ your /g,' my ')}]};
 return {life:next,text,outcome:result,percentage};
}

export function acceptFullTimeJob(life:Life,vacancy:FullTimeVacancy,salary:number):Life{
 if(!vacancyEligibility(life,vacancy).eligible)return life;
 let occupation=getOccupation(life);const existing=occupationJobs(occupation);for(const current of existing.filter(job=>job.employmentType==='full-time'))occupation=closeEmployment(occupation,current,life.age);const jobs=existing.filter(job=>job.employmentType!=='full-time');
 const position=positionById(vacancy.positionId)!;
 const accepted=Math.round(Math.max(vacancy.postedSalary,salary));
 const started=beginEmployment(occupation,{id:vacancy.id,positionId:vacancy.positionId,careerId:vacancy.careerId,category:vacancy.category,positionRank:position.rank,employmentType:'full-time',position:vacancy.title,employer:vacancy.employer,salary:accepted,performance:50,startAge:life.age,hours:'Full time · 40 hours / week'});
 return initializeWorkRelationships({...life,occupation:withOccupationJobs(started.occupation,[...jobs,started.job]),log:[...life.log,{age:life.age,tag:'WORK',text:`I started working as a ${vacancy.title} at ${vacancy.employer} for $${accepted.toLocaleString()} a year.`}]});
}
export function militaryOfficerEligible(life:Life):boolean{return playerEducationRank(life)>=educationRank.University;}
export function militaryEntryBlockedReason(life:Life,branch?:string):string{
 if(!branch)return '';const occupation=getOccupation(life);if(occupation.school)return `You can't join the ${branch} while attending school.`;if(occupationJobs(occupation).some(job=>job.employmentType==='full-time'))return `You can't join the ${branch} while working full-time.`;return '';
}
export function acceptMilitaryJob(life:Life,vacancy:FullTimeVacancy,path:MilitaryPath):Life{
 if(militaryEntryBlockedReason(life,vacancy.career)||path==='officer'&&!militaryOfficerEligible(life))return life;
 let occupation=getOccupation(life);const existing=occupationJobs(occupation);for(const current of existing.filter(job=>job.employmentType==='full-time'))occupation=closeEmployment(occupation,current,life.age);const jobs=existing.filter(job=>job.employmentType!=='full-time');
 const position=positionById(vacancy.positionId);if(!position)return life;
 const started=beginEmployment(occupation,{id:vacancy.id,positionId:vacancy.positionId,careerId:vacancy.careerId,category:vacancy.category,positionRank:position.rank,employmentType:'full-time',position:vacancy.title,employer:vacancy.employer,salary:vacancy.postedSalary,performance:50,startAge:life.age,hours:'Full time · 40 hours / week'});
 const action=path==='officer'?'accepted a commission':'enlisted';
 return {...life,occupation:withOccupationJobs(started.occupation,[...jobs,started.job]),log:[...life.log,{age:life.age,tag:'WORK',text:`I ${action} as a ${vacancy.title} in the ${vacancy.career}.`}]};
}

export function applyAutomaticPromotion(life:Life):{life:Life;event?:LifeEvent}{
 let occupation=getOccupation(life);const jobs=occupationJobs(occupation),index=jobs.findIndex(job=>job.employmentType==='full-time'&&job.performance>=100&&job.positionId&&job.careerId);if(index<0)return {life};
 const job=jobs[index],nextPosition=positions.find(position=>position.careerId===job.careerId&&position.rank===(job.positionRank??0)+1);if(!nextPosition)return {life};
 const positionYears=job.positionId?occupation.workExperience?.positions[job.positionId]??0:0;if(positionYears<nextPosition.experience||playerEducationRank(life)<educationRank[nextPosition.education])return {life};
 const random=seededRandom(`${life.id}:${life.age}:${job.id}:automatic-promotion`),salary=Math.round(job.salary*(1.1+random()*.1));
 occupation=closeEmployment(occupation,job,life.age);
 const promoted=beginEmployment(occupation,{...job,id:`promotion:${life.age}:${nextPosition.id}`,positionId:nextPosition.id,careerId:nextPosition.careerId,category:nextPosition.category,positionRank:nextPosition.rank,position:careerTitleFor(life,nextPosition),salary,performance:50,startAge:life.age,actionAge:undefined,usedActions:undefined});
 const nextJobs=jobs.map((item,jobIndex)=>jobIndex===index?promoted.job:item),title=`You've been promoted to ${careerTitleFor(life,nextPosition)}`,event:LifeEvent={category:'Promotion',icon:careerEmoji(nextPosition),title,text:`Your work at ${job.employer} has earned you a promotion.`,details:[{label:'Salary',value:`${careerSalaryText(salary)} per year`}],choices:[{label:'Continue',hint:'',outcome:`I was promoted to ${careerTitleFor(life,nextPosition)} at ${job.employer}.`}]};
 return {life:{...life,stats:{...life.stats,Happiness:clamp(life.stats.Happiness+20)},occupation:withOccupationJobs(promoted.occupation,nextJobs),log:[...life.log,{age:life.age,tag:'WORK',text:`I was promoted to ${careerTitleFor(life,nextPosition)} at ${job.employer} with a salary of $${salary.toLocaleString()} per year.`}]},event};
}
