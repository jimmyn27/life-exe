import {interactionEmojis,interactionLabels} from './interactionText.ts';
import {actionUnavailable,type Person,type RelationshipAction} from './relationships.ts';
import {personAddress} from './personAddress.ts';
import type {ApproachAction,SocialApproach} from './socialInteractions.ts';
import type {LifeEvent} from './data';
import type {Life} from './saves';
export function interactionConfirmation(life:Life,person:Person,action:RelationshipAction):LifeEvent|null{
 if(actionUnavailable(life,person,action) || !['Insult','Befriend','Break up','Suck up'].includes(action))return null;
 const target=personAddress(person),pronoun=person.gender==='Female'?'her':'him',label=person.parent||person.family||['Teacher','Principal','Professor','Dean','Classmate','Coworker','Manager'].includes(person.relation)?`${person.relation.toLowerCase()} (${person.name.split(' ')[0]})`:person.name;
 const text=action==='Insult'||action==='Flirt'?`Are you sure you want to ${action.toLowerCase()} ${action==='Flirt'?'with ':''}your ${label}?`:action==='Break up'?`Are you sure you want to break up with your ${label}?`:action==='Suck up'?`Are you sure you want to suck up to ${target}? Your classmates or coworkers may resent it.`:action==='Befriend'?'Befriend '+target+'?':action==='Ask out'?`Ask ${target} out?`:`Try to hook up with ${pronoun}?`;
 const title=interactionLabels[action];
 return {category:'Relationship',title,text,icon:interactionEmojis[action],...(['Befriend','Ask out','Hook up'].includes(action)?{profileId:person.id}:{}),choices:[{label:interactionLabels[action],hint:'See how they respond.',outcome:'',relationship:{id:person.id,action}},{label:'Nevermind',hint:'Return to their profile.',outcome:''}]};
}

export function approachConfirmation(person:Person,action:ApproachAction):LifeEvent{
 const options:Record<ApproachAction,Array<{label:string;approach:SocialApproach}>>={
  'Ask for money':[{label:'Ask politely',approach:'Charisma'},{label:'Explain why you need it',approach:'Intelligence'},{label:'Make a creative pitch',approach:'Creativity'}],
  Compliment:[{label:'Flatter them confidently',approach:'Charisma'},{label:'Make an insightful observation',approach:'Intelligence'},{label:'Give an original compliment',approach:'Creativity'}],
  Conversation:[{label:'Lead an engaging conversation',approach:'Charisma'},{label:'Have an intellectual discussion',approach:'Intelligence'},{label:'Exchange creative ideas',approach:'Creativity'}],
  Flirt:[{label:'Make a bold move',approach:'Charisma'},{label:'Use your wit',approach:'Intelligence'},{label:'Be imaginative',approach:'Creativity'}],
  'Ask out':[{label:'Ask confidently',approach:'Charisma'},{label:'Make a clever invitation',approach:'Intelligence'},{label:'Plan something creative',approach:'Creativity'}],
  'Hook up':[{label:'Make a bold suggestion',approach:'Charisma'},{label:'Make a clever proposition',approach:'Intelligence'},{label:'Use your imagination',approach:'Creativity'}],
 };
 const prompts:Record<ApproachAction,string>={'Ask for money':`How would you like to ask ${person.name} for money?`,Compliment:`How would you like to compliment ${person.name}?`,Conversation:`How would you like to talk with ${person.name}?`,Flirt:`How would you like to flirt with ${person.name}?`,'Ask out':`How would you like to ask ${person.name} out?`,'Hook up':`How would you like to approach ${person.name}?`};
 return {category:action,icon:interactionEmojis[action],title:action,text:prompts[action],...(['Ask for money','Befriend','Ask out','Hook up'].includes(action)?{profileId:person.id}:{}),choices:[...options[action].map(option=>({label:option.label,hint:'',outcome:'',relationship:{id:person.id,action,approach:option.approach}})),{label:'Nevermind',hint:'Return to their profile.',outcome:''}]};
}
