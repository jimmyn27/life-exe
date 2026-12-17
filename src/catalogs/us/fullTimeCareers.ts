export type EducationRequirement='None'|'High School/GED'|'Community College'|'University'|'Graduate School'|'Business School'|'Law School'|'Medical School';

export type CareerPosition={
 id:string;
 careerId:string;
 category:string;
 career:string;
 title:string;
 rank:number;
 education:EducationRequirement;
 experience:number;
 salaryRange:readonly [number,number];
 weeklyHours:40;
};

export type CareerDefinition={id:string;category:string;name:string;positionIds:readonly string[]};

const workbookRows = [["Agriculture and Primary Industries","Farming","Farmhand","None"],["Agriculture and Primary Industries","Farming","Farmer","None"],["Agriculture and Primary Industries","Fishing","Deckhand","None"],["Business & Finance","Accounting","Junior Accountant","Community College"],["Business & Finance","Accounting","Accountant","Community College"],["Business & Finance","Accounting","Senior Accountant","Community College"],["Business & Finance","Retail Banking","Junior Bank Teller","Community College"],["Business & Finance","Retail Banking","Bank Teller","Community College"],["Business & Finance","Retail Banking","Senior Bank Teller","Community College"],["Business & Finance","Retail Banking","Junior Banker","Community College"],["Business & Finance","Retail Banking","Banker","Community College"],["Business & Finance","Retail Banking","Senior Banker","Community College"],["Business & Finance","Corporate Finance","Junior Financial Analyst","University"],["Business & Finance","Corporate Finance","Financial Analyst","University"],["Business & Finance","Corporate Finance","Senior Financial Analyst","University"],["Business & Finance","Investment Banking","Junior Investment Banker","University"],["Business & Finance","Investment Banking","Investment Banker","University"],["Business & Finance","Investment Banking","Senior Investment Banker","University"],["Business & Finance","Securities Brokerage","Junior Stockbroker","University"],["Business & Finance","Securities Brokerage","Stockbroker","University"],["Business & Finance","Securities Brokerage","Senior Stockbroker","University"],["Business & Finance","Business Analysis","Junior Business Analyst","Community College"],["Business & Finance","Business Analysis","Business Analyst","Community College"],["Business & Finance","Business Analysis","Senior Business Analyst","Community College"],["Business & Finance","Human Resources","Junior HR Specialist","Community College"],["Business & Finance","Human Resources","HR Specialist","Community College"],["Business & Finance","Human Resources","Senior HR Specialist","Community College"],["Business & Finance","Business Operations","Junior Operations Analyst","Community College"],["Business & Finance","Business Operations","Operations Analyst","Community College"],["Business & Finance","Business Operations","Senior Operations Analyst","Community College"],["Business & Finance","Economics","Junior Economist","University"],["Business & Finance","Economics","Economist","Graduate School"],["Business & Finance","Economics","Senior Economist","Graduate School"],["Business & Finance","Insurance","Junior Insurance Agent","Community College"],["Business & Finance","Insurance","Insurance Agent","Community College"],["Business & Finance","Insurance","Senior Insurance Agent","Community College"],["Creative Arts and Media","Journalism","Junior Reporter","Community College"],["Creative Arts and Media","Journalism","Reporter","University"],["Creative Arts and Media","Journalism","Senior Reporter","University"],["Creative Arts and Media","Photography","Junior Photographer","High School/GED"],["Creative Arts and Media","Photography","Photographer","High School/GED"],["Creative Arts and Media","Photography","Senior Photographer","High School/GED"],["Creative Arts and Media","Camera","Junior Cameraperson","High School/GED"],["Creative Arts and Media","Camera","Cameraperson","High School/GED"],["Creative Arts and Media","Camera","Senior Cameraperson","High School/GED"],["Creative Arts and Media","Public Relations","Junior Public Relations Specialist","Community College"],["Creative Arts and Media","Public Relations","Public Relations Specialist","University"],["Creative Arts and Media","Public Relations","Senior Public Relations Specialist","University"],["Creative Arts and Media","Copywrite","Junior Copywriter","Community College"],["Creative Arts and Media","Copywrite","Copywriter","University"],["Creative Arts and Media","Copywrite","Senior Copywriter","University"],["Creative Arts and Media","Publishing","Junior Editor","Community College"],["Creative Arts and Media","Publishing","Editor","University"],["Creative Arts and Media","Publishing","Senior Editor","University"],["Creative Arts and Media","Graphic Design","Junior Graphic Designer","Community College"],["Creative Arts and Media","Graphic Design","Graphic Designer","University"],["Creative Arts and Media","Graphic Design","Senior Graphic Designer","University"],["Creative Arts and Media","Interior Design","Junior Interior Designer","Community College"],["Creative Arts and Media","Interior Design","Interior Designer","Community College"],["Creative Arts and Media","Interior Design","Senior Interior Designer","Community College"],["Creative Arts and Media","Fashion Design","Junior Fashion Designer","Community College"],["Creative Arts and Media","Fashion Design","Fashion Designer","University"],["Creative Arts and Media","Fashion Design","Senior Fashion Designer","University"],["Creative Arts and Media","Animation","Junior Animator","Community College"],["Creative Arts and Media","Animation","Animator","University"],["Creative Arts and Media","Animation","Senior Animator","University"],["Creative Arts and Media","Game Design","Junior Game Designer","Community College"],["Creative Arts and Media","Game Design","Game Designer","University"],["Creative Arts and Media","Game Design","Senior Game Designer","University"],["Creative Arts and Media","Art Gallery","Gallery Attendant","High School/GED"],["Creative Arts and Media","Art Gallery","Gallery Assistant","Community College"],["Creative Arts and Media","Art Gallery","Gallery Curator","Graduate School"],["Creative Arts and Media","Art Gallery","Museum Attendant","High School/GED"],["Creative Arts and Media","Art Gallery","Museum Assistant","Community College"],["Creative Arts and Media","Art Gallery","Museum Curator","Graduate School"],["Creative Arts and Media","Archives","Archives Assistant","Community College"],["Creative Arts and Media","Archives","Archivist","Graduate School"],["Creative Arts and Media","Archives","Senior Archivist","Graduate School"],["Education","School","Substitute Teacher","Community College"],["Education","School","School Teacher","University"],["Education","University","Assistant Professor","Graduate School"],["Education","University","Associate Professor","Graduate School"],["Education","University","Professor","Graduate School"],["Education","Library","Library Assistant","Community College"],["Education","Library","Librarian","Graduate School"],["Education","Library","Senior Librarian","Graduate School"],["Energy, Utilities, and Natural Resources","Power Plant","Power Plant Operator","Community College"],["Energy, Utilities, and Natural Resources","Electrical Utility","Powerline Technician","Community College"],["Energy, Utilities, and Natural Resources","Water Treatment","Water Treatment Operator","Community College"],["Energy, Utilities, and Natural Resources","Gas Utility","Gas Technician","Community College"],["Energy, Utilities, and Natural Resources","Oil and Gas","Roustabout","High School/GED"],["Energy, Utilities, and Natural Resources","Oil and Gas","Roughneck","High School/GED"],["Energy, Utilities, and Natural Resources","Oil and Gas","Driller","High School/GED"],["Energy, Utilities, and Natural Resources","Mining","Miner","High School/GED"],["Energy, Utilities, and Natural Resources","Forestry","Lumberjack","High School/GED"],["Engineering","Civil Engineering","Junior Civil Engineer","University"],["Engineering","Civil Engineering","Civil Engineer","University"],["Engineering","Civil Engineering","Senior Civil Engineer","Graduate School"],["Engineering","Mechanical Engineering","Junior Mechanical Engineer","University"],["Engineering","Mechanical Engineering","Mechanical Engineer","University"],["Engineering","Mechanical Engineering","Senior Mechanical Engineer","Graduate School"],["Engineering","Electrical Engineering","Junior Electrical Engineer","University"],["Engineering","Electrical Engineering","Electrical Engineer","University"],["Engineering","Electrical Engineering","Senior Electrical Engineer","Graduate School"],["Engineering","Architecture","Junior Architect","University"],["Engineering","Architecture","Architect","University"],["Engineering","Architecture","Senior Architect","University"],["Healthcare","Nursing","Nursing Assistant","High School/GED"],["Healthcare","Nursing","Practical Nurse","Community College"],["Healthcare","Nursing","Registered Nurse","Community College"],["Healthcare","Nursing","Nurse Practioner","Graduate School"],["Healthcare","Medicine","Junior Physician","Medical School"],["Healthcare","Medicine","Physician","Medical School"],["Healthcare","Medicine","Senior Physician","Medical School"],["Healthcare","Surgery","Resident Surgeon","Medical School"],["Healthcare","Surgery","Attending Surgeon","Medical School"],["Healthcare","Surgery","Chief Surgeon","Medical School"],["Healthcare","Psychology","Junior Psychologist","Graduate School"],["Healthcare","Psychology","Psychologist","Graduate School"],["Healthcare","Psychology","Senior Psychologist","Graduate School"],["Healthcare","Mental Health Therapy","Junior Therapist","Graduate School"],["Healthcare","Mental Health Therapy","Therapist","Graduate School"],["Healthcare","Mental Health Therapy","Senior Therapist","Graduate School"],["Healthcare","Physical Therapy","Junior Physical Therapist","Graduate School"],["Healthcare","Physical Therapy","Physical Therapist","Graduate School"],["Healthcare","Physical Therapy","Senior Physical Therapist","Graduate School"],["Healthcare","Chiropractic","Junior Chiropractor","Medical School"],["Healthcare","Chiropractic","Chiropractor","Medical School"],["Healthcare","Chiropractic","Senior Chiropractor","Medical School"],["Healthcare","Kinesiology","Junior Kinesiologist","University"],["Healthcare","Kinesiology","Kinesiologist","Graduate School"],["Healthcare","Kinesiology","Senior Kinesiologist","Graduate School"],["Healthcare","Dental Hygiene","Junior Dental Hygienist","Community College"],["Healthcare","Dental Hygiene","Dental Hygienist","Community College"],["Healthcare","Dental Hygiene","Senior Dental Hygienist","Community College"],["Healthcare","Dentistry","Junior Dentist","Medical School"],["Healthcare","Dentistry","Dentist","Medical School"],["Healthcare","Dentistry","Senior Dentist","Medical School"],["Healthcare","Pharmacy","Junior Pharmacist","Medical School"],["Healthcare","Pharmacy","Pharmacist","Medical School"],["Healthcare","Pharmacy","Senior Pharmacist","Medical School"],["Healthcare","Vetinary","Junior Veterinarian","Medical School"],["Healthcare","Vetinary","Veterinarian","Medical School"],["Healthcare","Vetinary","Senior Veterinarian","Medical School"],["Law","Paralegal","Junior Paralegal","Community College"],["Law","Paralegal","Paralegal","Community College"],["Law","Paralegal","Senior Paralegal","Community College"],["Law","Law Firm","Junior Associate","Law School"],["Law","Law Firm","Associate","Law School"],["Law","Law Firm","Senior Associate","Law School"],["Law","Law Firm","Junior Partner","Law School"],["Law","Law Firm","Partner","Law School"],["Law","Law Firm","Senior Partner","Law School"],["Law","Prosecution","Junior Prosecutor","Law School"],["Law","Prosecution","Prosecutor","Law School"],["Law","Prosecution","Senior Prosecutor","Law School"],["Law","Public Defence","Junior Public Defender","Law School"],["Law","Public Defence","Public Defender","Law School"],["Law","Public Defence","Senior Public Defender","Law School"],["Law","Corporate Law","Junior Counsel","Law School"],["Law","Corporate Law","Counsel","Law School"],["Law","Corporate Law","Senior Counsel","Law School"],["Manufacturing","Production","Factory Worker","None"],["Military and Defence","Army","Private","High School/GED"],["Military and Defence","Army","Corporal","High School/GED"],["Military and Defence","Army","Sergeant","High School/GED"],["Military and Defence","Army","Junior Officer","University"],["Military and Defence","Army","Officer","University"],["Military and Defence","Army","Senior Officer","University"],["Military and Defence","Marine Corps","Private","High School/GED"],["Military and Defence","Marine Corps","Corporal","High School/GED"],["Military and Defence","Marine Corps","Sergeant","High School/GED"],["Military and Defence","Marine Corps","Junior Officer","University"],["Military and Defence","Marine Corps","Officer","University"],["Military and Defence","Marine Corps","Senior Officer","University"],["Military and Defence","Navy","Seaman Apprentice","High School/GED"],["Military and Defence","Navy","Seaman","High School/GED"],["Military and Defence","Navy","Senior Seaman","High School/GED"],["Military and Defence","Navy","Junior Officer","University"],["Military and Defence","Navy","Officer","University"],["Military and Defence","Navy","Senior Officer","University"],["Military and Defence","Air Force","Junior Airman","High School/GED"],["Military and Defence","Air Force","Airman","High School/GED"],["Military and Defence","Air Force","Senior Airman","High School/GED"],["Military and Defence","Air Force","Junior Officer","University"],["Military and Defence","Air Force","Officer","University"],["Military and Defence","Air Force","Senior Officer","University"],["Public Safety and Government","Police","Police Cadet","High School/GED"],["Public Safety and Government","Police","Police Officer","High School/GED"],["Public Safety and Government","Police","Police Sergeant","High School/GED"],["Public Safety and Government","Fire Department","Probationary Firefighter","High School/GED"],["Public Safety and Government","Fire Department","Firefighter","High School/GED"],["Public Safety and Government","Fire Department","Senior Firefighter","High School/GED"],["Public Safety and Government","EMS","Junior Paramedic","Community College"],["Public Safety and Government","EMS","Paramedic","Community College"],["Public Safety and Government","EMS","Senior Paramedic","Community College"],["Public Safety and Government","Corrections","Junior Correctional Officer","High School/GED"],["Public Safety and Government","Corrections","Correctional Officer","High School/GED"],["Public Safety and Government","Corrections","Senior Correctional Officer","High School/GED"],["Public Safety and Government","Government Policy","Junior Policy Analyst","Community College"],["Public Safety and Government","Government Policy","Policy Analyst","University"],["Public Safety and Government","Government Policy","Senior Policy Analyst","University"],["Public Safety and Government","Lobbying","Junior Lobbyist","University"],["Public Safety and Government","Lobbying","Lobbyist","University"],["Public Safety and Government","Lobbying","Senior Lobbyist","University"],["Public Safety and Government","Tax Administration","Junior Tax Officer","Community College"],["Public Safety and Government","Tax Administration","Tax Officer","University"],["Public Safety and Government","Tax Administration","Senior Tax Officer","University"],["Religion and Spiritual Services","Priesthood","Postulant","University"],["Religion and Spiritual Services","Priesthood","Deacon","Graduate School"],["Religion and Spiritual Services","Priesthood","Priest","Graduate School"],["Religion and Spiritual Services","Sisterhood","Novice","High School/GED"],["Religion and Spiritual Services","Sisterhood","Sister","High School/GED"],["Religion and Spiritual Services","Sisterhood","Mother","High School/GED"],["Sales and Service","Retail","Sales Associate","None"],["Sales and Service","Fast Food","Crew Member","None"],["Sales and Service","Grocery","Grocery Clerk","None"],["Sales and Service","Hotel","Receptionist","None"],["Sales and Service","Hotel","Concierge","None"],["Sales and Service","Hotel Housekeeping","Room Attendant","None"],["Sales and Service","Restaurant","Host","None"],["Sales and Service","Restaurant","Server","None"],["Sales and Service","Restaurant","Head Server","None"],["Sales and Service","Culinary","Dishwasher","None"],["Sales and Service","Culinary","Prep Cook","High School/GED"],["Sales and Service","Culinary","Line Cook","High School/GED"],["Sales and Service","Culinary","Sous Chef","High School/GED"],["Sales and Service","Culinary","Head Chef","High School/GED"],["Sales and Service","Baking","Bakery Assistant","None"],["Sales and Service","Baking","Baker","High School/GED"],["Sales and Service","Baking","Head Baker","High School/GED"],["Sales and Service","Corporate Sales","Junior Sales Representative","High School/GED"],["Sales and Service","Corporate Sales","Sales Representative","High School/GED"],["Sales and Service","Corporate Sales","Senior Sales Representative","High School/GED"],["Sales and Service","Car Dealership","Junior Salesperson","High School/GED"],["Sales and Service","Car Dealership","Salesperson","High School/GED"],["Sales and Service","Car Dealership","Senior Salesperson","High School/GED"],["Sales and Service","Janitorial","Janitor","None"],["Sales and Service","Security","Security Guard","High School/GED"],["Sales and Service","Casino","Junior Dealer","High School/GED"],["Sales and Service","Casino","Dealer","High School/GED"],["Sales and Service","Casino","Senior Dealer","High School/GED"],["Sales and Service","Real Estate","Junior Real Estate Agent","High School/GED"],["Sales and Service","Real Estate","Real Estate Agent","High School/GED"],["Sales and Service","Real Estate","Senior Real Estate Agent","High School/GED"],["Sales and Service","Flight Attendant","Junior Flight Attendant","High School/GED"],["Sales and Service","Flight Attendant","Flight Attendant","High School/GED"],["Sales and Service","Flight Attendant","Senior Flight Attendant","High School/GED"],["Sales and Service","Strip Club","Dancer","None"],["Sales and Service","Bartending","Junior Bartender","None"],["Sales and Service","Bartending","Bartender","None"],["Sales and Service","Bartending","Senior Bartender","None"],["Sales and Service","Barber","Apprentice Barber","None"],["Sales and Service","Barber","Barber","None"],["Sales and Service","Barber","Master barber","None"],["Sales and Service","Hairdressing","Apprentice Hairstylist","None"],["Sales and Service","Hairdressing","Hairstylist","None"],["Sales and Service","Hairdressing","Master Hairstylist","None"],["Sales and Service","Nail Technician","Apprentice Nail Technician","None"],["Sales and Service","Nail Technician","Nail Technician","None"],["Sales and Service","Nail Technician","Master Nail Technician","None"],["Sales and Service","Massage Therapy","Massage Therapist","None"],["Sales and Service","Tattoo Artistry","Apprentice Tattoo Artist","None"],["Sales and Service","Tattoo Artistry","Tattoo Artist","None"],["Sales and Service","Tattoo Artistry","Master Tattoo Artist","None"],["Sales and Service","Makeup Artistry","Apprentice Makeup Artist","None"],["Sales and Service","Makeup Artistry","Makeup Artist","None"],["Sales and Service","Makeup Artistry","Master Makeup Artist","None"],["Science","Biology","Junior Biologist","University"],["Science","Biology","Biologist","Graduate School"],["Science","Biology","Senior Biologist","Graduate School"],["Science","Chemistry","Junior Chemist","University"],["Science","Chemistry","Chemist","Graduate School"],["Science","Chemistry","Senior Chemist","Graduate School"],["Science","Physics","Junior Physicist","University"],["Science","Physics","Physicist","Graduate School"],["Science","Physics","Senior Physicist","Graduate School"],["Science","Environment","Junior Environmental Scientist","University"],["Science","Environment","Environmental Scientist","Graduate School"],["Science","Environment","Senior Environmental Scientist","Graduate School"],["Science","Geology","Junior Geologist","University"],["Science","Geology","Geologist","Graduate School"],["Science","Geology","Senior Geologist","Graduate School"],["Science","Archaeology","Junior Archaeologist","University"],["Science","Archaeology","Archaeologist","Graduate School"],["Science","Archaeology","Senior Archaeologist","Graduate School"],["Skilled Trades","Construction","Construction Worker","High School/GED"],["Skilled Trades","Carpentry","Apprentice Carpenter","High School/GED"],["Skilled Trades","Carpentry","Carpenter","High School/GED"],["Skilled Trades","Carpentry","Master Carpenter","High School/GED"],["Skilled Trades","Electricial","Apprentice Electrician","High School/GED"],["Skilled Trades","Electricial","Electrician","High School/GED"],["Skilled Trades","Electricial","Master Electrician","High School/GED"],["Skilled Trades","Plumbing","Apprentice Plumber","High School/GED"],["Skilled Trades","Plumbing","Plumber","High School/GED"],["Skilled Trades","Plumbing","Master Plumber","High School/GED"],["Skilled Trades","Automotive","Apprentice Mechanic","High School/GED"],["Skilled Trades","Automotive","Mechanic","High School/GED"],["Skilled Trades","Automotive","Master Mechanic","High School/GED"],["Skilled Trades","Welding","Apprentice Welder","High School/GED"],["Skilled Trades","Welding","Welder","High School/GED"],["Skilled Trades","Welding","Master Welder","High School/GED"],["Skilled Trades","HVAC","Apprentice HVAC Technician","High School/GED"],["Skilled Trades","HVAC","HVAC Technician","High School/GED"],["Skilled Trades","HVAC","Master HVAC Technician","High School/GED"],["Skilled Trades","Masonry","Apprentice Mason","High School/GED"],["Skilled Trades","Masonry","Mason","High School/GED"],["Skilled Trades","Masonry","Master Mason","High School/GED"],["Skilled Trades","Roofing","Apprentice Roofer","High School/GED"],["Skilled Trades","Roofing","Roofer","High School/GED"],["Skilled Trades","Roofing","Master Roofer","High School/GED"],["Skilled Trades","Tailoring","Apprentice Tailor","High School/GED"],["Skilled Trades","Tailoring","Tailor","High School/GED"],["Skilled Trades","Tailoring","Master Tailor","High School/GED"],["Social Services","Social Work","Junior Social Worker","Community College"],["Social Services","Social Work","Social Worker","University"],["Social Services","Social Work","Senior Social Worker","University"],["Social Services","Probation","Junior Probation Officer","University"],["Social Services","Probation","Probation Officer","University"],["Social Services","Probation","Senior Probation Officer","University"],["Technology","Software Development","Junior Software Developer","Community College"],["Technology","Software Development","Software Developer","University"],["Technology","Software Development","Senior Software Developer","University"],["Technology","IT Support","Junior IT Technician","Community College"],["Technology","IT Support","IT Technician","Community College"],["Technology","IT Support","Senior IT Technician","Community College"],["Technology","Cybersecurity","Junior Cybersecurity Analyst","Community College"],["Technology","Cybersecurity","Cybersecurity Analyst","University"],["Technology","Cybersecurity","Senior Cybersecurity Analyst","University"],["Technology","Data Analysis","Junior Data Analyst","Community College"],["Technology","Data Analysis","Data Analyst","University"],["Technology","Data Analysis","Senior Data Analyst","University"],["Transportation and Logistics","Trucking","Truck Driver","High School/GED"],["Transportation and Logistics","Public Transit","Transit Operator","High School/GED"],["Transportation and Logistics","Rail","Rail Yard Worker","High School/GED"],["Transportation and Logistics","Rail","Train Conductor","High School/GED"],["Transportation and Logistics","Airport","Baggage Handler","None"],["Transportation and Logistics","Air Traffic Control","Junior Air Traffic Controller","Community College"],["Transportation and Logistics","Air Traffic Control","Air Traffic Controller","Community College"],["Transportation and Logistics","Air Traffic Control","Senior Air Traffic Controller","Community College"],["Transportation and Logistics","Commercial Pilot","Junior Pilot","University"],["Transportation and Logistics","Commercial Pilot","Pilot","University"],["Transportation and Logistics","Commercial Pilot","Senior Pilot","University"],["Transportation and Logistics","Port","Dockworker","None"],["Transportation and Logistics","Shipping","Deckhand","High School/GED"],["Transportation and Logistics","Shipping","Boatswain","High School/GED"],["Transportation and Logistics","Shipping","Captain","High School/GED"],["Transportation and Logistics","Warehouse","Warehouse Worker","None"],["Transportation and Logistics","Supply Chain","Junior Supply Chain Analyst","University"],["Transportation and Logistics","Supply Chain","Supply Chain Analyst","University"],["Transportation and Logistics","Supply Chain","Senior Supply Train Analyst","University"],["Transportation and Logistics","Postal Service","Junior Mail Carrier","High School/GED"],["Transportation and Logistics","Postal Service","Mail Carrier","High School/GED"]] as const satisfies readonly (readonly [string,string,string,EducationRequirement])[];

