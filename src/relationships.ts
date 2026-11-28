import {attendingSchool,educationLabel} from './profileDetails.ts';
import {npcBaseStats,npcBaseHiddenStats,classmatePopularity} from './npcSchool.ts';
import {playerHiddenStats} from './characterStats.ts';
import {attractedTo,npcSexuality} from './preferences.ts';
import { personAddress } from './personAddress.ts';
import { reaction } from './interactionResults.ts';
import { gifts, giftEffect } from './gifts.ts';
import { familyMoney, seededRandom } from './family.ts';
import {singleRelationshipRoll,socialApproachRoll,socialNarrative,socialOutcomeDelta,type ApproachAction,type SocialApproach,type SocialOutcome} from './socialInteractions.ts';
import type { Life } from './saves';
import type { Stats,NpcHiddenStats } from './data';
import { getOccupation, occupationJobs, withOccupationJobs, schoolPopularity, occupationContacts, schoolName, type Contact } from './occupation.ts';

export const relationshipActions = ['Break up', 'Befriend', 'Ask for money', 'Ask out', 'Compliment', 'Conversation', 'Flirt', 'Gift', 'Hook up', 'Insult', 'Make love', 'Spend time', 'Unfriend', 'Act up', 'Disrespect', 'Suck up'] as const;
export type RelationshipAction = typeof relationshipActions[number];
export type BefriendOutcome = 'critical-success' | 'critical-failure';
export type BefriendRoll = ReturnType<typeof singleRelationshipRoll> & {accepted:boolean;outcome:'critical-success'|'critical-failure'};
export type RelationshipRecord = { strength: number; status: 'acquaintance' | 'friend' | 'dating' | 'unfriended'; stats: Stats; hiddenStats?:NpcHiddenStats; friendship?: boolean; profile?: {name:string;gender:string;ageOffset:number;education:string;occupation:string}; usedAge?: number; usedActions?: RelationshipAction[]; moneyAcceptedAge?:number; blockedAge?:number;blockedActions?:RelationshipAction[];successfulAge?:number; successfulActions?:RelationshipAction[] };
export type Person = Contact & { grades?:number;popularity?:number;extracurriculars?:string[];sexuality:import('./saves').Sexuality; id: string; gender: string; age: number; education: string; occupation: string; stats: Stats; hiddenStats:NpcHiddenStats; parent: boolean; friendship: boolean; family: boolean; status: RelationshipRecord['status'] };
export function befriendRoll(relationshipScore:number,crazinessScore:number,random:()=>number=Math.random):BefriendRoll{
 const roll=singleRelationshipRoll(relationshipScore,crazinessScore,0,random);
 return {...roll,accepted:roll.success,outcome:roll.success?'critical-success':'critical-failure'};
}
export function socialAppearanceModifier(life:Life,person:Person,action:RelationshipAction,compatible:boolean):number{
 const sameAgeGroup=(life.age<18)===(person.age<18);
 if(action==='Befriend'||person.family||!sameAgeGroup)return 0;
 const romantic=['Flirt','Ask out','Hook up','Make love'].includes(action);
 return romantic||compatible?Math.round((life.stats.Appearance-50)*.2):0;
}
export function socialInteractionResolution(life:Life,person:Person,action:RelationshipAction,approach:SocialApproach='Charisma'){
 if(!['Befriend','Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up','Make love'].includes(action))return null;
 const playerStat=approach==='Intelligence'?life.stats.Intelligence:approach==='Creativity'?playerHiddenStats(life).Creativity:playerHiddenStats(life).Charisma;
 const npcStat=approach==='Intelligence'?person.stats.Intelligence:approach==='Creativity'?person.hiddenStats.Creativity:person.hiddenStats.Charisma;
 const compatible=action==='Make love'||attractedTo(person.sexuality,person.gender,life.family?.gender??'Male');
 const romantic=['Flirt','Ask out','Hook up'].includes(action);
 const appearanceModifier=socialAppearanceModifier(life,person,action,compatible);
 const random=seededRandom(`${life.id}:${person.id}:${life.age}:${life.log.length}:${action}:${approach}`);
 if(action==='Befriend'){
  const roll=befriendRoll(person.strength,person.hiddenStats.Craziness,random);
  return {...roll,compatible:true,approach:'Charisma' as SocialApproach,affinity:0};
 }
 if(action==='Ask for money'){
  const roll=socialApproachRoll(person.strength,playerStat,50,person.hiddenStats.Craziness,random);
  return {...roll,accepted:roll.relationshipRoll<=roll.effectiveRelationship,compatible:true,approach};
 }
 if(action==='Make love'){
  const roll=singleRelationshipRoll(person.strength,person.hiddenStats.Craziness,appearanceModifier,random);
  return {...roll,outcome:(roll.success?'critical-success':'critical-failure') as SocialOutcome,accepted:roll.success,compatible:true,approach};
 }
 const roll=socialApproachRoll(person.strength,playerStat,npcStat,person.hiddenStats.Craziness,random,appearanceModifier,romantic&&!compatible?.5:1);
 return {...roll,accepted:roll.relationshipRoll<=roll.effectiveRelationship,compatible,approach};
}
export function relationshipRoleLabel(person:Person,contextual=false){
 return person.status==='dating'?(person.gender==='Female'?'Girlfriend':'Boyfriend'):contextual&&person.friendship?'Friend':person.relation;
}
export function characters(life: Life): { personal: Person[]; work: Person[]; school: Person[] } {
  const occupation = getOccupation(life);
  const contextual = occupationContacts(life);
  const surname = life.lastName ?? (life.name.trim().split(/\s+/).slice(1).join(' ') || 'Morgan');
  const personal: Contact[] = [...(life.family?.parents.map(parent => ({name:parent.name,relation:parent.relation,strength:100,group:'Family'})) ?? [{name:`Elena ${surname}`,relation:'Mother',strength:100,group:'Family'},{name:`Daniel ${surname}`,relation:'Father',strength:100,group:'Family'}]),...(life.family?.siblings??[]).map(sibling=>({name:sibling.name,relation:sibling.gender==='Male'?'Brother':'Sister',strength:100,group:'Family'})),...(life.age >= 10 && (!life.family || life.relationships?.['maya-chen']) ? [{name:'Maya Chen',relation:'Best friend',strength:93,group:'Friends'}] : [])];
  for(const [id,record] of Object.entries(life.relationships??{})) {
    if(!record.profile || !(record.friendship??record.status==='friend') && record.status!=='dating' || personal.some(contact=>(contact.id??contact.name.toLowerCase().replaceAll(' ','-'))===id))continue;
    const current=[...contextual.school,...contextual.work].find(contact=>contact.id===id);
    personal.push({...record.profile,...current,id,name:record.profile.name,relation:'Friend',group:'Friends',strength:record.strength});
  }
  function profile(contact: Contact, setting: 'personal' | 'work' | 'school'): Person {
    const familyParent = life.family?.parents.find(parent => parent.relation === contact.relation);
    const sibling=life.family?.siblings?.find(s=>s.name===contact.name);
    const id = contact.id ?? sibling?.id ?? familyParent?.id ?? contact.name.toLowerCase().replaceAll(' ', '-');
    const parent = contact.relation === 'Mother' || contact.relation === 'Father';
    const staff = ['Teacher','Professor','Principal','Dean','Manager'].includes(contact.relation);
    const age = sibling ? life.age-sibling.birthAge : life.age + (contact.ageOffset ?? familyParent?.ageAtBirth ?? (contact.relation === 'Mother' ? 28 : contact.relation === 'Father' ? 31 : staff ? 25 : setting === 'work' ? 3 : 0));
    const stats:Stats=npcBaseStats(id);
    const record = life.relationships?.[id];
    const hiddenStats:NpcHiddenStats=record?.hiddenStats??sibling?.hiddenStats??familyParent?.hiddenStats??npcBaseHiddenStats(id);
    const education = parent ? contact.relation === 'Mother' ? 'University' : 'Secondary school' : staff ? 'University' : age >= 18 ? 'Secondary school' : age>=14?'Middle school':age >= 10 ? 'Primary school' : 'No completed schooling yet';
    const job = parent ? contact.relation === 'Mother' ? 'Nurse' : 'Electrician' : setting === 'work' ? `${contact.relation === 'Coworker' ? contact.position??'Coworker' : contact.relation} · ${occupation.job?.employer}` : setting === 'school' ? `${contact.relation === 'Classmate' ? 'Student' : contact.relation} · ${occupation.school ? schoolName(life,occupation.school) : ''}` : life.age < 18 ? 'Student' : 'Barista';
    const gender=contact.gender ?? sibling?.gender ?? familyParent?.gender ?? (contact.relation === 'Father' || ['Noah Reed','Oliver Patel'].includes(contact.name) ? 'Male' : 'Female');
    const student=contextual.school.find(p=>p.id===id && p.relation==='Classmate') as import('./schoolCommunity').SchoolPerson|undefined;
    return {...contact,id,...(student?{grades:student.grades??(record?.stats??stats).Intelligence,popularity:classmatePopularity(student,(record?.stats??stats).Appearance,hiddenStats.Charisma)}:{}),extracurriculars:student?[...(student.clubs??[]).slice(0,1),...(student.sports??[]).slice(0,1)]:undefined,sexuality:npcSexuality(life.id,id),parent,friendship:record?.friendship ?? (record?.status==='friend' || contact.group==='Friends'),family:parent || Boolean(sibling),age,education:age<18 && !staff && !parent?attendingSchool(age):educationLabel(familyParent?.education??(record?.profile && record.profile.ageOffset>10?record.profile.education:education),id,familyParent?.occupation??job),occupation:sibling ? age>=18?'Not employed':age>=6?'Student':'Not in school' : familyParent?.occupation ?? (setting==='personal' && record?.profile ? record.profile.ageOffset>0?record.profile.occupation:age<18?'Student':'Not employed' : contact.subject ? `${contact.subject} ${contact.relation.toLowerCase()} · ${occupation.school?schoolName(life,occupation.school):''}` : job),gender,stats:record?.stats ?? sibling?.stats ?? familyParent?.stats ?? stats,hiddenStats,strictness:contact.strictness,professionalism:contact.professionalism,coolness:contact.coolness,strength:record?.strength ?? contact.strength,status:record?.status ?? (contact.group==='Family' || contact.group==='Friends'?'friend':'acquaintance')};
  }
  return {personal:personal.map(contact => profile(contact,'personal')).filter(person => person.parent || person.status !== 'unfriended'),work:contextual.work.map(contact => profile(contact,'work')),school:contextual.school.map(contact => profile(contact,'school'))};
}
export function availableActions(person: Person, life?: Life): RelationshipAction[] {
 if(person.parent || person.family) {
  if(life && (life.age<2 || person.age<2)) return [];
  if(life && (life.age<6 || person.age<6)) return ['Conversation','Spend time'];
  return [...(person.parent?['Ask for money' as const]:[]),'Compliment','Conversation',...(person.parent?['Gift' as const]:[]),'Insult','Spend time'];
 }
 if(['Teacher','Principal','Professor','Dean'].includes(person.relation) || /\b(teacher|principal|professor|dean)\b/i.test(person.occupation)) return person.friendship ? ['Act up','Compliment','Conversation','Gift','Insult','Spend time','Unfriend'] : ['Act up','Befriend','Compliment','Conversation','Gift','Disrespect','Insult','Suck up'];
 return relationshipActions.filter(action=>!['Act up','Disrespect','Suck up'].includes(action) && action!=='Ask for money' && (action!=='Break up'||person.status==='dating') && (action!=='Flirt'||person.status!=='dating') && (action!=='Hook up'||person.status!=='dating') && (action!=='Spend time'||person.friendship||person.status==='dating') && (action!=='Make love' || person.status==='dating')  && (action!=='Befriend' || !person.friendship && person.status!=='dating') && (action!=='Unfriend' || person.friendship && person.status!=='dating'));
}
export function actionUnavailable(life: Life, person: Person, action: RelationshipAction): string | null {
  if (!availableActions(person,life).includes(action)) return 'This action is not available with this person.';
  const record=life.relationships?.[person.id];
  if(record?.blockedAge===life.age&&record.blockedActions?.includes(action)){const objectPronoun=person.gender==='Female'?'her':'him';return action==='Ask for money'?`${person.name.split(' ')[0]} told you to stop asking for money this year.`:action==='Ask out'?`${person.name.split(' ')[0]} does not want you to ask ${objectPronoun} out again this year.`:`${person.name.split(' ')[0]} does not want you to try hooking up with ${objectPronoun} again this year.`;}
  if(action==='Ask for money'&&record?.moneyAcceptedAge===life.age)return `${person.name.split(' ')[0]} has already given you money this year.`;
  if(action==='Ask out'&&(life.age<12||person.age<12||(life.age<18)!==(person.age<18)))return 'Dating is available from age 12, between peers or between adults.';
  if(action==='Flirt'&&(life.age<12||person.age<12||(life.age<18)!==(person.age<18)))return 'Flirting is available from age 12, between peers or between adults.';
  if (['Hook up','Make love'].includes(action) && (life.age < 18 || person.age < 18)) return 'Available when both characters are adults (18+).';
  if (action === 'Ask out' && person.status === 'dating') return 'You are already dating.';
  if (action === 'Ask out' && Object.entries(life.relationships ?? {}).some(([id, record]) => id !== person.id && record.status === 'dating')) return 'You are already in a relationship.';
  if (action === 'Unfriend' && person.status === 'unfriended') return 'You are not currently friends.';
  return null;
}
export function interact(life: Life, id: string, action: RelationshipAction, giftId?: string,invited=false,approach:SocialApproach='Charisma'): Life {
  const groups = characters(life);
  const person = [...groups.personal,...groups.work,...groups.school].find(item => item.id === id);
  if (!person || !relationshipActions.includes(action) || actionUnavailable(life,person,action)) return life;
  const gift=giftId ? gifts.find(item=>item.id===giftId) : undefined;
  const alreadyGifted=life.relationships?.[id]?.usedAge===life.age&&life.relationships[id].usedActions?.includes('Gift');
  if(action==='Gift' && !alreadyGifted && (giftId && !gift || life.balance<(gift?.price??25)))return life;
  life=initializeWorkRelationships(life);
  const giftDelta=gift ? giftEffect(life,person,gift) : 6;
  const previous=life.relationships?.[id];
  const used=previous?.usedAge===life.age ? previous.usedActions??[] : [];
  const first=!used.includes(action);
  const response=reaction(life,person,action,giftId);
  const approachAction=['Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up'].includes(action)?action as ApproachAction:null;
  const socialResolution=socialInteractionResolution(life,person,action,approach);
  const friendship=action==='Befriend'?socialResolution:undefined;
  const socialOutcome:SocialOutcome|undefined=socialResolution?.outcome;
  const socialDelta=socialOutcome&&(['Befriend','Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up','Make love'] as string[]).includes(action)?socialOutcomeDelta(action as 'Befriend'|'Make love'|ApproachAction,socialOutcome):0;
  const accepted=invited&&['Ask out','Hook up'].includes(action)?true:['Befriend','Ask for money','Ask out','Hook up','Make love'].includes(action)?Boolean(socialResolution?.accepted):person.strength>=65;
  const wealth=familyMoney(life.family),moneyRandom=seededRandom(`${life.id}:${id}:money:${life.age}:${life.log.length}`);
  const given=action==='Ask for money'&&accepted;
  const amount=given?Math.max(1,Math.round((2+wealth*1.8)*(.5+moneyRandom()*.5))):0;
  const friendshipDelta=action==='Befriend'?socialDelta:0;
  const friendshipHappiness=friendshipDelta;
  const recipientFriendshipHappiness=friendshipDelta;
  const deltas: Record<RelationshipAction,number> = {'Break up':-50,'Hook up':socialDelta,'Act up':-25,Disrespect:-50,'Suck up':response.delta,Befriend:friendshipDelta,Flirt:socialDelta,'Ask for money':socialDelta,'Ask out':socialDelta,Compliment:socialDelta,Conversation:socialDelta,Gift:response.delta,'Make love':socialDelta,Insult:-20,'Spend time':10,Unfriend:0};
  const capital=person.gender==='Female'?'She':'He';
  const spendActivities=['watched a movie together','played a board game','walked through the park','shared a meal','visited a museum','went shopping','played video games','listened to music','cooked something together','went for ice cream','worked on a puzzle','visited a local festival','had a picnic','went bowling','explored a new neighborhood','looked through old photos','made crafts together','watched a sports game','went to a café','spent a quiet afternoon talking'];
  const spendActivity=spendActivities[Math.floor(seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:spend-time`)()*spendActivities.length)];
  const text: Record<RelationshipAction,string> = {
    'Break up':`I broke up with ${person.name}.`,
    'Hook up':socialNarrative('Hook up',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:hook-up:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),
    'Act up':`I acted up around ${person.name}. It strained our relationship.`,
    Disrespect:`I disrespected ${person.name}. ${capital} was disappointed in me.`,
    'Suck up':`I tried to impress ${person.name}.`,
    Flirt:socialNarrative('Flirt',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:flirt:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),
    Befriend:socialNarrative('Befriend',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:befriend:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),
    'Ask for money':`${socialNarrative('Ask for money',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:ask-money:${approach}:narrative`),person.gender==='Female'?'Female':'Male')}${given?` I received $${amount}.`:''}`,
    'Ask out':socialNarrative('Ask out',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:ask-out:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),
    Compliment:socialNarrative('Compliment',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:compliment:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),Conversation:socialNarrative('Conversation',person.name,socialOutcome??'failure',approach,seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:conversation:${approach}:narrative`),person.gender==='Female'?'Female':'Male'),Gift:!first?`I had already given ${person.name} a gift this year.`:gift ? `I gave ${person.name} ${gift.name.toLowerCase()} ($${gift.price}). ${response.delta<0?`${capital} did not appreciate the gift.`:`${capital} appreciated the gift.`}` : `I gave ${person.name} a gift. ${capital} appreciated the thought.`,
    'Make love':accepted?`I shared an intimate moment with ${person.name}.`:`${person.name} was not in the mood for intimacy.`,
    Insult:`I insulted ${person.name}. It hurt our relationship.`,
    'Spend time':`I spent time with ${person.name}. We ${spendActivity}.`,Unfriend:`I ended my friendship with ${person.name}.`
  };
  const status = action==='Break up'?(person.friendship?'friend':'acquaintance'):action==='Befriend' && accepted ? person.status==='dating'?'dating':'friend' : action === 'Unfriend' ? 'unfriended' : action === 'Ask out' && accepted ? 'dating' : person.status;
  const always=['Befriend','Ask for money','Ask out','Insult','Act up','Disrespect'].includes(action) || ['Hook up','Make love'].includes(action) && !accepted;
  const successfulIntimacy=['Hook up','Make love'].includes(action)&&accepted;
  const successfulUsed=previous?.successfulAge===life.age?previous.successfulActions??[]:[];
  const firstSuccessful=successfulIntimacy&&!successfulUsed.includes(action);
  const applyEffect=always || firstSuccessful || first;
  const approachEffect=action==='Ask for money'?socialDelta:action==='Ask out'?socialDelta:action==='Hook up'?(accepted?(firstSuccessful?socialDelta:0):socialDelta):approachAction?(first?socialDelta:0):0;
  const makeLoveEffect=action==='Make love'?(accepted?(firstSuccessful?socialDelta:0):socialDelta):0;
  const playerHappiness=action==='Befriend'?friendshipHappiness:action==='Make love'?makeLoveEffect:action==='Ask for money'?socialDelta:approachAction?approachEffect:action==='Break up'?-10:action==='Spend time'?(first?5:0):0;
  const recipientHappiness=action==='Befriend'?recipientFriendshipHappiness:action==='Make love'?makeLoveEffect:action==='Ask for money'?0:approachAction?approachEffect:action==='Gift'?(first?response.delta:0):action==='Insult'?-10:action==='Spend time'?(first?5:0):action==='Break up'?-25:action==='Unfriend'?-15:action==='Act up'?-10:action==='Disrespect'?-20:action==='Suck up'?(first?Math.max(0,Math.round(response.value/10)):0):0;
  const approachSucceeded=socialOutcome==='critical-success'||socialOutcome==='success';
  const approachFailed=socialOutcome==='failure'||socialOutcome==='critical-failure';
  const highSocial=first&&(approachAction?approachSucceeded:['Gift','Suck up'].includes(action)&&response.value>75);
  const lowSocial=first&&(approachAction?approachFailed:['Gift','Suck up'].includes(action)&&response.value<=25);
  const successfulSocial=action==='Befriend'&&accepted||action==='Ask out'&&accepted||firstSuccessful;
  const rejectedSocial=action==='Befriend'&&!accepted||action==='Ask out'&&!accepted||action==='Hook up'&&!accepted||action==='Make love'&&!accepted;
  const antisocial=['Insult','Act up','Disrespect','Unfriend','Break up'].includes(action);
  const charismaDirection=highSocial||successfulSocial?1:lowSocial||rejectedSocial||antisocial?-1:0;
  const charismaRoll=seededRandom(`${life.id}:${id}:${life.age}:${action}:${life.log.length}:charisma`)();
  const charismaChange=charismaDirection!==0&&charismaRoll<.5?charismaDirection:0;
  const criticalBlock=!invited&&socialOutcome==='critical-failure'&&['Ask for money','Ask out','Hook up'].includes(action),blockedActions=previous?.blockedAge===life.age?previous.blockedActions??[]:[];
  const record: RelationshipRecord = {...(!person.family?{profile:{name:person.name,gender:person.gender,ageOffset:person.age-life.age,education:person.education,occupation:person.occupation}}:{}),friendship:action==='Befriend'&&accepted?true:action==='Unfriend'?false:person.friendship,usedAge:life.age,usedActions:[...new Set([...used,action])],...(given?{moneyAcceptedAge:life.age}:previous?.moneyAcceptedAge!==undefined?{moneyAcceptedAge:previous.moneyAcceptedAge}:{}),...(criticalBlock?{blockedAge:life.age,blockedActions:[...new Set([...blockedActions,action])]}:previous?.blockedAge!==undefined?{blockedAge:previous.blockedAge,blockedActions:previous.blockedActions}:{}),...(successfulIntimacy?{successfulAge:life.age,successfulActions:[...new Set([...successfulUsed,action])]}:previous?.successfulAge!==undefined?{successfulAge:previous.successfulAge,successfulActions:previous.successfulActions}:{}),strength:action === 'Unfriend' ? person.strength : Math.max(0,Math.min(100,person.strength+(applyEffect?deltas[action]:0))),status,hiddenStats:person.hiddenStats,stats:{...person.stats,Happiness:Math.max(0,Math.min(100,person.stats.Happiness+recipientHappiness))}};
  const occupation=getOccupation(life);
  const school=occupation.school;
  const staff=school?.roster?.some(p=>p.id===id && ['Teacher','Principal','Professor','Dean'].includes(p.relation));
  const staffGradeChange:Partial<Record<RelationshipAction,number>>={
   'Act up':-10,
   Befriend:accepted?5:0,
   Compliment:socialOutcome==='critical-success'?2:socialOutcome==='success'?1:socialOutcome==='failure'?-1:-2,
   Conversation:socialOutcome==='critical-success'?2:socialOutcome==='success'?1:socialOutcome==='failure'?-1:-2,
   Gift:-5+Math.round(response.value*10/100),
   Disrespect:-20,
   Insult:-15,
   'Suck up':Math.min(10,Math.max(0,response.delta)),
   'Spend time':2,
   Unfriend:0
  };
  const baseGradeGain=staff&&applyEffect?(staffGradeChange[action]??0):0;
  const gradeGain=baseGradeGain<0?Math.round(baseGradeGain*(.75+(person.strictness??50)/200)):baseGradeGain;
  const manager=groups.work.some(p=>p.id===id && p.relation==='Manager');
  const performanceGain=manager && applyEffect?(action==='Suck up'?Math.max(0,response.delta):deltas[action]):0;
  const updatedOccupation=withOccupationJobs({...occupation,...(school?{school:{...school,grades:Math.max(0,Math.min(100,school.grades+gradeGain))}}:{})},occupationJobs(occupation).map(job=>({...job,performance:Math.max(0,Math.min(100,job.performance+performanceGain))})));
  const next:Life={...life,...(school||occupationJobs(occupation).length?{occupation:updatedOccupation}:{}),balance:life.balance+amount-(action === 'Gift' && first ? gift?.price??25 : 0),stats:{...life.stats,Happiness:Math.max(0,Math.min(100,life.stats.Happiness+playerHappiness))},hiddenStats:{...playerHiddenStats(life),Charisma:Math.max(0,Math.min(100,playerHiddenStats(life).Charisma+charismaChange))},relationships:{...life.relationships,[id]:record},log:[...life.log,{age:life.age,tag:'SOCIAL',text:text[action].split(person.name).join(personAddress(person,'first'))}]};
  if(first && action==='Suck up'){
    const peers=manager?groups.work.filter(p=>p.relation==='Coworker'):groups.school.filter(p=>p.relation==='Classmate');
    for(const classmate of peers){const existing=next.relationships?.[classmate.id];next.relationships![classmate.id]={...existing,strength:Math.max(0,classmate.strength-5),status:classmate.status,friendship:classmate.friendship,stats:{...classmate.stats}};}
  }
  if(next.occupation?.school)next.occupation.school.popularity=schoolPopularity(next,next.occupation.school);
  return next;
}

export function initializeWorkRelationships(life:Life):Life {
 const occupation=getOccupation(life),withRoster={...life,occupation},relationships={...life.relationships};for(const person of characters(withRoster).work){if(!relationships[person.id])relationships[person.id]={strength:person.strength,status:person.status,stats:person.stats,hiddenStats:person.hiddenStats};}
 return Object.keys(relationships).length?{...withRoster,relationships}:withRoster;
}

export function declineInvitation(life:Life,id:string):Life{
 const person=[...characters(life).personal,...characters(life).work,...characters(life).school].find(p=>p.id===id);if(!person)return life;
 const old=life.relationships?.[id],record:RelationshipRecord={...(old??{status:person.status,stats:person.stats}),strength:Math.max(0,person.strength-10),status:person.status,friendship:person.friendship,hiddenStats:person.hiddenStats,stats:{...person.stats,Happiness:Math.max(0,person.stats.Happiness-25)}};
 return {...life,relationships:{...life.relationships,[id]:record},log:[...life.log,{age:life.age,tag:'SOCIAL',text:`I declined ${person.name}'s invitation to date.`}]};
}
