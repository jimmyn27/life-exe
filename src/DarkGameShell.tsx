import {useEffect,useMemo,useState,type RefObject} from 'react';
import {PersonIcon} from './ClassicUI';
import {IntranetExplorer,Messenger,type WebPage} from './Programs';
import {barColor} from './statBars';
import {playerHiddenStats} from './characterStats';
import {money} from './money';
import type {Life} from './saves';
import type {RelationshipAction} from './relationships';
import type {SchoolAction} from './occupation';
import type {MembershipAction} from './schoolCommitments';
import type {WorkAction} from './partTimeWork';
import type {PostsecondaryType} from './data';
import {memoryAges} from './memoryTimeline';

export type GamePage =
  | 'Life' | 'Education' | 'Careers' | 'Relationships' | 'Dating'
  | 'Finance' | 'Investments' | 'Properties' | 'Garage'
  | 'Doctor' | 'Psychiatrist'
  | 'Activities' | 'Shopping' | 'Travel' | 'Social Media';

type Props = {
  life:Life;
  page:GamePage;
  setPage:(page:GamePage)=>void;
  ageBlocked:boolean;
  feedRef:RefObject<HTMLDivElement|null>;
  profileId?:string|null;
  profileVersion?:number;
  onNewLife:()=>void;
  onLoadLife:()=>void;
  onRestartLife:()=>void;
  onAgeUp:()=>void;
  onSave:()=>void;
  onSchedule:()=>void;
  onRelationship:(id:string,action:RelationshipAction)=>void;
  onViewProfile:(id:string)=>void;
  onSchoolAction:(action:SchoolAction)=>void;
  onApplyActivity:(id:string)=>void;
  onEducationApplication:(programType:PostsecondaryType)=>void;
  onMembership:(id:string,action:MembershipAction,hours?:number)=>void;
  onWorkAction:(id:string,action:WorkAction)=>void;
  onTakeJob:(id:string)=>void;
  onActivity:(id:'book'|'walk')=>void;
  onNotice:(text:string)=>void;
};

type NavItem={page:GamePage;label:string;icon:string;minAge?:number;implemented?:boolean};
const groups:Array<{label:string;items:NavItem[]}> = [
  {label:'MY LIFE',items:[{page:'Life',label:'Memories',icon:'💭'}]},
  {label:'FUTURE',items:[{page:'Education',label:'Education',icon:'🎓'},{page:'Careers',label:'Careers',icon:'💼',minAge:16}]},
  {label:'PEOPLE',items:[{page:'Relationships',label:'Relationships',icon:'👥'},{page:'Dating',label:'Dating',icon:'❤️',implemented:false},{page:'Social Media',label:'Social Media',icon:'📱',minAge:16,implemented:false}]},
  {label:'ASSETS',items:[{page:'Finance',label:'Finance',icon:'💰'},{page:'Investments',label:'Investments',icon:'📊',minAge:18,implemented:false},{page:'Properties',label:'Properties',icon:'🏠',minAge:18,implemented:false},{page:'Garage',label:'Garage',icon:'🚗',minAge:18,implemented:false}]},
  {label:'HEALTH',items:[{page:'Doctor',label:'Doctor',icon:'👨‍⚕️',implemented:false},{page:'Psychiatrist',label:'Psychiatrist',icon:'🧠',implemented:false}]},
  {label:'LIFESTYLE',items:[{page:'Activities',label:'Activities',icon:'🎮'},{page:'Shopping',label:'Shopping',icon:'🛍️',implemented:false},{page:'Travel',label:'Travel',icon:'✈️',minAge:18,implemented:false}]},
];
const navItems=groups.flatMap(group=>group.items);

const portalPages:Partial<Record<GamePage,WebPage>> = {
  Education:'Education',
  Careers:'Careers',
  Dating:'Dating',
  Finance:'Finance',
  Properties:'Real Estate',
  Activities:'Recreation & Leisure',
  Shopping:'Shopping',
  Travel:'Travel',
  'Social Media':'Social Media',
};

const placeholders:Partial<Record<GamePage,{icon:string;description:string}>> = {
  Investments:{icon:'📊',description:'Your investments will appear here once the investing system is added.'},
  Garage:{icon:'🚗',description:'Your vehicles will appear here once the garage system is added.'},
  Doctor:{icon:'👨‍⚕️',description:'Doctor visits and medical care will be available here.'},
  Psychiatrist:{icon:'🧠',description:'Mental-health appointments will be available here.'},
};

