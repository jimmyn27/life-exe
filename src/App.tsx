import {approachConfirmation,interactionConfirmation} from './interactionConfirmations';
import ConfirmationProfile from './ConfirmationProfile';
import {scheduleHours,scheduleLimit,busyMessage} from './schoolCommitments';
import {takePartTimeJob,partTimeOffers,projectedJobHours,workAction,jobEmoji,type WorkAction, type HoursDirection} from './partTimeWork';
import SchedulePanel from './SchedulePanel';
import {barColor} from './statBars';
import {manageSchoolActivity} from './schoolActivities';
import type {MembershipAction} from './schoolCommitments';
import SchoolDancePanel from './SchoolDancePanel';
import {schoolDance,type DanceOutcome,type DanceMode} from './schoolDance';
import { personAddress } from './personAddress';
import { interactionResult, type InteractionResult } from './interactionResults';
import {interactionEmojis} from './interactionText';
import { giftOptions } from './gifts';
import {applySchoolActivity,schoolActivities,schoolActivityName} from './schoolActivities';
import {money} from './money';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { initialStats, type Choice, type LifeEvent, type Stats, type PlayerHiddenStats, type PostsecondaryType } from './data';
import {createPlayerHiddenStats,initialPlayerHiddenStats,playerHiddenStats} from './characterStats';
import { Icon, PersonIcon, TitleBar, type IconKind } from './ClassicUI';
import FloatingWindow from './FloatingWindow';
import DesktopIcons from './DesktopIcons';
import TaskbarPrograms from './TaskbarPrograms';
import { CommandPrompt, MyLife, Messenger, IntranetExplorer, programs } from './Programs';
import { activateWindow, createDesktopWindows, fitRect, minimumSize, taskbarWindow, windowIds, type Bounds, type DesktopWindows, type Rect, type WindowId } from './windowManager';
import { clearPrototypeSaves, emptyStore, lifeDate, loadStore, persistStore, restartLife, upsertLife, type Life, type SaveStore, type SexualEncounter, type Sexuality } from './saves';
import { generateFamily, seededRandom } from './family';
import { schoolAction,getOccupation,occupationJobs,nextSchoolName,schoolName, type SchoolAction } from './occupation';
import { declineInvitation, characters, interact, actionUnavailable, socialInteractionResolution, type Person, type RelationshipAction } from './relationships';
import {aftermathNarrative,aftermathRoll,chooseSafeSexScenario,resolveSafeSexChoice,type AftermathChoice,type ApproachAction,type SocialApproach,type SafeSexChoice,type SafeSexScenario} from './socialInteractions';
import {acceptFullTimeJob,acceptMilitaryJob,careerEmoji,careerSalaryText,experienceRequirementText,fullTimeVacancy,interviewSucceeded,militaryBranch,militaryEntryBlockedReason,militaryOfficerEligible,militaryVacancy,qualificationRejection,requestFullTimeRaise,resolveInterview,resolveSalaryNegotiation,vacancyEligibility,type FullTimeVacancy,type HiringApproach,type HiringOutcome} from './careerHiring';
import { advanceYear, answerLifeEvent } from './mail';
import { cityById, cityOptions, DEFAULT_CITY_ID, displayCity, resolveCity, US_SNAPSHOT } from './catalogs/us/index';
import {majors} from './catalogs/us/education';
import {givenNamesForGender,namePool} from './catalogs/us/lifeContent';
import {toSecondPerson} from './narration';
import DarkGameShell,{type GamePage} from './DarkGameShell';
import {universityApplicationEvent} from './university';

type Mode = 'desktop' | 'login' | 'off';
type Modal = 'new' | 'power' | 'restart' | 'quit' | 'delete' | 'schedule' | null;
type SafeSexPairing='male-female'|'female-male'|'male-male';
type PendingIntimacy={next:Life;person:Person;scenario:SafeSexScenario;pairing:SafeSexPairing;action:'Hook up'|'Make love'};
const titles: Record<WindowId, string> = { Command: 'Command Prompt', Life: 'My Life', Web: 'Intranet Explorer', Messenger: 'Messenger' };
const icons: Record<WindowId, IconKind> = { Command: 'command', Life: 'computer', Web: 'web', Messenger: 'messenger' };
function blankLife(): Life { return { id: 'new-life-placeholder', name: 'New Life', firstName: 'New', lastName: 'Life', city: 'New York City', locationId: DEFAULT_CITY_ID, catalogSnapshotId: US_SNAPSHOT.id, age: 0, birthYear: 2000, balance: 0, stats:{...initialStats},hiddenStats:{...initialPlayerHiddenStats},log: [] }; }
const startingStatMeta:Record<keyof Stats,{emoji:string;label:string}>={Health:{emoji:'❤️',label:'Health'},Happiness:{emoji:'😃',label:'Happiness'},Appearance:{emoji:'✨',label:'Appearance'},Intelligence:{emoji:'🧠',label:'Intelligence'}};
const startingStatKeys=Object.keys(startingStatMeta) as Array<keyof Stats>;
type EditableSecondaryStats=Pick<PlayerHiddenStats,'Athleticism'|'Charisma'|'Creativity'|'Discipline'>;
const startingSecondaryMeta:Record<keyof EditableSecondaryStats,{emoji:string;label:string}>={Athleticism:{emoji:'🏃',label:'Athleticism'},Charisma:{emoji:'🗣️',label:'Charisma'},Creativity:{emoji:'🎨',label:'Creativity'},Discipline:{emoji:'🎯',label:'Discipline'}};
const startingSecondaryKeys=Object.keys(startingSecondaryMeta) as Array<keyof EditableSecondaryStats>;
const randomItem=<T,>(items:readonly T[]):T=>items[Math.floor(Math.random()*items.length)];
const randomStartingStats=():Stats=>({Health:Math.floor(Math.random()*101),Happiness:Math.floor(Math.random()*101),Appearance:Math.floor(Math.random()*101),Intelligence:Math.floor(Math.random()*101)});
const randomStartingSecondary=():EditableSecondaryStats=>({Athleticism:Math.floor(Math.random()*101),Charisma:Math.floor(Math.random()*101),Creativity:Math.floor(Math.random()*101),Discipline:Math.floor(Math.random()*101)});
function bootstrap() {
  try {
    clearPrototypeSaves(window.localStorage);
    const store = loadStore(window.localStorage);
    return { store, life: structuredClone(store.lives.find(life => life.id === store.activeId) ?? blankLife()), error: '' };
  } catch { return { store: emptyStore(), life: blankLife(), error: 'Saved characters could not be loaded. Start a new life to begin. If you save again, any unreadable previous save will be kept as a backup.' }; }
}

function eventEmoji(event:LifeEvent):string {
  if(event.icon)return event.icon;
  const category=event.category.toLowerCase();
  if(category.includes('compliment'))return '😘';
  if(category.includes('insult'))return '🤬';
  if(category.includes('gift'))return '🎁';
  if(category.includes('relationship')||category.includes('friend'))return '🤝';
  if(category.includes('school')||category.includes('education'))return '📚';
  if(category.includes('job')||category.includes('employment'))return '💼';
  if(category.includes('sport')||category.includes('extracurricular'))return '🏅';
  if(category.includes('family'))return '🏠';
  if(category.includes('invitation'))return '💌';
  return '✨';
}

function popupHeading(icon:string,title:string):string {
  return title.trim().startsWith(icon)?title:`${icon} ${title}`;
}

