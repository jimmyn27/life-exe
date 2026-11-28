import {schoolActivities} from './schoolActivityCatalog.ts';
import { resetFamily, birthIntroduction, type Family } from './family.ts';
import type { Entry, Stats, LifeEvent, PlayerHiddenStats } from './data';
import {initialPlayerHiddenStats} from './characterStats.ts';
import type { LifeMail, PendingLifeEvent } from './mail';
import type { RelationshipRecord } from './relationships';
import type { Occupation } from './occupation';
import type { SocialPage } from './social';
import { cityById, resolveCity, US_SNAPSHOT } from './catalogs/us/index.ts';
import {majors} from './catalogs/us/education.ts';
import type {StudentLoan} from './studentLoans.ts';

export type Sexuality = 'Straight' | 'Bisexual' | 'Gay';
export type SexualEncounter={age:number;partnerId:string;action?:'Hook up'|'Make love';scenario:number;pairing?:'male-female'|'female-male'|'male-male';protection:'condom'|'none'|'withdrawal';pregnancyRisk:boolean;pregnancyTarget?:'player'|'npc';stdRisk:boolean;birthControlClaimed?:boolean;birthControlEffective?:boolean;withdrawalSucceeded?:boolean};
export type Life = { sexualEncounters?:SexualEncounter[]; studentLoan?:StudentLoan; lastHighSchoolGrades?:number; activityActions?:{age:number;ids:Array<'book'|'walk'>}; sexuality?:Sexuality; id: string; name: string; firstName?: string; lastName?: string; city: string; locationId?: string; catalogSnapshotId?: string; age: number; birthYear: number; balance: number; stats: Stats; hiddenStats:PlayerHiddenStats; log: Entry[]; social?: SocialPage; inbox?: LifeMail[]; pendingEvent?: PendingLifeEvent; occupation?: Occupation; family?: Family; relationships?: Record<string, RelationshipRecord> };
export type SaveStore = { version: 2; activeId: string | null; lives: Life[] };
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
export const SAVE_KEY = 'life.exe.saves.v3';
export function clearPrototypeSaves(storage: Pick<Storage, 'removeItem'>): void {
  storage.removeItem('life.exe.saves.v1');
  storage.removeItem('life.exe.saves.v1.backup');
  storage.removeItem('life.exe.saves.v2');
  storage.removeItem('life.exe.saves.v2.backup');
}
export const emptyStore = (): SaveStore => ({ version: 2, activeId: null, lives: [] });
const statNames = ['Health', 'Happiness', 'Appearance', 'Intelligence'] as const;
const hiddenStatNames=['Athleticism','Charisma','Creativity','Discipline','Fertility','Karma'] as const;
const effectStatNames = [...statNames,'Athleticism','Charisma','Creativity','Discipline','Fertility'] as const;
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const validStat=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100;
const validStatsBlock=(item:unknown)=>object(item)&&statNames.every(name=>validStat(item[name]));
const validPlayerHiddenStats=(item:unknown)=>object(item)&&hiddenStatNames.every(name=>validStat(item[name]));
const validNpcHiddenStats=(item:unknown)=>object(item)&&['Athleticism','Charisma','Creativity','Discipline','Fertility','Craziness'].every(name=>validStat(item[name]));
const validUniversityDecision=(value:unknown)=>object(value)&&['open-application','submit-application','back-to-plans','cancel-application','look-for-job','time-off','pay-cash','scholarship','parents','student-loan'].includes(value.kind as string)&&(value.majorId===undefined||typeof value.majorId==='string'&&majors.some(major=>major.id===value.majorId))&&(value.programType===undefined||['university','community-college'].includes(value.programType as string));
const validStudentLoan=(loan:unknown,age:number)=>object(loan)&&typeof loan.schoolName==='string'&&typeof loan.majorId==='string'&&majors.some(major=>major.id===loan.majorId)&&typeof loan.principal==='number'&&Number.isFinite(loan.principal)&&loan.principal>0&&typeof loan.balance==='number'&&Number.isFinite(loan.balance)&&loan.balance>=0&&loan.balance<=loan.principal&&typeof loan.annualPayment==='number'&&Number.isFinite(loan.annualPayment)&&loan.annualPayment>0&&['Deferred','Repayment','Paid'].includes(loan.status as string)&&Number.isInteger(loan.openedAge)&&(loan.openedAge as number)>=0&&(loan.openedAge as number)<=age&&(loan.repaymentStartAge===undefined||Number.isInteger(loan.repaymentStartAge)&&(loan.repaymentStartAge as number)>=(loan.openedAge as number)&&(loan.repaymentStartAge as number)<=age);
function validEvent(value: unknown): value is LifeEvent {
  if (!object(value) || typeof value.title !== 'string' || typeof value.text !== 'string' || typeof value.category !== 'string' || value.icon !== undefined && typeof value.icon !== 'string' || value.majorSelect !== undefined && typeof value.majorSelect !== 'boolean' || value.details !== undefined && (!Array.isArray(value.details) || !value.details.every(detail=>object(detail)&&typeof detail.label==='string'&&typeof detail.value==='string')) || !Array.isArray(value.choices) || !value.choices.length) return false;
  return value.choices.every(choice => object(choice) && ['label', 'hint', 'outcome'].every(key => typeof choice[key] === 'string') && (choice.jobDecision===undefined || object(choice.jobDecision) && typeof choice.jobDecision.id==='string' && (choice.jobDecision.kind===undefined||['part-time','full-time-apply','military-enlist','military-officer','interview','negotiate','accept','decline'].includes(choice.jobDecision.kind as string)) && (choice.jobDecision.approach===undefined||['Charisma','Intelligence','Creativity'].includes(choice.jobDecision.approach as string)) && (choice.jobDecision.salary===undefined||typeof choice.jobDecision.salary==='number'&&Number.isFinite(choice.jobDecision.salary as number)&&(choice.jobDecision.salary as number)>=0)) && (choice.universityDecision===undefined || validUniversityDecision(choice.universityDecision)) && (choice.friendshipDecision===undefined || object(choice.friendshipDecision) && typeof choice.friendshipDecision.id==='string' && choice.friendshipDecision.id.length>0 && typeof choice.friendshipDecision.salvage==='boolean') && (choice.familyEffect === undefined || object(choice.familyEffect) && Object.entries(choice.familyEffect).every(([key, effect]) => ['parents','siblings'].includes(key) && typeof effect === 'number' && Number.isFinite(effect) && Math.abs(effect) <= 100)) && (choice.schoolEffect === undefined || object(choice.schoolEffect) && Object.entries(choice.schoolEffect).every(([key, effect]) => ['grades','popularity'].includes(key) && typeof effect === 'number' && Number.isFinite(effect))) && (choice.effect === undefined || object(choice.effect) && Object.entries(choice.effect).every(([key, effect]) => effectStatNames.includes(key as typeof effectStatNames[number]) && typeof effect === 'number' && Number.isFinite(effect))));
}
function validLife(value: unknown): value is Life {
  if (!object(value) || typeof value.id !== 'string' || !value.id || typeof value.name !== 'string' || !value.name.trim() || typeof value.city !== 'string') return false;
  if (value.locationId !== undefined && (typeof value.locationId !== 'string' || cityById(value.locationId)?.name !== value.city)) return false;
  if (value.catalogSnapshotId !== undefined && value.catalogSnapshotId !== US_SNAPSHOT.id) return false;
  if ((value.firstName === undefined) !== (value.lastName === undefined)) return false;
  if (value.firstName !== undefined && (typeof value.firstName !== 'string' || !value.firstName.trim() || typeof value.lastName !== 'string' || !value.lastName.trim() || value.name !== `${value.firstName} ${value.lastName}`)) return false;
  if (!Number.isInteger(value.age) || (value.age as number) < 0 || (value.age as number) > 1000 || !Number.isInteger(value.birthYear) || (value.birthYear as number) < 1 || (value.birthYear as number) > 8000 || typeof value.balance !== 'number' || !Number.isFinite(value.balance)) return false;
  if(value.lastHighSchoolGrades!==undefined&&!validStat(value.lastHighSchoolGrades))return false;
  if(value.studentLoan!==undefined&&!validStudentLoan(value.studentLoan,value.age as number))return false;
  if(value.sexuality!==undefined && !['Straight','Bisexual','Gay'].includes(value.sexuality as string))return false;
  if(value.activityActions!==undefined && (!object(value.activityActions)||!Number.isInteger(value.activityActions.age)||(value.activityActions.age as number)<0||(value.activityActions.age as number)>(value.age as number)||!Array.isArray(value.activityActions.ids)||!value.activityActions.ids.every(id=>['book','walk'].includes(id as string))||new Set(value.activityActions.ids).size!==value.activityActions.ids.length))return false;
  if(value.sexualEncounters!==undefined&&(!Array.isArray(value.sexualEncounters)||!value.sexualEncounters.every(encounter=>object(encounter)&&Number.isInteger(encounter.age)&&(encounter.age as number)>=18&&(encounter.age as number)<=(value.age as number)&&typeof encounter.partnerId==='string'&&(encounter.action===undefined||['Hook up','Make love'].includes(encounter.action as string))&&Number.isInteger(encounter.scenario)&&(encounter.scenario as number)>=0&&(encounter.scenario as number)<=4&&(encounter.pairing===undefined||['male-female','female-male','male-male'].includes(encounter.pairing as string))&&['condom','none','withdrawal'].includes(encounter.protection as string)&&typeof encounter.pregnancyRisk==='boolean'&&(encounter.pregnancyTarget===undefined||['player','npc'].includes(encounter.pregnancyTarget as string))&&typeof encounter.stdRisk==='boolean'&&['birthControlClaimed','birthControlEffective','withdrawalSucceeded'].every(key=>encounter[key]===undefined||typeof encounter[key]==='boolean')&&(encounter.pairing!=='male-male'||encounter.pregnancyRisk===false&&encounter.pregnancyTarget===undefined)&&(encounter.pairing!=='female-male'||encounter.pregnancyTarget==='player')&&(encounter.pairing!=='male-female'||encounter.pregnancyTarget==='npc'))))return false;
  const stats = value.stats;
  if(!validPlayerHiddenStats(value.hiddenStats))return false;
  if (value.family !== undefined) {
    const family = value.family;
    const validStats = validStatsBlock;
    if (!object(family) || !validStats(family.birthStats) || !validPlayerHiddenStats(family.birthHiddenStats) || !Array.isArray(family.parents) || (family.parents.length < 1 || family.parents.length > 2)) return false;
    if (family.money !== undefined && (typeof family.money !== 'number' || !Number.isFinite(family.money) || family.money < 0 || family.money > 100)) return false;
    const validSiblings = (items: unknown) => Array.isArray(items) && items.every(item => object(item) && typeof item.id === 'string' && typeof item.name === 'string' && ['Male','Female'].includes(item.gender as string) && Number.isInteger(item.birthAge) && (item.birthAge as number) >= -60 && (item.birthAge as number) <= (value.age as number) && validStats(item.stats) && validNpcHiddenStats(item.hiddenStats));
    if (family.siblings !== undefined && !validSiblings(family.siblings)) return false;
    if (family.origin !== undefined && (!object(family.origin) || !Array.isArray(family.origin.parents) || typeof family.origin.money !== 'number' || !Number.isFinite(family.origin.money) || family.origin.money < 0 || family.origin.money > 100 || !validSiblings(family.origin.siblings))) return false;
    const validParents = (items: unknown): boolean => Array.isArray(items) && items.length >= 1 && items.length <= 2 && items.every((parent,index) => object(parent) && parent.id === (index === 0 ? 'parent-mother' : 'parent-father') && parent.relation === (index === 0 ? 'Mother' : 'Father') && parent.gender === (index === 0 ? 'Female' : 'Male') && ['name','education','occupation'].every(key => typeof parent[key] === 'string' && !!(parent[key] as string).trim()) && Number.isInteger(parent.ageAtBirth) && (parent.ageAtBirth as number) >= 18 && (parent.ageAtBirth as number) <= 60 && validStats(parent.stats) && validNpcHiddenStats(parent.hiddenStats));
    if (!validParents(family.parents) || family.origin !== undefined && !validParents((family.origin as Record<string,unknown>).parents)) return false;
    for (const parent of [...family.parents,...(object(family.origin) && Array.isArray(family.origin.parents) ? family.origin.parents : [])]) {
      if (parent.career !== undefined && (!Number.isInteger(parent.career) || parent.career < 0 || parent.career > 4)) return false;
      if (parent.rank !== undefined && (!Number.isInteger(parent.rank) || parent.rank < 0 || parent.rank > 2)) return false;
      if (parent.yearsInPosition !== undefined && (!Number.isInteger(parent.yearsInPosition) || parent.yearsInPosition < 0)) return false;
    }
    if (family.gender !== undefined && !['Male','Female'].includes(family.gender as string) || family.planned !== undefined && typeof family.planned !== 'boolean') return false;
  }
  if (value.social !== undefined) {
    const social = value.social;
    if (!object(social) || typeof social.created !== 'boolean' || !Number.isSafeInteger(social.followers) || (social.followers as number) < 0 || !Array.isArray(social.posts)) return false;
    if (!social.posts.every(post => object(post) && Number.isInteger(post.age) && (post.age as number) >= 0 && (post.age as number) <= (value.age as number) && ['Life update', 'Hobby', 'Photo'].includes(post.kind as string) && typeof post.text === 'string' && Number.isSafeInteger(post.gained) && (post.gained as number) >= 0)) return false;
    if (!social.created && ((social.followers as number) !== 0 || social.posts.length !== 0)) return false;
  }
  if (value.relationships !== undefined) {
    if (!object(value.relationships) || Array.isArray(value.relationships)) return false;
    for (const [id, record] of Object.entries(value.relationships)) {
      if (!object(record)) return false;
      if (record.usedAge !== undefined && (!Number.isInteger(record.usedAge) || (record.usedAge as number) > (value.age as number) || (record.usedAge as number) < 0)) return false;
      if (record.usedActions !== undefined && (!Array.isArray(record.usedActions) || !record.usedActions.every(action => ['Act up','Disrespect','Suck up','Break up','Befriend','Ask for money','Ask out','Compliment','Conversation','Flirt','Gift','Hook up','Have fun','Make love','Insult','Spend time','Unfriend'].includes(action as string)))) return false;
      if((record.successfulAge===undefined)!==(record.successfulActions===undefined) || record.successfulAge!==undefined && (!Number.isInteger(record.successfulAge) || (record.successfulAge as number)<0 || (record.successfulAge as number)>(value.age as number) || !Array.isArray(record.successfulActions) || !record.successfulActions.every(action=>['Have fun','Hook up','Make love'].includes(action as string))))return false;
      if(record.moneyAcceptedAge!==undefined && (!Number.isInteger(record.moneyAcceptedAge) || (record.moneyAcceptedAge as number)<0 || (record.moneyAcceptedAge as number)>(value.age as number)))return false;
      if((record.blockedAge===undefined)!==(record.blockedActions===undefined)||record.blockedAge!==undefined&&(!Number.isInteger(record.blockedAge)||(record.blockedAge as number)<0||(record.blockedAge as number)>(value.age as number)||!Array.isArray(record.blockedActions)||!record.blockedActions.every(action=>['Ask for money','Ask out','Hook up'].includes(action as string))))return false;
      if(record.friendship!==undefined && typeof record.friendship!=='boolean')return false;
      if(record.hiddenStats!==undefined && !validNpcHiddenStats(record.hiddenStats))return false;
      const friendProfile=record.profile;
      if(friendProfile!==undefined && (!object(friendProfile) || !['name','gender','education','occupation'].every(key=>typeof friendProfile[key]==='string') || !Number.isInteger(friendProfile.ageOffset) || (friendProfile.ageOffset as number)<0 || (friendProfile.ageOffset as number)>100))return false;
      const npcStats = record.stats;
      if (!id || !object(record) || !['acquaintance','friend', 'dating', 'unfriended'].includes(record.status as string) || typeof record.strength !== 'number' || !Number.isFinite(record.strength) || record.strength < 0 || record.strength > 100 || !validStatsBlock(npcStats)) return false;
    }
  }
  if (value.occupation !== undefined) {
    const occupation = value.occupation;
    const percentage = (number: unknown) => typeof number === 'number' && Number.isFinite(number) && number >= 0 && number <= 100;
    const startAge = (age: unknown) => Number.isInteger(age) && (age as number) >= 0 && (age as number) <= (value.age as number);
    if (!object(occupation) || !['None', 'Primary school', 'Middle school', 'Secondary school', 'Associate degree', 'University'].includes(occupation.highestEducation as string)) return false;
    const job = occupation.job;
    if (job !== null && (!object(job) || !['position', 'employer', 'hours'].every(key => typeof job[key] === 'string') || typeof job.salary !== 'number' || !Number.isFinite(job.salary) || job.salary < 0 || !percentage(job.performance) || !startAge(job.startAge))) return false;
    if(object(job) && (job.id!==undefined && typeof job.id!=='string' || (job.hourlyWage===undefined)!==(job.weeklyHours===undefined) || job.hourlyWage!==undefined && (typeof job.hourlyWage!=='number' || !Number.isFinite(job.hourlyWage) || job.hourlyWage<=0 || !Number.isInteger(job.weeklyHours) || (job.weeklyHours as number)<10 || (job.weeklyHours as number)>20) || job.employmentType!==undefined&&!['part-time','full-time'].includes(job.employmentType as string) || job.positionId!==undefined&&typeof job.positionId!=='string' || job.careerId!==undefined&&typeof job.careerId!=='string' || job.category!==undefined&&typeof job.category!=='string' || job.employmentRecordId!==undefined&&typeof job.employmentRecordId!=='string' || job.positionRank!==undefined&&(!Number.isInteger(job.positionRank)||(job.positionRank as number)<1)))return false;
    if(object(job) && (job.hoursRequestRejectedAge!==undefined && (!Number.isInteger(job.hoursRequestRejectedAge)||(job.hoursRequestRejectedAge as number)<0||(job.hoursRequestRejectedAge as number)>(value.age as number)) || job.actionAge!==undefined && (!Number.isInteger(job.actionAge)||(job.actionAge as number)<0||(job.actionAge as number)>(value.age as number)) || job.usedActions!==undefined && (!Array.isArray(job.usedActions)||!job.usedActions.every(a=>['Hours','Fewer hours','Raise','Resign','Work harder'].includes(a as string)))))return false;
    const school = occupation.school;
    if(occupation.droppedOut!==undefined && typeof occupation.droppedOut!=='boolean')return false;
    if(occupation.lastFullTimeRaiseRequestAge!==undefined&&!startAge(occupation.lastFullTimeRaiseRequestAge))return false;
    if(occupation.fullTimeApplicationAge!==undefined&&!startAge(occupation.fullTimeApplicationAge))return false;
    if(occupation.failedApplicationIds!==undefined&&(!Array.isArray(occupation.failedApplicationIds)||!occupation.failedApplicationIds.every(id=>typeof id==='string')))return false;
    if(occupation.declinedOfferIds!==undefined&&(!Array.isArray(occupation.declinedOfferIds)||!occupation.declinedOfferIds.every(id=>typeof id==='string')))return false;
    if(occupation.employmentHistory!==undefined&&(!Array.isArray(occupation.employmentHistory)||!occupation.employmentHistory.every(record=>object(record)&&typeof record.id==='string'&&typeof record.position==='string'&&typeof record.employer==='string'&&startAge(record.startAge)&&(record.endAge===undefined||startAge(record.endAge))&&typeof record.startingSalary==='number'&&Number.isFinite(record.startingSalary)&&record.startingSalary>=0&&typeof record.latestSalary==='number'&&Number.isFinite(record.latestSalary)&&record.latestSalary>=0&&Number.isInteger(record.years)&&Number(record.years)>=0)))return false;
    if(occupation.workExperience!==undefined&&(!object(occupation.workExperience)||!['positions','careers','categories'].every(group=>{const ledger=(occupation.workExperience as Record<string,unknown>)[group];return object(ledger)&&Object.values(ledger).every(years=>Number.isInteger(years)&&Number(years)>=0)})))return false;
    if(occupation.workRosterEmployer!==undefined&&typeof occupation.workRosterEmployer!=='string')return false;
    if(occupation.workRoster!==undefined&&(!Array.isArray(occupation.workRoster)||!occupation.workRoster.every(person=>object(person)&&typeof person.id==='string'&&typeof person.name==='string'&&['Male','Female'].includes(person.gender as string)&&Number.isInteger(person.ageOffset)&&Number(person.ageOffset)>=0&&['Manager','Coworker'].includes(person.relation as string)&&['Management','Coworkers'].includes(person.group as string)&&percentage(person.strength)&&percentage(person.professionalism)&&percentage(person.coolness)&&typeof person.slot==='string'&&(person.position===undefined||typeof person.position==='string')&&(person.career===undefined||typeof person.career==='string'))))return false;
    if(object(occupation.school) && (occupation.school.transfers!==undefined && (!Number.isInteger(occupation.school.transfers) || (occupation.school.transfers as number)<0) || occupation.school.danceAskedIds!==undefined && (!Array.isArray(occupation.school.danceAskedIds) || !occupation.school.danceAskedIds.every(id=>typeof id==='string'))))return false;
    const activityIds:string[]=[...schoolActivities.map(activity=>activity.id),...['film','politics','cooking','foreign-language','photography','history','honor-society','yearbook','environmental','badminton','diving','golf','lacrosse','rugby']];
    if(object(school)) {
      if(school.majorId!==undefined && (typeof school.majorId!=='string' || !majors.some(major=>major.id===school.majorId)) || school.credential!==undefined && !['Associate','Bachelor'].includes(school.credential as string) || school.annualTuition!==undefined && (typeof school.annualTuition!=='number' || !Number.isFinite(school.annualTuition) || school.annualTuition<0) || school.funding!==undefined && !['Free','Cash','Scholarship','Parents','Student loan'].includes(school.funding as string))return false;
      if(school.activityDetails!==undefined && (!object(school.activityDetails) || !Object.entries(school.activityDetails).every(([id,detail])=>activityIds.includes(id) && Array.isArray(school.memberships) && school.memberships.includes(id) && object(detail) && percentage(detail.performance) && startAge(detail.joinAge) && Number.isInteger(detail.years) && detail.years===(value.age as number)-(detail.joinAge as number) && [0,1,2].includes(detail.rank as number) && Number.isInteger(detail.hours) && (detail.hours as number)>=1 && (detail.hours as number)<=10 && (detail.trainedAge===undefined || startAge(detail.trainedAge)))))return false;
      if(Array.isArray(school.roster) && school.roster.some(person=>object(person) && (person.grades!==undefined && !percentage(person.grades) || person.gradeAge!==undefined && !startAge(person.gradeAge) || ['clubs','sports'].some(key=>person[key]!==undefined && (!Array.isArray(person[key]) || !(person[key] as unknown[]).every(id=>activityIds.includes(id as string)))))))return false;
      if(school.memberships!==undefined && (!Array.isArray(school.memberships) || new Set(school.memberships).size!==school.memberships.length || !school.memberships.every(id=>activityIds.includes(id as string))))return false;
      if(school.activityAttempts!==undefined && (!object(school.activityAttempts) || !Object.entries(school.activityAttempts).every(([id,attempt])=>activityIds.includes(id) && object(attempt) && startAge(attempt.age) && typeof attempt.accepted==='boolean' && (attempt.count===undefined || Number.isInteger(attempt.count) && (attempt.count as number)>=1 && (attempt.count as number)<=2))))return false;
      if(school.roster!==undefined && (!Array.isArray(school.roster) || school.roster.length>80 || !school.roster.every(person=>object(person) && typeof person.id==='string' && typeof person.name==='string' && ['Male','Female'].includes(person.gender as string) && ['Classmate','Teacher','Principal','Professor','Dean'].includes(person.relation as string) && typeof person.group==='string' && percentage(person.strength) && (['Teacher','Principal','Professor','Dean'].includes(person.relation as string)?validStat(person.strictness):person.strictness===undefined) && Number.isInteger(person.ageOffset) && (person.ageOffset as number)>=0 && (person.ageOffset as number)<=100 && (person.subject===undefined || typeof person.subject==='string')) || new Set(school.roster.map((person:Record<string,unknown>)=>person.id)).size!==school.roster.length))return false;
    }
    if (school !== null && (!object(school) || typeof school.name !== 'string' || !['Primary school', 'Middle school', 'Secondary school', 'University'].includes(school.level as string) || !startAge(school.startAge) || !Number.isInteger(school.duration) || (school.duration as number) < 1 || (school.duration as number) > 20 || !percentage(school.grades) || !percentage(school.popularity) || school.yearActions !== undefined && (!Array.isArray(school.yearActions) || new Set(school.yearActions).size !== school.yearActions.length || !school.yearActions.every(action => ['Study harder','Study hard','Join an activity','Change schools','Drop out','Nurse','Skip school','School dance'].includes(action as string))))) return false;
  }
  if (value.pendingEvent !== undefined && (!object(value.pendingEvent) || value.pendingEvent.age !== value.age || !validEvent(value.pendingEvent.event) || value.pendingEvent.queue !== undefined && (!Array.isArray(value.pendingEvent.queue) || !value.pendingEvent.queue.every(validEvent)))) return false;
  if (value.inbox !== undefined) {
    if (!Array.isArray(value.inbox)) return false;
    const ids = new Set<string>();
    for (const mail of value.inbox) {
      if (!object(mail) || typeof mail.id !== 'string' || !mail.id || ids.has(mail.id) || !Number.isInteger(mail.age) || (mail.age as number) < 0 || (mail.age as number) > (value.age as number) || typeof mail.sender !== 'string' || typeof mail.read !== 'boolean' || !object(mail.event)) return false;
      ids.add(mail.id);
      const event = mail.event;
      if (!validEvent(event) || mail.archived !== undefined && typeof mail.archived !== 'boolean' || mail.archived === true && mail.decision === undefined) return false;
      if (mail.decision !== undefined && (!Number.isInteger(mail.decision) || (mail.decision as number) < 0 || (mail.decision as number) >= event.choices.length)) return false;
    }
  }
  return validStatsBlock(stats)
    && Array.isArray(value.log) && value.log.every(entry => object(entry) && Number.isInteger(entry.age) && (entry.age as number) >= 0 && (entry.age as number) <= (value.age as number) && typeof entry.tag === 'string' && typeof entry.text === 'string');
}
export function parseStore(raw: string | null): SaveStore {
  if (raw === null) return emptyStore();
  const value: unknown = JSON.parse(raw);
  if (!object(value) || value.version !== 2 || !Array.isArray(value.lives) || !value.lives.every(validLife)) throw new Error('The saved character file could not be read.');
  const ids = value.lives.map(life => life.id);
  if (new Set(ids).size !== ids.length || !(value.activeId === null || typeof value.activeId === 'string' && ids.includes(value.activeId))) throw new Error('The saved character file is inconsistent.');
  return value as SaveStore;
}
export function loadStore(storage: StorageLike): SaveStore { return parseStore(storage.getItem(SAVE_KEY)); }
export function upsertLife(store: SaveStore, life: Life): SaveStore {
  const copy = structuredClone(life);
  return { version: 2, activeId: life.id, lives: store.lives.some(item => item.id === life.id) ? store.lives.map(item => item.id === life.id ? copy : item) : [...store.lives, copy] };
}
export function persistStore(storage: StorageLike, store: SaveStore): void {
  const raw = JSON.stringify(store);
  parseStore(raw);
  const previous = storage.getItem(SAVE_KEY);
  if (previous !== null) {
    try { parseStore(previous); } catch { storage.setItem(`${SAVE_KEY}.backup`, previous); }
  }
  storage.setItem(SAVE_KEY, raw);
}
export function restartLife(life: Life): Life {
  const family = life.family ? resetFamily(life.family) : undefined;
  return { ...life, family, age: 0, balance: 0, sexualEncounters:undefined, studentLoan:undefined, lastHighSchoolGrades:undefined, activityActions:undefined, social: undefined, inbox: undefined, pendingEvent: undefined, occupation: undefined, relationships: undefined, stats: life.family ? { ...life.family.birthStats } : { Health: 94, Happiness: 82, Appearance:68, Intelligence: 76 }, hiddenStats:life.family?{...life.family.birthHiddenStats}:{...initialPlayerHiddenStats}, log: [{ age: 0, tag: 'LIFE', text: birthIntroduction(life.name, life.city, family) }] };
}
export function lifeDate(life: Life): string { return `01/01/${life.birthYear + life.age}`; }
