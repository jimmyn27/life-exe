import {seededRandom} from './family.ts';
import {initialRelationship,initialStaffRelationship} from './relationshipModel.ts';
import {playerHiddenStats,roleStat} from './characterStats.ts';
import {namePool,givenNamesForGender} from './catalogs/us/lifeContent.ts';
import {positions} from './catalogs/us/fullTimeCareers.ts';
import type {Life} from './saves.ts';
import type {Job,Occupation} from './occupation.ts';

export type WorkplacePerson={id:string;name:string;gender:'Male'|'Female';ageOffset:number;relation:'Manager'|'Coworker';group:'Management'|'Coworkers';strength:number;professionalism:number;coolness:number;career?:string;position?:string;slot:string};

const bankSlots:readonly string[]=['Bank Teller','Bank Teller','Bank Teller','Banker','Banker','Lending','Financial Advising','Financial Advising','Security','Janitorial'];
const hospitalSlots:readonly string[]=['Nursing','Nursing','Nursing','Nursing','Nursing','Medicine','Medicine','Medicine','Surgery','Surgery','Psychology','Physical Therapy','Pharmacy','Janitorial'];
const schoolSlots:readonly string[]=['School','School','School','School','School','School','Psychology','Social Work','Library','Janitorial'];
const hotelSlots:readonly string[]=['Hotel','Hotel','Hotel','Hotel','Hotel Housekeeping','Hotel Housekeeping','Hotel Housekeeping','Restaurant','Culinary','Janitorial'];
const restaurantSlots:readonly string[]=['Restaurant','Restaurant','Restaurant','Restaurant','Culinary','Culinary','Culinary','Culinary','Bartending','Bartending'];
const grocerySlots:readonly string[]=['Grocery','Grocery','Grocery','Grocery','Baking','Baking','Butchery','Butchery'];
const lawFirmSlots:readonly string[]=['Law Firm','Law Firm','Law Firm','Law Firm','Law Firm','Law Firm','Law Firm','Paralegal','Paralegal','Paralegal'];
const corporateOfficeSlots:readonly string[]=['Corporate Finance','Corporate Finance','Business Analysis','Business Analysis','Business Operations','Business Operations','Corporate Sales','Corporate Sales','Human Resources','Accounting','Accounting','IT Support'];
const technologyCompanySlots:readonly string[]=['Software Development','Software Development','Software Development','IT Support','IT Support','Cybersecurity','Data Analysis','Data Analysis','Network Administration','Database Administration','Cloud Engineering','Human Resources'];
const cityGovernmentSlots:readonly string[]=['Government Policy','Government Policy','Government Policy','Tax Administration','Tax Administration','Tax Administration','City Planning','City Planning','City Planning','Human Resources'];
const airlineSlots:readonly string[]=['Commercial Pilot','Commercial Pilot','Commercial Pilot','Flight Attendant','Flight Attendant','Flight Attendant','Flight Attendant','Flight Attendant','Airport','Airport'];
const cityPoliceSlots:readonly string[]=['City Police','City Police','City Police','City Police','City Police','City Police','City Police','City Police'];
const statePoliceSlots:readonly string[]=['State Police','State Police','State Police','State Police','State Police','State Police','State Police','State Police'];
const fireDepartmentSlots:readonly string[]=['Fire Department','Fire Department','Fire Department','Fire Department','Fire Department','Fire Department','Fire Department','Fire Department'];
const emsSlots:readonly string[]=['EMS','EMS','EMS','EMS','EMS','EMS'];
const correctionsSlots:readonly string[]=['Corrections','Corrections','Corrections','Corrections','Corrections','Corrections'];
const dioceseSlots:readonly string[]=['Priesthood','Priesthood','Priesthood','Priesthood','Priesthood','Priesthood'];
const conventSlots:readonly string[]=['Sisterhood','Sisterhood','Sisterhood','Sisterhood','Sisterhood','Sisterhood'];
const casinoSlots:readonly string[]=['Casino','Casino','Casino','Casino','Casino','Casino','Bartending','Bartending','Security','Security'];
const retailStoreSlots:readonly string[]=['Retail','Retail','Retail','Retail','Retail','Retail'];
const fastFoodSlots:readonly string[]=['Fast Food','Fast Food','Fast Food','Fast Food','Fast Food','Fast Food'];
const carDealershipSlots:readonly string[]=['Car Dealership','Car Dealership','Car Dealership','Car Dealership','Automotive','Automotive','Automotive','Automotive'];
const beautySalonSlots:readonly string[]=['Hairdressing','Hairdressing','Hairdressing','Hairdressing','Nail Technician','Nail Technician','Nail Technician','Massage Therapy','Massage Therapy','Makeup Artistry'];
const barbershopSlots:readonly string[]=['Barber','Barber','Barber','Barber'];
const tattooStudioSlots:readonly string[]=['Tattoo Artistry','Tattoo Artistry','Tattoo Artistry','Tattoo Artistry'];
const realEstateAgencySlots:readonly string[]=['Real Estate','Real Estate','Real Estate','Real Estate','Real Estate','Real Estate'];
const securityCompanySlots:readonly string[]=['Security','Security','Security','Security','Security','Security'];
const stripClubSlots:readonly string[]=['Strip Club','Strip Club','Strip Club','Strip Club','Strip Club','Strip Club','Bartending','Bartending','Security','Security'];
const bakerySlots:readonly string[]=['Baking','Baking','Baking','Baking','Baking','Baking'];
const accountingFirmSlots:readonly string[]=['Accounting','Accounting','Accounting','Accounting','Accounting','Accounting','IT Support','Human Resources'];
const investmentFirmSlots:readonly string[]=['Investment Banking','Investment Banking','Investment Banking','Investment Banking','Stock Brokerage','Stock Brokerage','Stock Brokerage','Corporate Finance','Corporate Finance','Human Resources'];
const insuranceCompanySlots:readonly string[]=['Insurance','Insurance','Insurance','Insurance','Insurance','Insurance','Accounting','Human Resources'];
const financialAdvisoryFirmSlots:readonly string[]=['Financial Advising','Financial Advising','Financial Advising','Financial Advising','Financial Advising','Financial Advising','Accounting','Human Resources'];
const businessConsultingFirmSlots:readonly string[]=['Business Analysis','Business Analysis','Business Analysis','Business Operations','Business Operations','Business Operations','Economics','Accounting','Human Resources'];
const newsOrganizationSlots:readonly string[]=['Journalism','Journalism','Journalism','Journalism','Reporting','Reporting','Publishing','Photography','Cinematography','Cinematography'];
const publishingHouseSlots:readonly string[]=['Publishing','Publishing','Publishing','Publishing','Copywriting','Copywriting','Copywriting','Graphic Design'];
const artGallerySlots:readonly string[]=['Art Gallery','Art Gallery','Art Gallery','Art Gallery','Art Gallery','Illustration','Illustration','Archives'];
const museumSlots:readonly string[]=['Museum','Museum','Museum','Museum','Museum','Archaeology','Archaeology','Archives'];
const jobs=(occupation:Occupation):Job[]=>occupation.jobs?.length?occupation.jobs:occupation.job?[occupation.job]:[];
const primaryJob=(occupation:Occupation)=>jobs(occupation).find(job=>job.employmentType==='full-time')??jobs(occupation)[0];
const bankEmployer=(job:Job|undefined)=>Boolean(job&&/ Bank$/.test(job.employer));
const hospitalEmployer=(job:Job|undefined)=>Boolean(job&&/ Medical Center$/.test(job.employer));
const schoolEmployer=(job:Job|undefined)=>Boolean(job&&/ School$/.test(job.employer));
const hotelEmployer=(job:Job|undefined)=>Boolean(job&&/ Hotel$/.test(job.employer));
const restaurantEmployer=(job:Job|undefined)=>Boolean(job&&/ Restaurant$/.test(job.employer)&&!/ Fast Food Restaurant$/.test(job.employer));
const groceryEmployer=(job:Job|undefined)=>Boolean(job&&/ Market$/.test(job.employer));
const lawFirmEmployer=(job:Job|undefined)=>Boolean(job&&/ Law Group$/.test(job.employer));
const corporateOfficeEmployer=(job:Job|undefined)=>Boolean(job&&/ Corporation$/.test(job.employer));
const technologyCompanyEmployer=(job:Job|undefined)=>Boolean(job&&/ Technology Solutions$/.test(job.employer));
const cityGovernmentEmployer=(job:Job|undefined)=>Boolean(job&&/ City Government$/.test(job.employer));
const airlineEmployer=(job:Job|undefined)=>Boolean(job&&/ Airlines$/.test(job.employer));
const cityPoliceEmployer=(job:Job|undefined)=>Boolean(job&&/ Police Department$/.test(job.employer));
const statePoliceEmployer=(job:Job|undefined)=>Boolean(job&&/ State Police$/.test(job.employer));
const fireDepartmentEmployer=(job:Job|undefined)=>Boolean(job&&/ Fire Department$/.test(job.employer));
const emsEmployer=(job:Job|undefined)=>Boolean(job&&/ EMS Department$/.test(job.employer));
const correctionsEmployer=(job:Job|undefined)=>Boolean(job&&/ Corrections Department$/.test(job.employer));
const dioceseEmployer=(job:Job|undefined)=>Boolean(job&&/ Diocese$/.test(job.employer));
const conventEmployer=(job:Job|undefined)=>Boolean(job&&/ Convent$/.test(job.employer));
const casinoEmployer=(job:Job|undefined)=>Boolean(job&&/ Casino$/.test(job.employer));
const retailStoreEmployer=(job:Job|undefined)=>Boolean(job&&/ Retail Store$/.test(job.employer));
const fastFoodEmployer=(job:Job|undefined)=>Boolean(job&&/ Fast Food Restaurant$/.test(job.employer));
const carDealershipEmployer=(job:Job|undefined)=>Boolean(job&&/ Car Dealership$/.test(job.employer));
const beautySalonEmployer=(job:Job|undefined)=>Boolean(job&&/ Beauty Salon$/.test(job.employer));
const barbershopEmployer=(job:Job|undefined)=>Boolean(job&&/ Barbershop$/.test(job.employer));
const tattooStudioEmployer=(job:Job|undefined)=>Boolean(job&&/ Tattoo Studio$/.test(job.employer));
const realEstateAgencyEmployer=(job:Job|undefined)=>Boolean(job&&/ Real Estate Agency$/.test(job.employer));
const securityCompanyEmployer=(job:Job|undefined)=>Boolean(job&&/ Security$/.test(job.employer));
const stripClubEmployer=(job:Job|undefined)=>Boolean(job&&/ Strip Club$/.test(job.employer));
const bakeryEmployer=(job:Job|undefined)=>Boolean(job&&/ Bakery$/.test(job.employer));
const accountingFirmEmployer=(job:Job|undefined)=>Boolean(job&&/ Accounting$/.test(job.employer));
const investmentFirmEmployer=(job:Job|undefined)=>Boolean(job&&/ Investment Firm$/.test(job.employer));
const insuranceCompanyEmployer=(job:Job|undefined)=>Boolean(job&&/ Insurance Company$/.test(job.employer));
const financialAdvisoryFirmEmployer=(job:Job|undefined)=>Boolean(job&&/ Financial Advisory Firm$/.test(job.employer));
const businessConsultingFirmEmployer=(job:Job|undefined)=>Boolean(job&&/ Business Consulting Firm$/.test(job.employer));
const newsOrganizationEmployer=(job:Job|undefined)=>Boolean(job&&/ News Organization$/.test(job.employer));
const publishingHouseEmployer=(job:Job|undefined)=>Boolean(job&&/ Publishing House$/.test(job.employer));
const artGalleryEmployer=(job:Job|undefined)=>Boolean(job&&/ Art Gallery$/.test(job.employer));
const museumEmployer=(job:Job|undefined)=>Boolean(job&&/ Museum$/.test(job.employer));
const workplaceSlots=(job:Job|undefined):readonly string[]|undefined=>bankEmployer(job)?bankSlots:hospitalEmployer(job)?hospitalSlots:schoolEmployer(job)?schoolSlots:hotelEmployer(job)?hotelSlots:restaurantEmployer(job)?restaurantSlots:groceryEmployer(job)?grocerySlots:lawFirmEmployer(job)?lawFirmSlots:corporateOfficeEmployer(job)?corporateOfficeSlots:technologyCompanyEmployer(job)?technologyCompanySlots:cityGovernmentEmployer(job)?cityGovernmentSlots:airlineEmployer(job)?airlineSlots:cityPoliceEmployer(job)?cityPoliceSlots:statePoliceEmployer(job)?statePoliceSlots:fireDepartmentEmployer(job)?fireDepartmentSlots:emsEmployer(job)?emsSlots:correctionsEmployer(job)?correctionsSlots:dioceseEmployer(job)?dioceseSlots:conventEmployer(job)?conventSlots:casinoEmployer(job)?casinoSlots:retailStoreEmployer(job)?retailStoreSlots:fastFoodEmployer(job)?fastFoodSlots:carDealershipEmployer(job)?carDealershipSlots:beautySalonEmployer(job)?beautySalonSlots:barbershopEmployer(job)?barbershopSlots:tattooStudioEmployer(job)?tattooStudioSlots:realEstateAgencyEmployer(job)?realEstateAgencySlots:securityCompanyEmployer(job)?securityCompanySlots:stripClubEmployer(job)?stripClubSlots:bakeryEmployer(job)?bakerySlots:accountingFirmEmployer(job)?accountingFirmSlots:investmentFirmEmployer(job)?investmentFirmSlots:insuranceCompanyEmployer(job)?insuranceCompanySlots:financialAdvisoryFirmEmployer(job)?financialAdvisoryFirmSlots:businessConsultingFirmEmployer(job)?businessConsultingFirmSlots:newsOrganizationEmployer(job)?newsOrganizationSlots:publishingHouseEmployer(job)?publishingHouseSlots:artGalleryEmployer(job)?artGallerySlots:museumEmployer(job)?museumSlots:undefined;
const integer=(random:()=>number,min:number,max:number)=>min+Math.floor(random()*(max-min+1));