const pageDetails:Record<GamePage,{title:string;subtitle:string}> = {
  Life:{title:'Memories',subtitle:'A record of your journey so far.'},
  Education:{title:'Education',subtitle:'Your schooling and qualifications.'},
  Careers:{title:'Careers',subtitle:'Find work and manage your career.'},
  Relationships:{title:'Relationships',subtitle:'Family, friends, and the people in your life.'},
  Dating:{title:'Dating',subtitle:'Meet people and explore romantic relationships.'},
  Finance:{title:'Finance',subtitle:'Manage your money and financial obligations.'},
  Investments:{title:'Investments',subtitle:'Build and manage your investment portfolio.'},
  Properties:{title:'Properties',subtitle:'View and manage your real estate.'},
  Garage:{title:'Garage',subtitle:'View and manage your vehicles.'},
  Doctor:{title:'Doctor',subtitle:'Manage your health and medical care.'},
  Psychiatrist:{title:'Psychiatrist',subtitle:'Manage your mental health and wellbeing.'},
  Activities:{title:'Activities',subtitle:'Spend your free time doing something enjoyable.'},
  Shopping:{title:'Shopping',subtitle:'Browse products and make purchases.'},
  Travel:{title:'Travel',subtitle:'Explore destinations around the world.'},
  'Social Media':{title:'Social Media',subtitle:'Build and manage your online presence.'},
};