const slug=(value:string)=>value.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const roundThousand=(value:number)=>Math.max(1000,Math.round(value/1000)*1000);

const categoryBase:Readonly<Record<string,number>>={
 'Agriculture and Primary Industries':32000,
 'Business & Finance':48000,
 'Creative Arts and Media':39000,
 Education:42000,
 'Energy, Utilities, and Natural Resources':50000,
 Engineering:65000,
 Healthcare:42000,
 Law:48000,
 Manufacturing:35000,
 'Military and Defence':36000,
 'Public Safety':45000,
 Government:45000,
 'Religion and Spiritual Services':30000,
 'Sales and Service':30000,
 Science:55000,
 'Skilled Trades':38000,
 'Social Services':44000,
 Technology:57000,
 'Transportation and Logistics':40000,
};

const educationFloor:Readonly<Record<EducationRequirement,number>>={
 None:28000,
 'High School/GED':34000,
 'Community College':44000,
 University:57000,
 'Graduate School':70000,
 'Business School':78000,
 'Law School':90000,
 'Medical School':105000,
};

function specialtyAdjustment(category:string,career:string,title:string):number{
 const text=(category+' '+career+' '+title).toLowerCase();
 let adjustment=0;
 if(/investment banking/.test(text))adjustment+=35000;
 if(/securities brokerage|stockbroker/.test(text))adjustment+=12000;
 if(/corporate finance|economist/.test(text))adjustment+=10000;
 if(/software|cybersecurity|data analyst/.test(text))adjustment+=35000;
 if(/engineering|architect/.test(text))adjustment+=10000;
 if(/air traffic controller/.test(text))adjustment+=65000;
 if(/commercial pilot|\bpilot\b/.test(text))adjustment+=35000;
 if(/oil and gas|roughneck|driller/.test(text))adjustment+=16000;
 if(/power plant|powerline|gas technician/.test(text))adjustment+=12000;
 if(/mining|lumberjack|truck driver|train conductor|dockworker|boatswain|captain/.test(text))adjustment+=7000;
 if(/physician/.test(text))adjustment+=115000;
 if(/surgeon/.test(text))adjustment+=190000;
 if(/resident surgeon/.test(text))adjustment-=100000;
 if(/dentist/.test(text))adjustment+=65000;
 if(/pharmacist/.test(text))adjustment+=35000;
 if(/veterinarian/.test(text))adjustment+=20000;
 if(/chiropractor|psychologist|physical therapist/.test(text))adjustment+=12000;
 if(/registered nurse|nurse practioner/.test(text))adjustment+=30000;
 if(/law firm|corporate law|counsel/.test(text))adjustment+=25000;
 if(/prosecutor|public defender/.test(text))adjustment+=8000;
 if(/professor|curator|archivist|librarian/.test(text))adjustment+=5000;
 if(/police|firefighter|paramedic|correctional/.test(text))adjustment+=6000;
 if(/electrician|plumber|hvac|welder/.test(text))adjustment+=15000;
 if(/postal service|mail carrier/.test(text))adjustment+=10000;
 if(/real estate|corporate sales|car dealership|insurance agent/.test(text))adjustment+=7000;
 if(/partner/.test(text))adjustment+=title.toLowerCase().includes('senior')?90000:title.toLowerCase().includes('junior')?45000:65000;
 if(/chief surgeon/.test(text))adjustment+=75000;
 return adjustment;
}