function aftermathEvent(person:Person):LifeEvent{return {category:'Aftermath',icon:'💕',title:'Aftermath',text:`What will you do after hooking up with ${person.name}?`,choices:[{label:'Stay the night',hint:'Remain until morning.',outcome:'',aftermathDecision:{id:person.id,choice:'stay'}},{label:'Leave quietly',hint:'Slip away before morning.',outcome:'',aftermathDecision:{id:person.id,choice:'leave'}}]};}
function safeSexEvent(person:Person,scenario:SafeSexScenario,pairing:SafeSexPairing):LifeEvent{
 const firstName=person.name.split(' ')[0],intro=`Things are getting hot with ${firstName} and you're thinking about safe sex.`;
 const femalePlayer=pairing==='female-male',malePartner=pairing!=='male-female';
 const conditions=['',femalePlayer?'You are on birth control.':'She says she is on birth control.','No condoms are available.',`It looks like ${malePartner?'he':'she'} has some craziness going on down below.`,`No condoms are available and it looks like ${malePartner?'he':'she'} has some craziness going on down below.`] as const;
 const condom=femalePlayer?'Make him use a condom':'Use a condom',condomAnyway=femalePlayer?'Make him use a condom anyway':'Use a condom anyway';
 const cancel={label:"Nevermind, I can't do it",hint:'Cancel the encounter.',showInList:true,outcome:'',safeSexDecision:{choice:'cancel' as const}};
 const choices:Choice[][]=[
  [{label:condom,hint:'',outcome:'',safeSexDecision:{choice:'condom'}},{label:"Don't use a condom",hint:'',outcome:'',safeSexDecision:{choice:'unprotected'}}],
  [{label:condomAnyway,hint:'',outcome:'',safeSexDecision:{choice:'condom'}},{label:"Don't use a condom",hint:'',outcome:'',safeSexDecision:{choice:'unprotected'}}],
  [{label:'Keep going, worry later',hint:'',outcome:'',safeSexDecision:{choice:'unprotected'}},...(pairing==='male-male'?[]:[{label:femalePlayer?'Tell him to pull out':'Make sure to pull out',hint:'',outcome:'',safeSexDecision:{choice:'withdrawal' as const}}]),cancel],
  [{label:condom,hint:'',outcome:'',safeSexDecision:{choice:'condom'}},{label:"Don't use a condom",hint:'',outcome:'',safeSexDecision:{choice:'unprotected'}},cancel],
  [{label:'Keep going, worry later',hint:'',outcome:'',safeSexDecision:{choice:'unprotected'}},cancel],
 ];
 return {category:'Safe sex',icon:'🛡️',title:'Safe sex',text:conditions[scenario]?`${intro}\n${conditions[scenario]}`:intro,choices:choices[scenario]};
}