export default function DarkGameShell(props:Props){
  const {life,page,setPage}=props;
  const [portalVersion,setPortalVersion]=useState(0);
  const [sectionHeading,setSectionHeading]=useState<{title:string;subtitle:string}|null>(null);
  const [relationshipBack,setRelationshipBack]=useState(false);
  const pageAvailable=(item:NavItem)=>item.implemented!==false&&life.age>=(item.minAge??0);
  useEffect(()=>{setPortalVersion(value=>value+1);setSectionHeading(null);setRelationshipBack(false);},[page]);
  useEffect(()=>{const current=navItems.find(item=>item.page===page);if(current&&!pageAvailable(current))setPage('Life');},[life.age,page,setPage]);
  useEffect(()=>{
    if(page!=='Life')return;
    const frame=requestAnimationFrame(()=>{const feed=props.feedRef.current;if(feed)feed.scrollTop=0;});
    return ()=>cancelAnimationFrame(frame);
  },[page,life.log,props.feedRef]);
  const ages=useMemo(()=>memoryAges(life),[life.age]);
  const happinessIcon=life.stats.Happiness>=81?'😃':life.stats.Happiness>=61?'🙂':life.stats.Happiness>=41?'😐':life.stats.Happiness>=21?'🙁':'😭';
  const stats=[
    ['Health','❤️',life.stats.Health],
    ['Happiness',happinessIcon,life.stats.Happiness],
    ['Intelligence','🧠',life.stats.Intelligence],
    ['Appearance','✨',life.stats.Appearance],
  ] as const;
  const secondary=playerHiddenStats(life);
  const secondaryStats=[
    ['Athleticism','🏃',secondary.Athleticism],
    ['Charisma','🗣️',secondary.Charisma],
    ['Creativity','🎨',secondary.Creativity],
    ['Discipline','🎯',secondary.Discipline],
  ] as const;
  const webPage=portalPages[page];
  const placeholder=placeholders[page];
  const showPanelBack=Boolean(sectionHeading)||(page==='Relationships'&&relationshipBack);
  const goBack=()=>window.dispatchEvent(new CustomEvent('life-back',{detail:page==='Relationships'?'Messenger':'Web'}));
  const selectPage=(next:GamePage)=>{const item=navItems.find(candidate=>candidate.page===next);if(item&&!pageAvailable(item))return;if(next===page){setSectionHeading(null);setRelationshipBack(false);if(portalPages[next])setPortalVersion(value=>value+1);if(next==='Relationships')window.dispatchEvent(new CustomEvent('life-reset',{detail:'Messenger'}));}setPage(next);};

  const portal=webPage?<IntranetExplorer
    life={life}
    requestedPage={{page:webPage,version:portalVersion}}
    onWorkAction={props.onWorkAction}
    onOpenLife={()=>setPage('Life')}
    onTakeJob={props.onTakeJob}
    onSchedule={props.onSchedule}
    onMembership={props.onMembership}
    onAction={props.onRelationship}
    onViewProfile={props.onViewProfile}
    onActivity={props.onActivity}
    onNotice={props.onNotice}
    onSave={props.onSave}
    onSchoolAction={props.onSchoolAction}
    onApplyActivity={props.onApplyActivity}
    onEducationApplication={props.onEducationApplication}
    onSectionChange={setSectionHeading}
  />:null;

  return <div className="dark-game-shell">
    <aside className="dark-sidebar">
      <div className="life-management" aria-label="Life controls">
        <button onClick={props.onNewLife}><span>⏏️</span><small>New Life</small></button>
        <button onClick={props.onSave}><span>⏸️</span><small>Save Life</small></button>
        <button onClick={props.onLoadLife}><span>⏮️</span><small>Load Life</small></button>
        <button onClick={props.onRestartLife}><span>🔁</span><small>Restart Life</small></button>
      </div>
      <section className="dark-character">
        <PersonIcon gender={life.family?.gender??'Male'} age={life.age} id={life.id}/>
        <strong>{life.name}</strong>
        <small>Age {life.age}</small>
      </section>
      <nav className="dark-navigation" aria-label="Game sections">
        {groups.map(group=><section key={group.label}>
          <h2>{group.label}</h2>
          {group.items.map(item=>{const available=pageAvailable(item),reason=life.age<(item.minAge??0)?`Available at age ${item.minAge}`:'Coming soon';return <button key={item.page} className={page===item.page?'selected':''} disabled={!available} title={available?undefined:reason} onClick={()=>selectPage(item.page)}>
            <span aria-hidden="true">{item.icon}</span><strong>{item.label}</strong>
          </button>;})}
        </section>)}
      </nav>
    </aside>

    <section className="dark-main">
      <header className="dark-topbar">
        <button className="dark-brand" onClick={()=>setPage('Life')}><span>LIFE</span><b>.EXE</b></button>
        <div className="dark-balance"><span aria-hidden="true">💵</span><strong>{money(life.balance)}</strong><small>Bank Balance</small></div>
      </header>

      <main className="dark-page">
        <header className="dark-page-title"><h1>{page==='Relationships'&&relationshipBack?'Profile':(sectionHeading??pageDetails[page]).title}</h1></header>
        {page==='Life'?<div className="dark-life-record" ref={props.feedRef}>
            {ages.map(age=>{const entries=life.log.filter(entry=>entry.age===age);return <section className="dark-life-year" key={age}>
              <h2>Age {age}</h2>
              {entries.map((entry,index)=><p key={index} style={{whiteSpace:'pre-line'}}>{entry.text}</p>)}
            </section>;})}
          </div>:page==='Relationships'?<section className="dark-panel-shell">
          {showPanelBack&&<button className="dark-panel-back" onClick={goBack} aria-label="Go back" title="Go back">◀</button>}
          <section className="dark-program dark-relationships"><Messenger life={life} profileId={props.profileId} profileVersion={props.profileVersion} onAction={props.onRelationship} onViewProfile={props.onViewProfile} onOpenLife={()=>setPage('Life')} onBackStateChange={setRelationshipBack}/></section>
        </section>:placeholder?<section className="dark-placeholder">
          <span aria-hidden="true">{placeholder.icon}</span><p>{placeholder.description}</p>
        </section>:<section className="dark-panel-shell">{showPanelBack&&<button className="dark-panel-back" onClick={goBack} aria-label="Go back" title="Go back">◀</button>}<section className="dark-program">{portal}</section></section>}
      </main>

      <button className="dark-age-up" disabled={props.ageBlocked} onClick={props.onAgeUp}>
        <span aria-hidden="true">+</span><strong>AGE UP</strong><small>{life.pendingEvent?'Decision required':'Move to age '+(life.age+1)}</small>
      </button>
    </section>

    <aside className="dark-statistics" aria-label="Character statistics">
      <h2><span aria-hidden="true">📊</span> Attributes</h2>
      <h3 className="dark-stat-section-title dark-primary-stat-title">Primary</h3>
      <div className="dark-stat-list">{stats.map(([name,icon,value])=><div className="dark-stat" key={name}>
        <span className="dark-stat-icon" aria-hidden="true">{icon}</span>
        <span className="dark-stat-label">{name}</span>
        <b>{Math.round(value)}%</b>
        <span className="dark-stat-track" role="progressbar" aria-label={name} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
          <span style={{width:value+'%',background:barColor(value)}}/>
        </span>
      </div>)}</div>
      <h3 className="dark-stat-section-title">Secondary</h3>
      <div className="dark-stat-list dark-secondary-stat-list">{secondaryStats.map(([name,icon,value])=><div className="dark-stat" key={name}>
        <span className="dark-stat-icon" aria-hidden="true">{icon}</span>
        <span className="dark-stat-label">{name}</span>
        <b>{Math.round(value)}%</b>
        <span className="dark-stat-track" role="progressbar" aria-label={name} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
          <span style={{width:value+'%',background:barColor(value)}}/>
        </span>
      </div>)}</div>
    </aside>
  </div>;
}
