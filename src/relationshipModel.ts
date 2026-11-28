import {seededRandom} from './family.ts';
const clamp=(value:number,min=0,max=100)=>Math.max(min,Math.min(max,value));
export const initialRelationship=(lifeId:string,personId:string,charisma:number,appearance=50)=>{
 const socialImpression=clamp(charisma)*.6+clamp(appearance)*.4;
 const exponent=2.25-clamp(socialImpression)*.02;
 return 25+Math.round(50*Math.pow(seededRandom(`${lifeId}:${personId}:initial-relationship`)(),exponent));
};
export const initialStaffRelationship=(lifeId:string,personId:string,intelligence:number,charisma:number,discipline=50)=>{
 const impression=clamp(intelligence)*.5+clamp(discipline)*.3+clamp(charisma)*.2;
 const noise=(seededRandom(`${lifeId}:${personId}:staff-relationship`)()-.5)*20;
 return clamp(Math.round(35+impression*.4+noise),25,85);
};