export default function App() {
  const [boot] = useState(bootstrap);
  const [life, setLife] = useState<Life>(boot.life);
  const [store, setStore] = useState<SaveStore>(boot.store);
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleteTarget = store.lives.find(saved => saved.id === deleteId);
  const [profileVersion,setProfileVersion]=useState(0);
  const [messengerProfile,setMessengerProfile]=useState<string|null>(null);
  const [detailProfileId,setDetailProfileId]=useState<string|null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [event, setEvent] = useState<LifeEvent | null>(null);
  const [eventSource, setEventSource] = useState<{ kind: 'year' | 'activity' }>({ kind: boot.life.pendingEvent ? 'year' : 'activity' });
  const [result,setResult]=useState<InteractionResult|null>(null);
  const [pendingIntimacy,setPendingIntimacy]=useState<PendingIntimacy|null>(null);
  const [notice, setNotice] = useState(boot.error);
  const [noticeTitle,setNoticeTitle]=useState(boot.error?'Save file problem':'Life.exe');
  const [noticeIcon,setNoticeIcon]=useState(boot.error?'⚠️':'ℹ️');
  const [noticeMeter,setNoticeMeter]=useState<{label:string;value:number}|null>(null);
  const [noticeReason,setNoticeReason]=useState('');
  const [menu, setMenu] = useState(false);
  const [allPrograms, setAllPrograms] = useState(false);
  const [danceOpen,setDanceOpen]=useState(false),[danceOutcome,setDanceOutcome]=useState<DanceOutcome|null>(null);
  const [draftGender,setDraftGender]=useState<'Female'|'Male'>('Male');
  const [draftSexuality,setDraftSexuality]=useState<Sexuality>('Straight');
  const [draftStats,setDraftStats]=useState<Stats>({...initialStats});
  const [draftSecondaryStats,setDraftSecondaryStats]=useState<EditableSecondaryStats>({Athleticism:initialPlayerHiddenStats.Athleticism,Charisma:initialPlayerHiddenStats.Charisma,Creativity:initialPlayerHiddenStats.Creativity,Discipline:initialPlayerHiddenStats.Discipline});
  const [draftCountry,setDraftCountry]=useState('United States');
  const [universityMajor,setUniversityMajor]=useState(majors[0].id);
  const [gamePage,setGamePage]=useState<GamePage>('Life');
  const [draftFirstName, setDraftFirstName] = useState('');
  const [draftLastName, setDraftLastName] = useState('');
  const [draftCity, setDraftCity] = useState(life.locationId ?? resolveCity(life.city)?.id ?? DEFAULT_CITY_ID);
  const [bounds, setBounds] = useState<Bounds>({ width: window.innerWidth, height: Math.max(1, window.innerHeight - 38) });
  const [windows, setWindows] = useState<DesktopWindows | null>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDialogElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const hookupAttemptRef = useRef(0);
  const hasModal = Boolean(modal || event || notice || result || danceOpen || detailProfileId);
  const ageBlocked = hasModal || Boolean(life.pendingEvent) || life.age >= 1000;
  useEffect(() => {
    if (mode !== 'desktop' || !life.pendingEvent) return;
    // Present decisions after the advanced simulation state has committed and painted.
    const frame = requestAnimationFrame(() => { setEventSource({ kind: 'year' }); setEvent(life.pendingEvent!.event); });
    return () => cancelAnimationFrame(frame);
  }, [life.pendingEvent, mode]);
  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace || mode !== 'desktop') return;
    const observer = new ResizeObserver(() => {
      const next = { width: Math.max(1, workspace.clientWidth), height: Math.max(1, workspace.clientHeight) };
      setBounds(next);
      setWindows(previous => previous ? Object.fromEntries(windowIds.map(id => [id, { ...previous[id], ...fitRect(previous[id], next, minimumSize[id]) }])) as DesktopWindows : createDesktopWindows(next));
    });
    observer.observe(workspace);
    return () => observer.disconnect();
  }, [mode]);
  useEffect(() => {
    const dialog = modalRef.current;
    if (hasModal && !dialog?.open) dialog?.showModal();
    if (!hasModal && dialog?.open) dialog?.close();
    if (modal === 'new') dialog?.querySelector<HTMLInputElement>('input')?.focus();
  }, [hasModal, modal]);
    const commandStatus = windows?.Command.status;
  useEffect(() => { if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight; }, [life.log, commandStatus]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-menu]')) { setMenu(false); setAllPrograms(false); } };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setAllPrograms(false); } };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [menu]);
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key!=='Escape' || hasModal || menu || mode!=='desktop')return;const target=gamePage==='Relationships'?'Messenger':gamePage==='Life'?null:'Web';if(!target)return;e.preventDefault();window.dispatchEvent(new CustomEvent('life-back',{detail:target}));};document.addEventListener('keydown',escape);return ()=>document.removeEventListener('keydown',escape);},[gamePage,hasModal,menu,mode]);
  function focusWindow(id: WindowId) { setWindows(previous => previous ? activateWindow(previous, id) : previous); }
  function openWindow(id: WindowId) { focusWindow(id); setMenu(false); }
  function openMyLife() { openWindow('Life'); }
  function minimize(id: WindowId) { setWindows(previous => previous ? { ...previous, [id]: { ...previous[id], status: 'minimized' } } : previous); }
  function closeWindow(id: WindowId) { setWindows(previous => previous ? { ...previous, [id]: { ...previous[id], status: 'closed' } } : previous); }
  function toggleMaximize(id: WindowId) { setWindows(previous => {
    if (!previous) return previous;
    const next = activateWindow(previous, id);
    return { ...next, [id]: { ...next[id], maximized: !previous[id].maximized } };
  }); }
  function setRect(id: WindowId, rect: Rect) { setWindows(previous => previous ? { ...previous, [id]: { ...previous[id], ...rect } } : previous); }
  function taskClick(id: WindowId) { setWindows(previous => previous ? taskbarWindow(previous, id) : previous); setMenu(false); }
  function closeModal() { setPendingIntimacy(null);setDetailProfileId(null);setDanceOpen(false);setDanceOutcome(null); setResult(null); setDeleteId(null); setEvent(null); setModal(null); setNotice('');setNoticeTitle('Life.exe');setNoticeIcon('ℹ️');setNoticeMeter(null);setNoticeReason(''); }
  function saveCurrent(announce = false): boolean {
    setMenu(false);
    try {
      const next = upsertLife(store, life);
      persistStore(window.localStorage, next);
      setStore(next); setDirty(false);
      if (announce) { setModal(null); setNoticeTitle('Life saved');setNoticeIcon('💾'); setNotice(`${life.name}'s life has been saved on this device. Age ${life.age} · Year ${life.age}.`); }
      return true;
    } catch { setModal(null); setNoticeTitle('Save failed');setNoticeIcon('⚠️'); setNotice('Your life could not be saved. Browser storage may be unavailable or full. Your current progress is still open; please do not turn off or reload until saving works.'); return false; }
  }
  function logOff() { setMenu(false); if (!saveCurrent()) return; closeModal(); setMode('login'); }
  function deleteCharacter() {
    if (mode !== 'login' || !deleteTarget) return;
    const next = { ...store, lives: store.lives.filter(saved => saved.id !== deleteTarget.id), activeId: store.activeId === deleteTarget.id ? null : store.activeId };
    try {
      persistStore(window.localStorage, next);
      setStore(next);
      if (life.id === deleteTarget.id) { setLife(blankLife()); setDirty(false); }
      closeModal();
    } catch { setModal(null); setDeleteId(null); setNoticeTitle('Delete failed');setNoticeIcon('⚠️'); setNotice('This life could not be deleted because browser storage is unavailable. Your saved lives have not been changed.'); }
  }
  function switchCharacter(saved: Life) {
    try {
      const next = { ...store, activeId: saved.id };
      persistStore(window.localStorage, next);
      setMessengerProfile(null);setGamePage('Life');setStore(next); setLife(structuredClone(saved)); setDirty(false); setWindows(createDesktopWindows(bounds)); setMode('desktop'); setEvent(null); setEventSource({ kind: 'year' });
    } catch { setNoticeTitle('Character could not be opened');setNoticeIcon('⚠️'); setNotice('The character could not be opened because browser storage is unavailable. Your saved characters have not been changed.'); }
  }
  function showNewLife() { randomizeCharacter(); setModal('new'); setMenu(false); }
  function randomizeCharacter() {
    const gender=Math.random()<.5?'Female':'Male';
    const sexualityRoll=Math.random();
    setDraftGender(gender);
    setDraftSexuality(sexualityRoll<.93?'Straight':sexualityRoll<.97?'Bisexual':'Gay');
    setDraftFirstName(randomItem(givenNamesForGender(gender)));
    setDraftLastName(randomItem(namePool.surnames));
    setDraftCountry('United States');
    setDraftCity(randomItem(cityOptions).id);
    setDraftStats(randomStartingStats());
    setDraftSecondaryStats(randomStartingSecondary());
  }
  function startLife(e: FormEvent) {
    e.preventDefault(); const firstName = draftFirstName.trim(); const lastName = draftLastName.trim(); if (!firstName || !lastName) return; const name = `${firstName} ${lastName}`;
    const city = cityById(draftCity); if (!city) return;
    if (mode === 'desktop' && !saveCurrent()) return;
    const id = crypto.randomUUID();
    const generatedFamily = generateFamily(id, lastName, draftGender);
    const generatedHiddenStats=createPlayerHiddenStats(id+':player',draftStats);
    const family = {...generatedFamily,birthStats:{...draftStats},birthHiddenStats:{...generatedHiddenStats,...draftSecondaryStats}};
    const next = restartLife({ ...blankLife(), id, family, name, firstName, lastName, sexuality:draftSexuality, city: city.name, locationId: city.id });
    setMessengerProfile(null);setGamePage('Life');setLife(next); setDirty(true); setWindows(createDesktopWindows(bounds)); setMode('desktop'); closeModal();
  }
  function ageUp() {
    if (ageBlocked) return;
    const next = advanceYear(life);
    if (next === life) return;
    setGamePage('Life'); setLife(next); setDirty(true); setMenu(false);
  }
  function resumeEvent() { if (life.pendingEvent) { setEventSource({ kind: 'year' }); setEvent(life.pendingEvent.event); } }
  function beginEducationApplication(programType:PostsecondaryType){
    if(life.pendingEvent){resumeEvent();return;}
    const application=universityApplicationEvent(programType,true);
    setLife(previous=>({...previous,pendingEvent:{age:previous.age,event:application}}));setDirty(true);setEventSource({kind:'year'});setEvent(application);
  }
  function choose(choice: Choice, index: number) {
    if (eventSource.kind === 'year') {
      const openJobs=choice.universityDecision?.kind==='look-for-job';setLife(previous => answerLifeEvent(previous, index, event?.majorSelect ? universityMajor : undefined)); setDirty(true); setEvent(null);if(openJobs){setGamePage('Careers');requestAnimationFrame(()=>window.dispatchEvent(new Event('life-open-full-time-jobs')));}
      return;
    }
    if(choice.schoolActivityDecision){setEvent(null);finishApplyActivity(choice.schoolActivityDecision.id);return;}
    if(choice.workAction){setEvent(null);finishWorkAction(choice.workAction.jobId,choice.workAction.action,choice.workAction.direction,choice.workAction.approach);return;}
    if(choice.relationshipResponse){const next=declineInvitation(life,choice.relationshipResponse.id);setLife(next);setDirty(true);setEvent(null);return;}
    if(choice.safeSexDecision){resolveSafeSex(choice.safeSexDecision.choice);return;}
    if(choice.aftermathDecision){resolveAftermath(choice.aftermathDecision.id,choice.aftermathDecision.choice);return;}
    if(choice.jobDecision){finishJobDecision(choice.jobDecision);return;}
    if(choice.membershipAction){setEvent(null);finishMembershipAction(choice.membershipAction.id,choice.membershipAction.action);return;}
    if(choice.schoolAction){setEvent(null);finishSchoolAction(choice.schoolAction);return;}
    if (choice.relationship) {
      const { id, action, giftId,invited,approach } = choice.relationship;
      setEvent(null);
      finishInteraction(id,action,giftId,invited,approach);
      return;
    }
    if (!choice.outcome) { setEvent(null); return; }
    setLife(previous => {
      const age = previous.age;
      const stats = { ...previous.stats };
      const hiddenStats={...playerHiddenStats(previous)};
      for(const [key,delta] of Object.entries(choice.effect??{})){if(key in stats){const stat=key as keyof Stats;stats[stat]=Math.max(0,Math.min(100,stats[stat]+delta));}else if(key in hiddenStats&&key!=='Karma'){const stat=key as keyof PlayerHiddenStats;hiddenStats[stat]=Math.max(0,Math.min(100,hiddenStats[stat]+delta));}}
      return { ...previous, age, stats,hiddenStats, log: [...previous.log, { age, tag: 'ACTIVITY', text: choice.outcome }] };
    });
    setDirty(true); setEvent(null);
  }
  function activity(id:'book'|'walk'){
    if(id==='book'&&life.age<6||id==='walk'&&life.age<10)return;
    const used=life.activityActions?.age===life.age?life.activityActions.ids:[];
    if(used.includes(id)){const repeat=id==='book'?['You could not find another book you wanted to read.','Nothing else on the shelf caught your interest.','You decided to save your next book for another year.','You had read enough for now and could not focus on another story.']:['You did not feel like taking another walk.','Your legs needed a rest before another long walk.','You decided one walk was enough for today.','The thought of another walk did not appeal to you.'];const random=seededRandom(life.id+':'+life.age+':'+id+':repeat');setNoticeTitle(id==='book'?'No book caught your eye':'Not another walk');setNoticeIcon(id==='book'?'📚':'👟');setNotice(repeat[Math.floor(random()*repeat.length)]);setNoticeMeter(null);return;}
    const stat=id==='book'?'Intelligence':'Health',random=seededRandom(life.id+':'+life.age+':'+id+':'+life.log.length),current=life.stats[stat];
    const enjoyment=Math.max(0,Math.min(100,Math.round(current*.65+random()*35)));
    const maximumGain=Math.max(1,Math.ceil((100-current)/20)),statGain=1+Math.floor(random()*Math.min(5,maximumGain)),happinessGain=1+Math.round(enjoyment*.09);
    const stats={...life.stats,[stat]:Math.min(100,current+statGain),Happiness:Math.min(100,life.stats.Happiness+happinessGain)},hiddenStats={...playerHiddenStats(life)};
    if(id==='book')hiddenStats.Creativity=Math.min(100,hiddenStats.Creativity+Math.floor(random()*3));else hiddenStats.Athleticism=Math.min(100,hiddenStats.Athleticism+1+Math.floor(random()*3));
    const bookLines=['I found a novel I could not put down.','I spent the afternoon lost in a good book.','I discovered a story that kept me turning pages.','I curled up somewhere quiet and read for hours.','I picked a book from the shelf and learned something new.'];
    const walkLines=['I went for a peaceful walk around the neighborhood.','I took a long walk and enjoyed the fresh air.','I explored a nearby trail on foot.','I stretched my legs with a walk through the park.','I wandered outside until my mind felt clearer.'];
    const lines=id==='book'?bookLines:walkLines,outcome=lines[Math.floor(random()*lines.length)];
    setLife({...life,hiddenStats,activityActions:{age:life.age,ids:[...used,id]},stats,log:[...life.log,{age:life.age,tag:'ACTIVITY',text:outcome}]});setDirty(true);
    setNoticeTitle(id==='book'?['A good book','Turning the page','Lost in a story','Reading for pleasure'][Math.floor(random()*4)]:['Going for a walk','Fresh air','A peaceful stroll','Stretching my legs'][Math.floor(random()*4)]);
    setNoticeIcon(id==='book'?'📚':'👟');setNotice(toSecondPerson(outcome));setNoticeMeter({label:'Enjoyment',value:enjoyment});
  }
  function performSchoolAction(action:SchoolAction) {
    const currentSchool=getOccupation(life).school;if(action==='Change schools'&&currentSchool&&currentSchool.level!=='University'&&currentSchool.transferStages?.includes(currentSchool.level)){setNoticeTitle('Change schools');setNoticeIcon('📖');setNotice("Your parents won’t let you change schools again during this stage of your education.");return;}
    if(action==='School dance'){setDanceOutcome(null);setDanceOpen(true);return;}
    if(action==='Drop out' && life.age<16){setNoticeTitle('Too young to drop out');setNoticeIcon('👋');setNotice('You must be at least 16 years old to drop out of school.');return;}
    if(action==='Drop out' || action==='Change schools' || action==='Skip school'){
      setEventSource({kind:'activity'});setEvent({category:'School',title:action,icon:action==='Change schools'?'📖':action==='Drop out'?'👋':action==='Skip school'?'🤫':'🏫',text:action==='Drop out'?'Are you sure you want to drop out of school?':action==='Skip school'?'Are you sure you want to skip school?':`Ask your parents to send you to a different school?\nCurrent school: ${schoolName(life,getOccupation(life).school!)}\nNew school: ${nextSchoolName(life,getOccupation(life).school!)}`,choices:[{label:action==='Change schools'?'Ask my parents':action,hint:'See what happens.',outcome:'',schoolAction:action},{label:'Nevermind',hint:'Return to school.',outcome:''}]});return;
    }
    finishSchoolAction(action);
  }
  function finishSchoolAction(action:SchoolAction) {
    const already=Boolean(getOccupation(life).school?.yearActions?.includes(action)||action==='Study harder'&&getOccupation(life).school?.yearActions?.includes('Study hard'));
    const next=schoolAction(life,action);if(next!==life){setLife(next);setDirty(true);}
    if(action==='Study harder'){const titles=['Studying harder','Hitting the books','Extra study time','A productive study session','Reviewing your notes','One more chapter'];const messages=['You studied until the library closed.','You reviewed your notes until late in the evening.','You spent the afternoon working through difficult questions.','You studied until your pencil needed sharpening again.','You made flashcards and reviewed them after dinner.','You worked through another stack of practice questions.'];const pick=Math.floor(Math.random()*messages.length);setNoticeTitle(titles[pick%titles.length]);setNoticeIcon('📚');setNotice(already?(toSecondPerson(next.log.at(-1)?.text??'')||'You should wait before studying harder again.'):messages[pick]);}
    else {setNoticeTitle(action==='Nurse'?'A visit to the school nurse':action);setNoticeIcon(action==='Nurse'?'🩺':action==='Skip school'?'🤫':action==='Change schools'?'📖':'👋');setNotice(next!==life?toSecondPerson(next.log.at(-1)?.text??''):'You already did this school action this year.');}
  }
  function membershipAction(id:string,action:MembershipAction,hours?:number) {
    if(action==='Hours'){const next=manageSchoolActivity(life,id,action,hours);if(next!==life){setLife(next);setDirty(true);}return;}
    if(action==='Quit'){const activity=schoolActivities.find(item=>item.id===id);if(!activity)return;setEventSource({kind:'activity'});setEvent({category:'Extracurricular',icon:activity.emoji,title:`Leave ${activity.emoji} ${schoolActivityName(activity,life.family?.gender)}?`,text:`Are you sure you want to quit this ${activity.group==='Sports'?'team':'club'}?`,choices:[{label:activity.group==='Sports'?'Quit the team':'Quit the club',hint:'Leave this extracurricular.',outcome:'',membershipAction:{id,action}},{label:'Nevermind',hint:'Remain a member.',outcome:''}]});return;}
    finishMembershipAction(id,action);
  }
  function finishMembershipAction(id:string,action:MembershipAction) {const next=manageSchoolActivity(life,id,action);setNoticeTitle(action==='Quit'?'Leaving an extracurricular':['Extra effort','Working on your performance','Putting in the hours'][Math.floor(Math.random()*3)]);setNoticeIcon(schoolActivities.find(item=>item.id===id)?.emoji??'🏅');if(next!==life){setLife(next);setDirty(true);setNotice(toSecondPerson(next.log.at(-1)?.text??''));}else setNotice(action==='Train'?'You have already pushed yourself as far as you can this year.':'That action is not available right now.');}
  function resolveDance(mode:DanceMode,id?:string) {const outcome=schoolDance(life,mode,id);if(outcome.life!==life){setLife(outcome.life);setDirty(true);}setDanceOutcome(outcome);}
  function finishInteraction(id:string,action:RelationshipAction,giftId?:string,invited=false,approach?:SocialApproach){
    const groups=characters(life),person=[...groups.personal,...groups.work,...groups.school].find(p=>p.id===id);if(!person)return;
    const resolution=socialInteractionResolution(life,person,action,approach),accepted=invited&&['Ask out','Hook up'].includes(action)?true:Boolean(resolution?.accepted);
    const next=interact(life,id,action,giftId,invited,approach);if(next===life)return;
    const interaction=interactionResult(life,next,person,action,giftId,invited);
    const playerGender=life.family?.gender??'Male',pairing:SafeSexPairing|null=playerGender==='Male'&&person.gender==='Female'?'male-female':playerGender==='Female'&&person.gender==='Male'?'female-male':playerGender==='Male'&&person.gender==='Male'?'male-male':null;
    if((action==='Hook up'||action==='Make love')&&accepted&&pairing){
      const attempt=hookupAttemptRef.current++;
      const scenario=chooseSafeSexScenario(seededRandom(`${life.id}:${id}:${life.age}:${life.log.length}:safe-sex:${attempt}`),pairing!=='male-male');
      setPendingIntimacy({next,person,scenario,pairing,action});setResult({...interaction,followUp:safeSexEvent(person,scenario,pairing)});return;
    }
    setLife(next);setDirty(true);setResult({...interaction,...(action==='Hook up'&&accepted?{followUp:aftermathEvent(person)}:{})});
  }
  function resolveSafeSex(choice:SafeSexChoice){
    if(!pendingIntimacy)return;
    if(choice==='cancel'){setPendingIntimacy(null);setEvent(null);return;}
    const {next,person,scenario,pairing,action}=pendingIntimacy,discipline=pairing==='female-male'?person.hiddenStats.Discipline:playerHiddenStats(next).Discipline,decision=resolveSafeSexChoice(scenario,choice,discipline,seededRandom(`${next.id}:${person.id}:${next.age}:${next.log.length}:safe-sex-resolution`),pairing!=='male-male');
    if(!decision)return;
    const pregnancyTarget=pairing==='female-male'?'player' as const:pairing==='male-female'?'npc' as const:undefined;
    const encounter:SexualEncounter={age:next.age,partnerId:person.id,action,scenario,pairing,...decision,...(pregnancyTarget?{pregnancyTarget}:{})};
    const committed={...next,sexualEncounters:[...(next.sexualEncounters??[]),encounter]};
    setPendingIntimacy(null);setLife(committed);setDirty(true);
    if(action==='Hook up'){setEventSource({kind:'activity'});setEvent(aftermathEvent(person));}
    else closeModal();
  }
  function resolveAftermath(id:string,choice:AftermathChoice){
    const groups=characters(life),target=[...groups.personal,...groups.work,...groups.school].find(candidate=>candidate.id===id);
    if(!target){setEvent(null);return;}
    const random=seededRandom(`${life.id}:${target.id}:${life.age}:${life.log.length}:aftermath:${choice}`),roll=aftermathRoll(target.strength,target.hiddenStats.Craziness,random),delta=choice==='stay'?(roll.success?5:-5):roll.success?0:-5;
    const record=life.relationships?.[target.id];if(!record){setEvent(null);return;}
    const text=aftermathNarrative(choice,target.name,roll.success,random).split(target.name).join(personAddress(target,'first'));
    const next={...life,stats:{...life.stats,Happiness:Math.max(0,Math.min(100,life.stats.Happiness+delta))},relationships:{...life.relationships,[target.id]:{...record,strength:Math.max(0,Math.min(100,record.strength+delta)),stats:{...record.stats,Happiness:Math.max(0,Math.min(100,record.stats.Happiness+delta))}}},log:[...life.log,{age:life.age,tag:'SOCIAL',text}]};
    setEvent(null);setLife(next);setDirty(true);setNoticeTitle('Aftermath');setNoticeIcon('💕');setNotice(toSecondPerson(text));
  }
  function relationshipAction(id:string,action:RelationshipAction){
    const groups=characters(life),person=[...groups.personal,...groups.work,...groups.school].find(p=>p.id===id);if(!person||actionUnavailable(life,person,action))return;
    const target=personAddress(person);setEventSource({kind:'activity'});
    if(action==='Gift'&&life.relationships?.[id]?.usedAge===life.age&&life.relationships[id].usedActions?.includes('Gift')){finishInteraction(id,action);return;}
    if(action==='Gift'){setEvent({category:'Gift',title:`Choose a gift for ${target}`,text:'Choose a gift.',choices:[...giftOptions().map(gift=>({label:`${gift.name} ($${gift.price})`,hint:life.balance<gift.price?'You cannot afford this gift.':'Give this gift.',disabled:life.balance<gift.price,outcome:'',relationship:{id,action,giftId:gift.id}})),{label:'Nevermind',hint:'Return to their profile.',outcome:''}]});return;}
    if(['Ask for money','Compliment','Conversation','Flirt','Ask out','Hook up'].includes(action)){
      const selectedAction=action as ApproachAction;
      setEvent(approachConfirmation(person,selectedAction));return;
    }
    const confirmation=interactionConfirmation(life,person,action);if(confirmation)setEvent(confirmation);else finishInteraction(id,action);
  }
  function applyActivity(id:string){const activity=schoolActivities.find(item=>item.id===id);if(!activity)return;if(scheduleHours(life)+5>scheduleLimit){setNoticeTitle('Schedule full');setNoticeIcon('⏳');setNotice(busyMessage);return;}const name=schoolActivityName(activity,life.family?.gender);setEventSource({kind:'activity'});setEvent({category:activity.group==='Sports'?'Sports tryout':'Club application',icon:activity.emoji,title:name,text:activity.group==='Sports'?'Try out today!':'Apply today!',choices:[{label:activity.group==='Sports'?'Try out':'Apply',hint:activity.group==='Sports'?'Attend the team tryout.':'Submit your application.',outcome:'',schoolActivityDecision:{id}},{label:'Nevermind',hint:'Return to the list.',outcome:''}]});}