function experienceFor(career:string,title:string,rank:number):number{
 if(rank===0)return 0;
 const text=(career+' '+title).toLowerCase();
 if(/apprentice/.test(text))return 0;
 if(/master /.test(text))return 5;
 if(/law firm/.test(text))return [0,2,3,4,5,5][rank]??5;
 if(/army|marine corps|navy|air force/.test(career.toLowerCase()))return [0,2,3,4,4,5][rank]??5;
 return [0,2,3,4,4,5][rank]??5;
}

const fixedSalaryBands:Readonly<Record<string,readonly [number,number]>>={
 'Farming:Farmer':[32000,50000],
 'Fishing:Fisher':[30000,48000],
 'Ranching:Rancher':[34000,54000],
 'Beekeeping:Beekeeper':[30000,44000],
};

const careerSalaryBands:Readonly<Record<string,readonly (readonly [number,number])[]>>={
 Accounting:[[38000,65000],[55000,95000],[75000,130000]],
 'Bank Teller':[[28000,45000],[32000,55000],[38000,68000]],
 Banker:[[35000,60000],[45000,78000],[58000,100000]],
 'Corporate Finance':[[50000,90000],[65000,120000],[85000,160000]],
 'Investment Banking':[[70000,130000],[95000,180000],[130000,250000]],
 'Stock Brokerage':[[45000,85000],[60000,120000],[80000,160000]],
 'Business Analysis':[[40000,75000],[55000,100000],[75000,135000]],
 'Human Resources':[[36000,68000],[50000,90000],[68000,120000]],
 'Business Operations':[[38000,72000],[52000,95000],[70000,125000]],
 Economics:[[50000,90000],[70000,125000],[95000,160000]],
 Insurance:[[34000,62000],[45000,82000],[60000,110000]],
 Lending:[[32000,56000],[42000,75000],[55000,95000]],
 'Financial Advising':[[40000,80000],[55000,105000],[75000,145000]],
 Actuarial:[[55000,95000],[75000,130000],[100000,175000]],
};

