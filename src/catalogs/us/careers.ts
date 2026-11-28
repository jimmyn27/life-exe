import {unitedStates} from './federal.ts';
import {careers,positions,positionById,salaryRangeForPosition,type CareerDefinition,type CareerPosition} from './fullTimeCareers.ts';
import type {CredentialId,MajorId} from './education.ts';

export {careers,positions,positionById,salaryRangeForPosition};
export type Career=CareerDefinition;
export type Position=CareerPosition;

export const industries=[
 'retail','food-service','hospitality','administration','information-technology','software','finance','accounting',
 'healthcare','education','construction','automotive','manufacturing','logistics','media','design','public-service','legal','energy','entertainment',
] as const;
export type IndustryId=typeof industries[number];

export type CompletedEducation={credentialId:CredentialId;majorId?:MajorId};
const credentialRank:Readonly<Record<CredentialId,number>>={
 'high-school':1,ged:1,certificate:2,associate:2,bachelor:3,master:4,jd:5,md:5,
};
const requirementRank:Readonly<Record<CareerPosition['education'],number>>={
 None:0,'High School/GED':1,'Community College':2,University:3,'Graduate School':4,'Business School':4,'Law School':5,'Medical School':5,
};
export function meetsPositionEducation(positionId:string,awards:readonly CompletedEducation[]):boolean{
 const position=positionById(positionId);
 if(!position)throw new Error('Unknown career position.');
 return requirementRank[position.education]===0||awards.some(award=>(credentialRank[award.credentialId]??0)>=requirementRank[position.education]);
}
export function careerMajorFit(careerId:string,_completedMajorIds:readonly string[]){
 if(!careers.some(career=>career.id===careerId))throw new Error('Unknown career.');
 return {meetsRequirement:true,hasPreferredMajor:false};
}
export function matchesCareerMajor(careerId:string,completedMajorIds:readonly string[]):boolean{return careerMajorFit(careerId,completedMajorIds).meetsRequirement;}

export type PartTimeJob={id:string;title:string;industryId:IndustryId;employmentType:'part-time';payBasis:'hourly-wage';hourlyWageRange:readonly [number,number];weeklyHoursRange:readonly [number,number];wageBasis:'gameplay-seed';minimumAge:number};
const partTimeSeeds:[string,string,IndustryId,number,number,number][]=[
 ['babysitter','Babysitter','public-service',10,16,14],['pet-sitter','Pet sitter','public-service',10,16,14],
 ['grocery-bagger','Grocery bagger','retail',10,14,14],['ice-cream-counter','Ice cream counter worker','food-service',10,15,14],
 ['food-counter','Food counter worker','food-service',11,16,14],['library-aide','Library aide','public-service',12,18,14],
 ['retail-assistant','Retail assistant','retail',12,18,16],['cashier','Cashier','retail',11,16,16],
 ['barista','Barista','food-service',12,18,16],['office-aide','Office aide','administration',14,20,16],
 ['movie-theater','Movie theater attendant','entertainment',11,17,16],['hotel-reception','Hotel receptionist','hospitality',13,19,16],
 ['warehouse-assistant','Warehouse assistant','logistics',14,21,18],
];
export const partTimeJobs:readonly PartTimeJob[]=partTimeSeeds.map(([id,title,industryId,low,high,minimumAge])=>({
 id,title,industryId,minimumAge,employmentType:'part-time',payBasis:'hourly-wage',
 hourlyWageRange:[Math.max(unitedStates.employment.nationalHourlyMinimum,low),high],weeklyHoursRange:[10,20],wageBasis:'gameplay-seed',
}));