function finishApplyActivity(id:string){const next=applySchoolActivity(life,id);if(next!==life){setLife(next);setDirty(true);const activity=schoolActivities.find(item=>item.id===id);setNoticeTitle(activity?[`${activity.group==='Sports'?'Tryout':'Application'} result`,`News from ${schoolActivityName(activity,life.family?.gender)}`,activity.group==='Sports'?'The team has decided':'The club has decided'][Math.floor(Math.random()*3)]:'Application result');setNoticeIcon(activity?.emoji??'📋');setNotice(toSecondPerson(next.log.at(-1)?.text??''));}}
  function performWorkAction(jobId:string,action:WorkAction){
    const job=occupationJobs(getOccupation(life)).find(item=>item.id===jobId);if(!job)return;setEventSource({kind:'activity'});
    if(action==='Raise'&&job.employmentType==='full-time'){setEvent({category:'Employment',icon:'💸',title:'Request a raise',text:`How would you like to ask for a raise at ${job.employer}?`,choices:[{label:'Make a confident case',hint:'',outcome:'',workAction:{jobId,action,approach:'Charisma'}},{label:'Present your performance record',hint:'',outcome:'',workAction:{jobId,action,approach:'Intelligence'}},{label:'Pitch your value creatively',hint:'',outcome:'',workAction:{jobId,action,approach:'Creativity'}},{label:'Nevermind',hint:'Return to your job.',outcome:''}]});return;}
    if(action==='Hours'){setEvent({category:'Employment',icon:'⌛',title:'Change hours at '+job.employer,text:'How would you like to change your weekly hours?',choices:[{label:'Ask for more hours',hint:'',outcome:'',workAction:{jobId,action,direction:'more'}},{label:'Ask for fewer hours',hint:'',outcome:'',workAction:{jobId,action,direction:'fewer'}},{label:'Nevermind',hint:'',outcome:''}]});return;}
    if(action==='Resign'){setEvent({category:'Employment',icon:'👋',title:'Resign from '+job.position+'?',text:'Are you sure you want to leave '+job.employer+'?',choices:[{label:'Tender my resignation',hint:'',outcome:'',workAction:{jobId,action}},{label:'Nevermind',hint:'',outcome:''}]});return;}
    finishWorkAction(jobId,action);
  }
  function finishWorkAction(jobId:string,action:WorkAction,direction:HoursDirection='more',approach?:HiringApproach){const job=occupationJobs(getOccupation(life)).find(item=>item.id===jobId),result=job?.employmentType==='full-time'&&action==='Raise'&&approach?requestFullTimeRaise(life,jobId,approach):workAction(life,jobId,action,direction);if(result.life!==life){setLife(result.life);setDirty(true);}setNoticeTitle(action==='Work harder'?['Working harder','Putting in extra effort','A productive shift','Going the extra mile'][Math.floor(Math.random()*4)]:action==='Raise'?['Raise request','Asking for a raise','Talking about pay','Making your case'][Math.floor(Math.random()*4)]:action==='Resign'?'Resignation':['Hours request','Changing your schedule','Talking about hours','A new work schedule'][Math.floor(Math.random()*4)]);setNoticeIcon(action==='Work harder'?'💪':action==='Raise'?'💸':action==='Resign'?'👋':'⌛');setNotice(result.text);}
  function openProfile(id:string){setProfileVersion(v=>v+1);setMessengerProfile(id);setGamePage('Relationships');}
  function finishResult(){const followUp=result?.followUp;setResult(null);if(followUp){setEventSource({kind:'activity'});setEvent(followUp);}else closeModal();}
  function showJobOffer(id:string){const branch=militaryBranch(id);if(branch){const enlisted=militaryVacancy(life,branch.careerId,'enlisted'),officer=militaryVacancy(life,branch.careerId,'officer');if(!enlisted||!officer)return;setEventSource({kind:'activity'});setEvent({category:'Military career',icon:branch.emoji,title:`Join the ${branch.name}`,text:'How would you like to begin your military career?',details:[{label:'Enlisted salary',value:`${careerSalaryText(enlisted.postedSalary)} per year`},{label:'Officer salary',value:`${careerSalaryText(officer.postedSalary)} per year`}],choices:[{label:'Enlist',hint:'Begin at the lowest enlisted rank.',outcome:'',jobDecision:{id:enlisted.id,kind:'military-enlist'}},{label:'Apply as an officer',hint:'A university degree is required.',outcome:'',jobDecision:{id:officer.id,kind:'military-officer'}},{label:'Nevermind',hint:'Return to military careers.',outcome:''}]});return;}const fullTime=fullTimeVacancy(life,id);if(fullTime){setEventSource({kind:'activity'});setEvent({category:'Job application',icon:careerEmoji(fullTime),title:fullTime.title,text:'Review the position details before submitting your application.',details:[{label:'Employer',value:fullTime.employer},{label:'Salary',value:`${careerSalaryText(fullTime.postedSalary)} per year`},{label:'Education',value:fullTime.education},{label:'Experience',value:experienceRequirementText(life,fullTime)}],choices:[{label:'Apply for this position',hint:'Submit your application and attend an interview if selected.',outcome:'',jobDecision:{id,kind:'full-time-apply'}},{label:'Nevermind',hint:'Return to job listings.',outcome:''}]});return;}const offer=partTimeOffers(life).find(j=>j.id===id);if(!offer)return;if(projectedJobHours(life,offer.weeklyHours)>scheduleLimit){setNoticeTitle('Schedule full');setNoticeIcon('⏳');setNotice(busyMessage);return;}setEventSource({kind:'activity'});setEvent({category:'Job application',icon:jobEmoji(offer.id),title:`${jobEmoji(offer.id)} ${offer.title}`,text:`Employer: ${offer.title==='Babysitter'||offer.title==='Pet sitter'?'Neighborhood families':'Local '+offer.title.replace(/ worker| assistant| aide| attendant/i,'')}
Hourly wage: ${money(offer.hourlyWage)}
Weekly hours: ${offer.weeklyHours} hours`,choices:[{label:'Apply for this position',hint:'Submit your application.',outcome:'',jobDecision:{id,kind:'part-time'}},{label:'Nevermind',hint:'Return to job listings.',outcome:''}]});}
function finishJobOffer(id:string){const next=takePartTimeJob(life,id);if(next!==life){const acceptedJob=occupationJobs(getOccupation(next)).find(job=>job.id===id);setLife(next);setDirty(true);setNoticeTitle(['Application submitted',`Applying for ${acceptedJob?.position??'a job'}`,'A new job opportunity'][Math.floor(Math.random()*3)]);setNoticeIcon(jobEmoji(id));setNotice(toSecondPerson(next.log.at(-1)?.text??''));}}
  const interviewText:Record<HiringOutcome,string[]>={
   'critical-success':['You made an exceptional impression. They are eager to hire you.'],
   success:['The interview went well, and they would like to offer you the job.'],
   failure:['Your approach came across well, but they were not convinced you were the right fit.','The interview was pleasant, but another candidate was a closer match.','They appreciated your time but decided not to continue with your application.','You answered their questions, but they remained unsure about the fit.','The meeting went reasonably well, but they chose to move forward without you.'],
   'critical-failure':['The interview went poorly, and they decided not to move forward.','Your answers failed to impress the interview panel.','The conversation became awkward, and the employer ended the interview early.','They quickly decided that you were not suitable for the position.','The interview left a poor impression, and your application was rejected.'],
  };
  const interviewNarrative=(result:HiringOutcome)=>{const options=interviewText[result];return options[Math.floor(Math.random()*options.length)];};
  function jobOfferEvent(vacancy:FullTimeVacancy,salary:number,text:string,canNegotiate=true):LifeEvent{return {category:'Job offer',icon:careerEmoji(vacancy),title:'Job offer',text:`${text}\n\n${vacancy.employer} is offering you ${careerSalaryText(salary)} per year.`,choices:[{label:'Accept the offer',hint:'Start the new job.',outcome:'',jobDecision:{id:vacancy.id,kind:'accept',salary}},...(canNegotiate?[{label:'Negotiate salary',hint:'Ask for a higher salary.',outcome:'',jobDecision:{id:vacancy.id,kind:'negotiate' as const,salary}}]:[]),{label:'Decline the offer',hint:'Turn down the position.',outcome:'',jobDecision:{id:vacancy.id,kind:'decline'}}]};}
  function interviewEvent(vacancy:FullTimeVacancy):LifeEvent{return {category:'Job interview',icon:'🤝',title:'Job interview',text:`How would you like to interview for ${vacancy.title} at ${vacancy.employer}?`,choices:[{label:'Make a confident impression',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'interview',approach:'Charisma'}},{label:'Emphasize your qualifications',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'interview',approach:'Intelligence'}},{label:'Pitch what you could bring',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'interview',approach:'Creativity'}}]};}
  function negotiationEvent(vacancy:FullTimeVacancy,salary:number):LifeEvent{return {category:'Salary negotiation',icon:'💵',title:'Salary negotiation',text:`The posted salary is ${careerSalaryText(salary)} per year. How would you like to negotiate?`,choices:[{label:'Negotiate confidently',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'negotiate',approach:'Charisma',salary}},{label:'Justify your value',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'negotiate',approach:'Intelligence',salary}},{label:'Make a creative case',hint:'',outcome:'',jobDecision:{id:vacancy.id,kind:'negotiate',approach:'Creativity',salary}},{label:'Nevermind',hint:'Return to the job offer.',outcome:'',jobDecision:{id:vacancy.id,kind:'return-offer',salary}}]};}
  function finishJobDecision(decision:NonNullable<Choice['jobDecision']>){
   setNoticeReason('');
   const kind=decision.kind??'part-time';
   if(kind==='part-time'){setEvent(null);finishJobOffer(decision.id);return;}
   const vacancy=fullTimeVacancy(life,decision.id);if(!vacancy){setEvent(null);return;}
   const rejectApplication=(message:string,title='Application rejected',icon=careerEmoji(vacancy))=>{const occupation=getOccupation(life),sameYear=occupation.fullTimeApplicationAge===life.age,failed=sameYear?occupation.failedApplicationIds??[]:[],declined=sameYear?occupation.declinedOfferIds??[]:[];setLife({...life,stats:{...life.stats,Happiness:Math.max(0,life.stats.Happiness-10)},occupation:{...occupation,fullTimeApplicationAge:life.age,failedApplicationIds:[...new Set([...failed,vacancy.id])],declinedOfferIds:declined}});setDirty(true);setEvent(null);setNoticeTitle(title);setNoticeIcon(icon);setNotice(message);};
   if((kind==='military-enlist'||kind==='military-officer')&&militaryEntryBlockedReason(life,vacancy.career)){setEvent(null);setNoticeTitle('Military unavailable');setNoticeIcon(careerEmoji(vacancy));setNotice(militaryEntryBlockedReason(life,vacancy.career));return;}
   if(kind==='military-officer'&&!militaryOfficerEligible(life)){setEvent(null);setNoticeTitle('Officer application rejected');setNoticeIcon(careerEmoji(vacancy));setNotice('Your officer application was rejected because you do not have a university degree.');return;}
   if(kind==='military-enlist'||kind==='military-officer'){const path=kind==='military-officer'?'officer':'enlisted',next=acceptMilitaryJob(life,vacancy,path);setEvent(null);if(next!==life){setLife(next);setDirty(true);setNoticeTitle(path==='officer'?'Commission accepted':'Enlistment complete');setNoticeIcon(careerEmoji(vacancy));setNotice(path==='officer'?`You joined the ${vacancy.career} as a ${vacancy.title}.`:`You enlisted in the ${vacancy.career} as a ${vacancy.title}.`);}return;}
   if(kind==='full-time-apply'){const occupation=getOccupation(life),sameYear=occupation.fullTimeApplicationAge===life.age,alreadyFailed=sameYear&&occupation.failedApplicationIds?.includes(vacancy.id),alreadyDeclined=sameYear&&occupation.declinedOfferIds?.includes(vacancy.id);if(alreadyFailed){rejectApplication(`You have already been rejected by ${vacancy.employer} for the ${vacancy.title} position.`);return;}if(alreadyDeclined){setEvent(null);setNoticeTitle('Application unavailable');setNoticeIcon(careerEmoji(vacancy));setNotice(`You already declined ${vacancy.employer}'s offer for the ${vacancy.title} position this year.`);return;}const eligibility=vacancyEligibility(life,vacancy);if(!eligibility.eligible){rejectApplication(qualificationRejection(life,vacancy));return;}setEvent(interviewEvent(vacancy));return;}
   if(kind==='interview'){const result=resolveInterview(life,vacancy,decision.approach as HiringApproach),narrative=interviewNarrative(result);if(interviewSucceeded(result)){setEvent(jobOfferEvent(vacancy,vacancy.postedSalary,narrative));}else{rejectApplication(narrative,'Interview result');}return;}
   if(kind==='negotiate'&&!decision.approach){setEvent(negotiationEvent(vacancy,decision.salary??vacancy.postedSalary));return;}
   if(kind==='return-offer'){setEvent(jobOfferEvent(vacancy,decision.salary??vacancy.postedSalary,'The original offer remains available.',false));return;}
   if(kind==='negotiate'){const result=resolveSalaryNegotiation(life,vacancy,decision.approach as HiringApproach);if(result.withdrawn){rejectApplication('Your negotiation went badly, and the employer withdrew the offer.','Salary negotiation','💵');}else{const increase=result.salary-vacancy.postedSalary,percent=Math.round(increase/vacancy.postedSalary*100),text=result.outcome==='critical-success'||result.outcome==='success'?`They increased the offer by ${careerSalaryText(increase)} (${percent}%).`:result.outcome==='failure'?'They declined the increase, but the original offer remains available.':'They refused the request, but left the original offer open.';setEvent(jobOfferEvent(vacancy,result.salary,text,false));}return;}
   if(kind==='accept'){const next=acceptFullTimeJob(life,vacancy,decision.salary??vacancy.postedSalary);setEvent(null);if(next!==life){setLife(next);setDirty(true);setNoticeTitle('New job');setNoticeIcon(careerEmoji(vacancy));setNotice(`You accepted the ${vacancy.title} position at ${vacancy.employer} for ${careerSalaryText(decision.salary??vacancy.postedSalary)} per year.`);}return;}
   if(kind==='decline'){const occupation=getOccupation(life),sameYear=occupation.fullTimeApplicationAge===life.age,failed=sameYear?occupation.failedApplicationIds??[]:[],declined=sameYear?occupation.declinedOfferIds??[]:[];setLife({...life,occupation:{...occupation,fullTimeApplicationAge:life.age,failedApplicationIds:failed,declinedOfferIds:[...new Set([...declined,vacancy.id])]}});setDirty(true);setEvent(null);setNoticeTitle('Offer declined');setNoticeIcon(careerEmoji(vacancy));setNotice(`You declined ${vacancy.employer}'s offer for the ${vacancy.title} position.`);return;}
   setEvent(null);
  }
  function turnOff() { setMode('off'); closeModal(); setMenu(false); }
  function restart() { setLife(previous => restartLife(previous)); setDirty(true); setGamePage('Life'); closeModal(); }
  function powerOn() { const saved = store.lives.find(saved => saved.id === store.activeId); setLife(structuredClone(saved ?? blankLife())); setDirty(!saved); setWindows(createDesktopWindows(bounds)); setMode('login'); }
  function about() { setMenu(false); setNoticeTitle('About Life.exe');setNoticeIcon('ℹ️'); setNotice('Life.exe — Luna edition. Intranet Explorer is for careers, education, finances, activities, and other life services. My Life is your character overview and statistics monitor. Messenger is for relationships. Yearly life events appear in pop-ups. Command Prompt records your story. Saves are stored locally in this browser. The date advances once per life year; the world rules remain fixed.'); }
  const dialogTitle = detailProfileId ? 'Profile' : notice ? noticeTitle : danceOpen ? 'School dance' : result ? result.title : modal === 'schedule' ? 'Schedule' : modal === 'delete' ? 'Delete saved life' : modal === 'new' ? '🌱 New Life' : modal === 'power' ? 'Life options' : modal === 'restart' ? 'Restart current life' : modal === 'quit' ? 'End session' : event?.title ?? 'Life event';
  const dismissibleEvent=Boolean(!['Salary negotiation','Job interview'].includes(event?.category??'')&&!event?.mustChoose&&event?.choices.some(choice=>/^Nevermind\b/i.test(choice.label)));
  const singleAcknowledgePopup=Boolean(notice||result||event?.acknowledge&&!event.mustChoose||modal==='schedule'||danceOpen&&danceOutcome&&!danceOutcome.retry);
  const dismissiblePopup=Boolean(detailProfileId||dismissibleEvent||singleAcknowledgePopup||danceOpen||['new','restart','delete','power','quit'].includes(modal??''));
  function dismissPopup(){if(result){finishResult();return;}if(event?.acknowledge){choose(event.choices[0],0);return;}const nevermind=event?.choices.findIndex(choice=>/^Nevermind\b/i.test(choice.label))??-1;if(event&&nevermind>=0){choose(event.choices[nevermind],nevermind);return;}closeModal();}

  return <div className={'dark-life-app '+(mode !== 'desktop' ? 'session-screen' : '')}>
    {mode === 'desktop' ? <DarkGameShell
      life={life}
      page={gamePage}
      setPage={setGamePage}
      ageBlocked={ageBlocked}
      feedRef={feedRef}
      profileId={messengerProfile}
      profileVersion={profileVersion}
      onNewLife={showNewLife}
      onLoadLife={logOff}
      onRestartLife={()=>setModal('restart')}
      onAgeUp={ageUp}
      onSave={()=>saveCurrent(true)}
      onSchedule={()=>setModal('schedule')}
      onRelationship={relationshipAction}
      onViewProfile={setDetailProfileId}
      onSchoolAction={performSchoolAction}
      onApplyActivity={applyActivity}
      onEducationApplication={beginEducationApplication}
      onMembership={membershipAction}
      onWorkAction={performWorkAction}
      onTakeJob={showJobOffer}
      onActivity={activity}
      onNotice={message=>{const emptyResume=message==='You have no job experience.';setNoticeTitle(emptyResume?'Resume':'Life.exe');setNoticeIcon(emptyResume?'📄':'ℹ️');setNotice(message);}}
    /> : mode === 'login' ? <div className="xp-login">
      <div className="xp-login-brand"><h1>life<span>.exe</span></h1><p>{store.lives.length ? "Choose your character or start a new life." : "Start a new life to begin your story."}</p></div>
      <div className="xp-character-list"><h2>Choose your life</h2>{store.lives.map(saved => <div className="saved-character-row" key={saved.id}><button className="saved-character" onClick={() => switchCharacter(saved)}><span className="login-avatar"><PersonIcon gender={saved.family?.gender??'Male'} age={saved.age} id={saved.id}/></span><span><strong>{saved.name}</strong><small>Age {saved.age} · {displayCity(saved)}</small></span></button><button className="delete-character" aria-label={`Delete ${saved.name}\'s life`} title="Delete life" onClick={() => { setDeleteId(saved.id); setModal('delete'); }}>×</button></div>)}<button className="new-character-link" onClick={showNewLife}><Icon kind="new"/>Start a new life</button></div>
      <footer><button onClick={turnOff}>End Session</button><span>Your characters are saved on this device.</span></footer>
    </div> : <div className="xp-off"><h1>life.exe</h1><p>Your session has ended.</p><small>Your characters remain saved on this device.</small><button onClick={powerOn}>Return to title</button></div>}
    <dialog ref={modalRef} onCancel={cancelEvent=>{cancelEvent.preventDefault();if(dismissiblePopup)dismissPopup();}} className={`classic-window event-dialog ${modal === 'power' ? 'power-dialog' : ''} ${modal === 'new' ? 'character-creator-dialog' : ''} ${event||result||notice||detailProfileId||modal==='restart'||modal==='schedule'||danceOpen&&danceOutcome&&!danceOutcome.retry ? 'life-event-dialog centered-popup-dialog' : ''} ${detailProfileId?'detailed-profile-dialog':''} ${event?.details?'job-detail-dialog':''} ${modal==='restart'?'restart-dialog':''} ${dismissiblePopup?'dismissible-popup-dialog':''}`} aria-label={dialogTitle}>
      {dismissiblePopup&&<button className="dismiss-popup-control" onClick={dismissPopup} aria-label="Close" title="Close">×</button>}
      <TitleBar title={dialogTitle} icon={modal === 'power' || modal === 'quit' ? 'power' : modal === 'restart' ? 'restart' : modal === 'new' ? 'new' : 'document'}/>
      {detailProfileId?<div className="modal-content"><ConfirmationProfile life={life} id={detailProfileId} flat onViewProfile={setDetailProfileId}/></div>:notice ? <>
        <div className="modal-content"><div className="information-content centered-popup-copy"><h2>{popupHeading(noticeIcon,noticeTitle)}</h2><p style={{whiteSpace:'pre-line'}}>{notice}</p></div>{noticeReason&&<dl className="event-detail-list"><div><dt>Reason</dt><dd>{noticeReason}</dd></div></dl>}{noticeMeter&&<div className="result-reaction"><strong>{noticeMeter.label}</strong><div className="result-reaction-track" role="progressbar" aria-label={noticeMeter.label} aria-valuenow={noticeMeter.value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${noticeMeter.value}%`,background:barColor(noticeMeter.value)}}/></div></div>}</div>
      </> : modal === 'schedule' ? <SchedulePanel life={life} onClose={closeModal} onNavigate={page=>{closeModal();setGamePage(page==='Work'?'Careers':'Education');}}/> : danceOpen ? <SchoolDancePanel life={life} outcome={danceOutcome} onResolve={resolveDance} onRetry={()=>setDanceOutcome(null)} onClose={closeModal}/> : result ? <><div className="modal-content"><div className="popup-message centered-popup-copy"><h2>{popupHeading(result.icon,result.title)}</h2><p className="event-description">{result.text}</p></div>{result.meter && <div className="result-reaction"><strong>{result.meter.label}</strong><div className="result-reaction-track" role="progressbar" aria-label={result.meter.label} aria-valuenow={result.meter.value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${result.meter.value}%`,background:barColor(result.meter.value)}}/></div></div>}{result.bars?.map(bar=><div className="result-reaction" key={bar.label}><strong>{bar.label}</strong><div className="result-reaction-track" role="progressbar" aria-label={bar.label} aria-valuenow={bar.value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${bar.value}%`,background:barColor(bar.value)}}/></div></div>)}</div></> : modal === 'delete' ? <>
        <div className="modal-content"><h2>Delete {deleteTarget?.name}'s life?</h2><p>This permanently deletes this saved life from this device. This cannot be undone.</p></div><div className="dialog-actions"><button className="classic-button" onClick={deleteCharacter} disabled={!deleteTarget}>Delete life</button></div>
      </> : modal === 'power' ? <>
        <div className="power-content"><h2>Life options</h2><div className="power-options"><button onClick={() => saveCurrent(true)}><Icon kind="save"/><span>Save Life</span></button><button onClick={() => dirty ? setModal('quit') : turnOff()}><Icon kind="logoff"/><span>End Session</span></button><button onClick={() => setModal('restart')}><Icon kind="restart"/><span>Restart Life</span></button></div><p>{dirty ? 'You have unsaved changes.' : 'Your current life is saved.'}</p></div>
      </> : modal === 'quit' ? <>
        <div className="modal-content"><h2>End without saving?</h2><p>Unsaved progress in this session will be lost. Your last saved life will stay available.</p></div><div className="dialog-actions"><button className="classic-button" onClick={() => { if (saveCurrent()) turnOff(); }}>Save and end</button><button className="classic-button" onClick={turnOff}>End Session</button></div>
      </> : modal === 'restart' ? <>
        <div className="modal-content centered-popup-copy restart-popup-copy"><h2>🔁 Restart current life</h2><p>Restart {life.name}'s life?</p><p>Return to age 0 with the same name and birthplace. Current attributes and life history will reset.</p></div><div className="dialog-actions restart-dialog-actions"><button className="classic-button" onClick={restart}>Restart life</button></div>
      </> : modal === 'new' ? <form className="character-creator-form" onSubmit={startLife}>
        <div className="modal-content character-creator-grid">
          <section className="character-creator-portrait" aria-label="Character portrait"><PersonIcon gender={draftGender} age={23}/></section>
          <section className="character-creator-details" aria-label="Character details"><label htmlFor="character-first-name">First name</label><input id="character-first-name" value={draftFirstName} onChange={e=>setDraftFirstName(e.target.value)} maxLength={48} autoComplete="given-name" required/><label htmlFor="character-last-name">Last name</label><input id="character-last-name" value={draftLastName} onChange={e=>setDraftLastName(e.target.value)} maxLength={48} autoComplete="family-name" required/><label htmlFor="character-gender">Gender</label><select id="character-gender" value={draftGender} onChange={e=>setDraftGender(e.target.value as 'Female'|'Male')}><option>Female</option><option>Male</option></select><label htmlFor="character-sexuality">Sexuality</label><select id="character-sexuality" value={draftSexuality} onChange={e=>setDraftSexuality(e.target.value as Sexuality)}>{(['Straight','Bisexual','Gay'] as const).map(value=><option key={value}>{value}</option>)}</select><label htmlFor="character-country">Country</label><select id="character-country" value={draftCountry} onChange={e=>setDraftCountry(e.target.value)}><option>United States</option></select><label htmlFor="character-city">City</label><select id="character-city" value={draftCity} onChange={e=>setDraftCity(e.target.value)}>{cityOptions.map(city=><option key={city.id} value={city.id}>{city.name}</option>)}</select></section>
          <section className="character-creator-stats" aria-label="Starting attributes"><h3>Primary</h3>{startingStatKeys.map(stat=>{const value=draftStats[stat],meta=startingStatMeta[stat];return <label className="character-stat-control" key={stat} htmlFor={'character-stat-'+stat.toLowerCase()}><span><span>{meta.emoji} {meta.label}</span><strong>{value}%</strong></span><input id={'character-stat-'+stat.toLowerCase()} type="range" min="0" max="100" value={value} style={{'--stat-value':value+'%','--stat-color':value<=10?'#c84332':value<=25?'#e58d26':'#73ac3c'} as CSSProperties} onChange={e=>setDraftStats(previous=>({...previous,[stat]:Number(e.target.value)}))}/></label>})}<h3>Secondary</h3>{startingSecondaryKeys.map(stat=>{const value=draftSecondaryStats[stat],meta=startingSecondaryMeta[stat];return <label className="character-stat-control" key={stat} htmlFor={'character-stat-'+stat.toLowerCase()}><span><span>{meta.emoji} {meta.label}</span><strong>{value}%</strong></span><input id={'character-stat-'+stat.toLowerCase()} type="range" min="0" max="100" value={value} style={{'--stat-value':value+'%','--stat-color':value<=10?'#c84332':value<=25?'#e58d26':'#73ac3c'} as CSSProperties} onChange={e=>setDraftSecondaryStats(previous=>({...previous,[stat]:Number(e.target.value)}))}/></label>})}</section>
        </div><div className="dialog-actions"><button className="classic-button character-start-button" type="submit">Start Life</button><button className="classic-button" type="button" onClick={randomizeCharacter}>Randomize</button></div>
      </form> : event && <div className="modal-content"><div className="popup-message event-popup-message"><div className="event-popup-copy"><h2>{popupHeading(eventEmoji(event),event.title)}</h2><p className="event-description" style={{whiteSpace:'pre-line'}}>{event.text}</p></div></div>{event.details&&<dl className="event-detail-list">{event.details.map(detail=><div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl>}{event.meters?.map(meter=><div className="result-reaction" key={meter.name}><strong>{meter.name}</strong><div className="result-reaction-track" role="progressbar" aria-label={meter.name} aria-valuenow={meter.value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${meter.value}%`,background:barColor(meter.value)}}/></div></div>)}{event.profileId && <ConfirmationProfile life={life} id={event.profileId} flat onViewProfile={setDetailProfileId}/>}{event.majorSelect&&<label className="university-major-select"><span>Major</span><select value={universityMajor} onChange={e=>setUniversityMajor(e.target.value as typeof universityMajor)}>{majors.map(major=><option key={major.id} value={major.id}>{major.name}</option>)}</select></label>}{event.acknowledge&&!event.mustChoose?null:<section className="event-choices" aria-label={event.mustChoose?'Continue':'What will you do?'}>{!event.mustChoose&&!/^What will you do\b/i.test(event.text)&&<h3>What will you do?</h3>}{event.choices.map((choice,index)=>({choice,index})).filter(({choice})=>choice.showInList||!/^Nevermind\b/i.test(choice.label)).map(({choice,index})=><button className="classic-button choice-button" key={choice.label} disabled={choice.disabled} onClick={()=>choose(choice,index)}><strong>{choice.label}</strong></button>)}</section>}</div>}
    </dialog>
  </div>;
}