function salaryFor(category:string,career:string,title:string,education:EducationRequirement,rank:number):readonly [number,number]{
 const fixed=fixedSalaryBands[`${career}:${title}`];
 if(fixed)return fixed;
 const careerBand=careerSalaryBands[career]?.[rank];
 if(careerBand)return careerBand;
 const base=Math.max(categoryBase[category]??36000,educationFloor[education]);
 const step=education==='Medical School'?26000:education==='Law School'?22000:education==='Graduate School'?15000:education==='University'?13000:education==='Community College'?9500:7500;
 const center=base+rank*step+specialtyAdjustment(category,career,title);
 const low=roundThousand(center*.9);
 const high=Math.max(low+5000,roundThousand(center*1.15));
 return [low,high] as const;
}

const careerRows=new Map<string,{category:string;name:string;rows:Array<{title:string;education:EducationRequirement}>}>();
const agricultureAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Agriculture and Primary Industries','Ranching','Rancher','None'],
 ['Agriculture and Primary Industries','Beekeeping','Beekeeper','None'],
];
const businessFinanceAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Business & Finance','Lending','Junior Loan Officer','High School/GED'],
 ['Business & Finance','Lending','Loan Officer','Community College'],
 ['Business & Finance','Lending','Senior Loan Officer','Community College'],
 ['Business & Finance','Financial Advising','Junior Financial Advisor','University'],
 ['Business & Finance','Financial Advising','Financial Advisor','University'],
 ['Business & Finance','Financial Advising','Senior Financial Advisor','University'],
 ['Business & Finance','Actuarial','Junior Actuary','University'],
 ['Business & Finance','Actuarial','Actuary','University'],
 ['Business & Finance','Actuarial','Senior Actuary','Graduate School'],
];
const creativeArtsAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Creative Arts and Media','Journalism','Junior Journalist','Community College'],
 ['Creative Arts and Media','Journalism','Journalist','University'],
 ['Creative Arts and Media','Journalism','Senior Journalist','University'],
 ['Creative Arts and Media','Illustration','Junior Illustrator','Community College'],
 ['Creative Arts and Media','Illustration','Illustrator','University'],
 ['Creative Arts and Media','Illustration','Senior Illustrator','University'],
];
const energyUtilityAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Energy, Utilities, and Natural Resources','Waste Management','Sanitation Worker','High School/GED'],
];
const engineeringAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Engineering','Aerospace Engineering','Junior Aerospace Engineer','University'],
 ['Engineering','Aerospace Engineering','Aerospace Engineer','University'],
 ['Engineering','Aerospace Engineering','Senior Aerospace Engineer','Graduate School'],
 ['Engineering','Chemical Engineering','Junior Chemical Engineer','University'],
 ['Engineering','Chemical Engineering','Chemical Engineer','University'],
 ['Engineering','Chemical Engineering','Senior Chemical Engineer','Graduate School'],
 ['Engineering','Biomedical Engineering','Junior Biomedical Engineer','University'],
 ['Engineering','Biomedical Engineering','Biomedical Engineer','University'],
 ['Engineering','Biomedical Engineering','Senior Biomedical Engineer','Graduate School'],
 ['Engineering','Environmental Engineering','Junior Environmental Engineer','University'],
 ['Engineering','Environmental Engineering','Environmental Engineer','University'],
 ['Engineering','Environmental Engineering','Senior Environmental Engineer','Graduate School'],
];
const healthcareAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Healthcare','Optometry','Junior Optometrist','Medical School'],
 ['Healthcare','Optometry','Optometrist','Medical School'],
 ['Healthcare','Optometry','Senior Optometrist','Medical School'],
];
const lawAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Law','Court Administration','Junior Court Clerk','High School/GED'],
 ['Law','Court Administration','Court Clerk','Community College'],
 ['Law','Court Administration','Senior Court Clerk','Community College'],
];
const manufacturingAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Manufacturing','Textile Manufacturing','Textile Worker','None'],
 ['Manufacturing','Food Manufacturing','Food Processing Worker','None'],
 ['Manufacturing','Electronics Manufacturing','Electronics Assembler','High School/GED'],
 ['Manufacturing','Packaging','Packaging Worker','None'],
];
const governmentAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Government','City Planning','Junior City Planner','University'],
 ['Government','City Planning','City Planner','University'],
 ['Government','City Planning','Senior City Planner','University'],
];
const religionAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Religion and Spiritual Services','Priesthood','Deacon','University'],
 ['Religion and Spiritual Services','Priesthood','Priest','Graduate School'],
 ['Religion and Spiritual Services','Priesthood','Bishop','Graduate School'],
 ['Religion and Spiritual Services','Sisterhood','Nun','High School/GED'],
];
const scienceAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Science','Astronomy','Junior Astronomer','University'],
 ['Science','Astronomy','Astronomer','Graduate School'],
 ['Science','Astronomy','Senior Astronomer','Graduate School'],
 ['Science','Meteorology','Junior Meteorologist','University'],
 ['Science','Meteorology','Meteorologist','Graduate School'],
 ['Science','Meteorology','Senior Meteorologist','Graduate School'],
 ['Science','Marine Biology','Junior Marine Biologist','University'],
 ['Science','Marine Biology','Marine Biologist','Graduate School'],
 ['Science','Marine Biology','Senior Marine Biologist','Graduate School'],
 ['Science','Forensic Science','Junior Forensic Scientist','University'],
 ['Science','Forensic Science','Forensic Scientist','Graduate School'],
 ['Science','Forensic Science','Senior Forensic Scientist','Graduate School'],
];
const technologyAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Technology','Network Administration','Junior Network Administrator','Community College'],
 ['Technology','Network Administration','Network Administrator','University'],
 ['Technology','Network Administration','Senior Network Administrator','University'],
 ['Technology','Database Administration','Junior Database Administrator','Community College'],
 ['Technology','Database Administration','Database Administrator','University'],
 ['Technology','Database Administration','Senior Database Administrator','University'],
 ['Technology','Cloud Engineering','Junior Cloud Engineer','University'],
 ['Technology','Cloud Engineering','Cloud Engineer','University'],
 ['Technology','Cloud Engineering','Senior Cloud Engineer','University'],
 ['Technology','Web Development','Junior Web Developer','Community College'],
 ['Technology','Web Development','Web Developer','University'],
 ['Technology','Web Development','Senior Web Developer','University'],
];
const transportationAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Transportation and Logistics','Postal Service','Junior Mail Carrier','High School/GED'],
 ['Transportation and Logistics','Postal Service','Mail Carrier','High School/GED'],
 ['Transportation and Logistics','Postal Service','Senior Mail Carrier','High School/GED'],
];
const salesServiceAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Sales and Service','Retail','Junior Sales Associate','None'],
 ['Sales and Service','Retail','Sales Associate','None'],
 ['Sales and Service','Retail','Senior Sales Associate','None'],
 ['Sales and Service','Fast Food','Junior Crew Member','None'],
 ['Sales and Service','Fast Food','Crew Member','None'],
 ['Sales and Service','Fast Food','Senior Crew Member','None'],
 ['Sales and Service','Grocery','Junior Grocery Clerk','None'],
 ['Sales and Service','Grocery','Grocery Clerk','None'],
 ['Sales and Service','Grocery','Senior Grocery Clerk','None'],
 ['Sales and Service','Baking','Apprentice Baker','None'],
 ['Sales and Service','Baking','Baker','High School/GED'],
 ['Sales and Service','Baking','Master Baker','High School/GED'],
 ['Sales and Service','Butchery','Apprentice Butcher','None'],
 ['Sales and Service','Butchery','Butcher','High School/GED'],
 ['Sales and Service','Butchery','Master Butcher','High School/GED'],
 ['Sales and Service','Casino','Dealer','High School/GED'],
 ['Sales and Service','Casino','Floorperson','High School/GED'],
 ['Sales and Service','Casino','Pit Boss','High School/GED'],
 ['Sales and Service','Massage Therapy','Apprentice Massage Therapist','None'],
 ['Sales and Service','Massage Therapy','Massage Therapist','None'],
 ['Sales and Service','Massage Therapy','Master Massage Therapist','None'],
];
const publicSafetyAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Public Safety','City Police','Cadet','High School/GED'],
 ['Public Safety','City Police','Police Officer','High School/GED'],
 ['Public Safety','City Police','Corporal','High School/GED'],
 ['Public Safety','City Police','Sergeant','High School/GED'],
 ['Public Safety','City Police','Lieutenant','High School/GED'],
 ['Public Safety','City Police','Captain','High School/GED'],
 ['Public Safety','State Police','Cadet','High School/GED'],
 ['Public Safety','State Police','Trooper','High School/GED'],
 ['Public Safety','State Police','Corporal','High School/GED'],
 ['Public Safety','State Police','Sergeant','High School/GED'],
 ['Public Safety','State Police','Lieutenant','High School/GED'],
 ['Public Safety','State Police','Captain','High School/GED'],
 ['Public Safety','Fire Department','Probationary Firefighter','High School/GED'],
 ['Public Safety','Fire Department','Firefighter','High School/GED'],
 ['Public Safety','Fire Department','Driver Engineer','High School/GED'],
 ['Public Safety','Fire Department','Lieutenant','High School/GED'],
 ['Public Safety','Fire Department','Captain','High School/GED'],
 ['Public Safety','EMS','Emergency Medical Responder','High School/GED'],
 ['Public Safety','EMS','Emergency Medical Technician','Community College'],
 ['Public Safety','EMS','Advanced Emergency Medical Technician','Community College'],
 ['Public Safety','EMS','Paramedic','Community College'],
 ['Public Safety','Corrections','Junior Corrections Officer','High School/GED'],
 ['Public Safety','Corrections','Corrections Officer','High School/GED'],
 ['Public Safety','Corrections','Senior Corrections Officer','High School/GED'],
];
const militaryAdditions:readonly (readonly [string,string,string,EducationRequirement])[]=[
 ['Military and Defence','Army','Private','High School/GED'],
 ['Military and Defence','Army','Private First Class','High School/GED'],
 ['Military and Defence','Army','Corporal','High School/GED'],
 ['Military and Defence','Army','Sergeant','High School/GED'],
 ['Military and Defence','Army','Staff Sergeant','High School/GED'],
 ['Military and Defence','Army','Sergeant First Class','High School/GED'],
 ['Military and Defence','Army','Master Sergeant','High School/GED'],
 ['Military and Defence','Army','Sergeant Major','High School/GED'],
 ['Military and Defence','Army','Lieutenant','University'],
 ['Military and Defence','Army','Captain','University'],
 ['Military and Defence','Army','Major','University'],
 ['Military and Defence','Army','Colonel','University'],
 ['Military and Defence','Army','General','University'],
 ['Military and Defence','Marine Corps','Private','High School/GED'],
 ['Military and Defence','Marine Corps','Private First Class','High School/GED'],
 ['Military and Defence','Marine Corps','Corporal','High School/GED'],
 ['Military and Defence','Marine Corps','Sergeant','High School/GED'],
 ['Military and Defence','Marine Corps','Staff Sergeant','High School/GED'],
 ['Military and Defence','Marine Corps','Gunnery Sergeant','High School/GED'],
 ['Military and Defence','Marine Corps','Master Sergeant','High School/GED'],
 ['Military and Defence','Marine Corps','Sergeant Major','High School/GED'],
 ['Military and Defence','Marine Corps','Lieutenant','University'],
 ['Military and Defence','Marine Corps','Captain','University'],
 ['Military and Defence','Marine Corps','Major','University'],
 ['Military and Defence','Marine Corps','Colonel','University'],
 ['Military and Defence','Marine Corps','General','University'],
 ['Military and Defence','Navy','Seaman Recruit','High School/GED'],
 ['Military and Defence','Navy','Seaman Apprentice','High School/GED'],
 ['Military and Defence','Navy','Seaman','High School/GED'],
 ['Military and Defence','Navy','Petty Officer','High School/GED'],
 ['Military and Defence','Navy','Chief Petty Officer','High School/GED'],
 ['Military and Defence','Navy','Senior Chief Petty Officer','High School/GED'],
 ['Military and Defence','Navy','Master Chief Petty Officer','High School/GED'],
 ['Military and Defence','Navy','Ensign','University'],
 ['Military and Defence','Navy','Lieutenant','University'],
 ['Military and Defence','Navy','Commander','University'],
 ['Military and Defence','Navy','Captain','University'],
 ['Military and Defence','Navy','Admiral','University'],
 ['Military and Defence','Air Force','Airman Basic','High School/GED'],
 ['Military and Defence','Air Force','Airman','High School/GED'],
 ['Military and Defence','Air Force','Airman First Class','High School/GED'],
 ['Military and Defence','Air Force','Senior Airman','High School/GED'],
 ['Military and Defence','Air Force','Staff Sergeant','High School/GED'],
 ['Military and Defence','Air Force','Technical Sergeant','High School/GED'],
 ['Military and Defence','Air Force','Master Sergeant','High School/GED'],
 ['Military and Defence','Air Force','Chief Master Sergeant','High School/GED'],
 ['Military and Defence','Air Force','Lieutenant','University'],
 ['Military and Defence','Air Force','Captain','University'],
 ['Military and Defence','Air Force','Major','University'],
 ['Military and Defence','Air Force','Colonel','University'],
 ['Military and Defence','Air Force','General','University'],
 ['Military and Defence','Coast Guard','Seaman Recruit','High School/GED'],
 ['Military and Defence','Coast Guard','Seaman Apprentice','High School/GED'],
 ['Military and Defence','Coast Guard','Seaman','High School/GED'],
 ['Military and Defence','Coast Guard','Petty Officer','High School/GED'],
 ['Military and Defence','Coast Guard','Chief Petty Officer','High School/GED'],
 ['Military and Defence','Coast Guard','Senior Chief Petty Officer','High School/GED'],
 ['Military and Defence','Coast Guard','Master Chief Petty Officer','High School/GED'],
 ['Military and Defence','Coast Guard','Ensign','University'],
 ['Military and Defence','Coast Guard','Lieutenant','University'],
 ['Military and Defence','Coast Guard','Commander','University'],
 ['Military and Defence','Coast Guard','Captain','University'],
 ['Military and Defence','Coast Guard','Admiral','University'],
];
for(const [category,career,title,education] of [...workbookRows.filter(([category,career,title])=>category!=='Military and Defence'&&!['Police','Fire Department','EMS','Corrections','Priesthood','Sisterhood','Retail','Fast Food','Grocery','Baking','Casino','Massage Therapy','Postal Service','Corporate Law'].includes(career)&&!(career==='Shipping'&&['Boatswain','Captain'].includes(title))&&!(career==='Farming'&&title==='Farmhand')&&!(career==='Oil and Gas'&&title!=='Roughneck')&&!(career==='Nursing'&&title==='Nursing Assistant')),...agricultureAdditions,...businessFinanceAdditions,...creativeArtsAdditions,...energyUtilityAdditions,...engineeringAdditions,...healthcareAdditions,...lawAdditions,...manufacturingAdditions,...governmentAdditions,...religionAdditions,...scienceAdditions,...technologyAdditions,...transportationAdditions,...salesServiceAdditions,...publicSafetyAdditions,...militaryAdditions]){
 const positionCategory=category==='Public Safety and Government'?'Government':category;
 const splitCareer=career==='Retail Banking'?(title.includes('Teller')?'Bank Teller':'Banker'):career==='Art Gallery'&&title.startsWith('Museum')?'Museum':career==='Journalism'&&title.includes('Reporter')?'Reporting':career;
 const id=slug(positionCategory+'-'+splitCareer);
 const name=({'Camera':'Cinematography','Copywrite':'Copywriting','Vetinary':'Veterinary','Public Defence':'Public Defense','Electricial':'Electrical','Securities Brokerage':'Stock Brokerage'} as Readonly<Record<string,string>>)[splitCareer]??splitCareer;
 const positionTitle=career==='Fishing'&&title==='Deckhand'?'Fisher':({'Junior Cameraperson':'Junior Camera Operator','Cameraperson':'Camera Operator','Senior Cameraperson':'Senior Camera Operator','Nurse Practioner':'Charge Nurse','Senior Supply Train Analyst':'Senior Supply Chain Analyst','Master barber':'Master Barber','Resident Surgeon':'Junior Surgeon','Attending Surgeon':'Surgeon','Chief Surgeon':'Senior Surgeon'} as Readonly<Record<string,string>>)[title]??title;
 const positionEducation=career==='Retail Banking'&&title==='Junior Bank Teller'?'High School/GED':career==='Accounting'&&title!=='Junior Accountant'?'University':career==='Nursing'&&title==='Nurse Practioner'?'University':education;
 const current=careerRows.get(id)??{category:positionCategory,name,rows:[]};
 current.rows.push({title:positionTitle,education:positionEducation});
 careerRows.set(id,current);
}