function personName(random:()=>number,used:Set<string>):{name:string;gender:'Male'|'Female'}{
 const gender=random()<.5?'Male':'Female',given=givenNamesForGender(gender);let name='';
 do{name=`${given[integer(random,0,given.length-1)]} ${namePool.surnames[integer(random,0,namePool.surnames.length-1)]}`;}while(used.has(name));
 used.add(name);return {name,gender};
}
function makePerson(life:Life,employer:string,slot:string,career:string,serial:string,used:Set<string>,manager=false):WorkplacePerson{
 const id=`work:${employer}:${slot}:${serial}`,random=seededRandom(`${life.id}:${id}`),identity=personName(random,used),careerPositions=positions.filter(position=>position.career===career),position=manager?undefined:careerPositions[integer(random,0,careerPositions.length-1)]?.title;
 return {id,name:identity.name,gender:identity.gender,ageOffset:integer(random,manager?25:0,manager?45:35),relation:manager?'Manager':'Coworker',group:manager?'Management':'Coworkers',strength:manager?initialStaffRelationship(life.id,id,life.stats.Intelligence,playerHiddenStats(life).Charisma,playerHiddenStats(life).Discipline):initialRelationship(life.id,id,playerHiddenStats(life).Charisma,life.stats.Appearance),professionalism:roleStat(life.id+':'+id,'professionalism'),coolness:roleStat(life.id+':'+id,'coolness'),...(manager?{}:{career,position}),slot};
}
function initialWorkplaceRoster(life:Life,job:Job,slots:readonly string[]):WorkplacePerson[]{
 const workplace=bankEmployer(job)?'bank':hospitalEmployer(job)?'hospital':schoolEmployer(job)?'school':hotelEmployer(job)?'hotel':restaurantEmployer(job)?'restaurant':groceryEmployer(job)?'grocery':lawFirmEmployer(job)?'law-firm':corporateOfficeEmployer(job)?'corporate-office':technologyCompanyEmployer(job)?'technology-company':cityGovernmentEmployer(job)?'city-government':airlineEmployer(job)?'airline':cityPoliceEmployer(job)?'city-police':statePoliceEmployer(job)?'state-police':fireDepartmentEmployer(job)?'fire-department':emsEmployer(job)?'ems':correctionsEmployer(job)?'corrections':dioceseEmployer(job)?'diocese':conventEmployer(job)?'convent':casinoEmployer(job)?'casino':retailStoreEmployer(job)?'retail-store':fastFoodEmployer(job)?'fast-food-restaurant':carDealershipEmployer(job)?'car-dealership':beautySalonEmployer(job)?'beauty-salon':barbershopEmployer(job)?'barbershop':tattooStudioEmployer(job)?'tattoo-studio':realEstateAgencyEmployer(job)?'real-estate-agency':securityCompanyEmployer(job)?'security-company':stripClubEmployer(job)?'strip-club':bakeryEmployer(job)?'bakery':accountingFirmEmployer(job)?'accounting-firm':investmentFirmEmployer(job)?'investment-firm':insuranceCompanyEmployer(job)?'insurance-company':financialAdvisoryFirmEmployer(job)?'financial-advisory-firm':businessConsultingFirmEmployer(job)?'business-consulting-firm':newsOrganizationEmployer(job)?'news-organization':publishingHouseEmployer(job)?'publishing-house':artGalleryEmployer(job)?'art-gallery':'museum',used=new Set<string>(),manager=makePerson(life,job.employer,'manager','',String(job.startAge),used,true),coworkers=slots.map((career,index)=>makePerson(life,job.employer,`${workplace}-${index}`,career,String(job.startAge),used));
 return [manager,...coworkers];
}
function rosterMatchesSlots(roster:readonly WorkplacePerson[]|undefined,slots:readonly string[]):boolean{
 if(!roster||roster.length!==slots.length+1||roster.filter(person=>person.relation==='Manager').length!==1)return false;
 const coworkers=roster.filter(person=>person.relation==='Coworker');
 return slots.every((career,index)=>coworkers[index]?.career===career);
}
export function ensureWorkplaceRoster(life:Life,occupation:Occupation):Occupation{
 const job=primaryJob(occupation),slots=workplaceSlots(job);if(!slots){if(!occupation.workRoster&&!occupation.workRosterEmployer)return occupation;const {workRoster:_,workRosterEmployer:__,...withoutRoster}=occupation;return withoutRoster;}
 if(occupation.workRosterEmployer===job!.employer&&rosterMatchesSlots(occupation.workRoster,slots))return occupation;
 return {...occupation,workRosterEmployer:job!.employer,workRoster:initialWorkplaceRoster(life,job!,slots)};
}
export function advanceWorkplaceRoster(life:Life,occupation:Occupation,age:number):Occupation{
 const ensured=ensureWorkplaceRoster(life,occupation),job=primaryJob(ensured);if(!workplaceSlots(job)||!ensured.workRoster)return ensured;
 const candidates=ensured.workRoster;if(!candidates.length)return ensured;
 const random=seededRandom(`${life.id}:${job!.employer}:${age}:turnover`),departing=candidates[Math.floor(random()*candidates.length)],used=new Set(ensured.workRoster.filter(person=>person.id!==departing.id).map(person=>person.name)),replacement=makePerson(life,job!.employer,departing.slot,departing.career??'',String(age),used,departing.relation==='Manager');
 return {...ensured,workRoster:ensured.workRoster.map(person=>person.id===departing.id?replacement:person)};
}