export const positions:readonly CareerPosition[]=[...careerRows.entries()].flatMap(([careerId,definition])=>
 definition.rows.map((row,rank)=>({
  id:careerId+'-'+(rank+1),
  careerId,
  category:definition.category,
  career:definition.name,
  title:row.title,
  rank:rank+1,
  education:row.education,
  experience:experienceFor(definition.name,row.title,rank),
  salaryRange:salaryFor(definition.category,definition.name,row.title,row.education,rank),
  weeklyHours:40 as const,
 }))
);

const byId=new Map(positions.map(position=>[position.id,position]));
const byCareer=new Map<string,CareerPosition[]>();
for(const position of positions){
 const group=byCareer.get(position.career);
 if(group)group.push(position);
 else byCareer.set(position.career,[position]);
}
export function positionsForCareer(name:string):readonly CareerPosition[]{return byCareer.get(name)??[];}

export const careers:readonly CareerDefinition[]=[...careerRows.entries()].map(([id,definition])=>({
 id,
 category:definition.category,
 name:definition.name,
 positionIds:positionsForCareer(definition.name).map(position=>position.id),
}));

export function positionById(positionId:string):CareerPosition|undefined{return byId.get(positionId);}
export function salaryRangeForPosition(positionId:string):readonly [number,number]{
 const position=positionById(positionId);
 if(!position)throw new Error('Unknown career position.');
 return position.salaryRange;
}

