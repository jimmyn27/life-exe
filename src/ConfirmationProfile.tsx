import {characters,relationshipRoleLabel} from './relationships';
import {PersonIcon} from './ClassicUI';
import {Meter} from './OccupationViews';
import {schoolActivities,schoolActivityName} from './schoolActivities';
import type {Life} from './saves';

export default function ConfirmationProfile({life,id,flat=false,onViewProfile}:{life:Life;id:string;flat?:boolean;onViewProfile?:(id:string)=>void}){
 const people=characters(life),p=[...people.personal,...people.school,...people.work].find(person=>person.id===id);
 if(!p)return null;
 const relationship=p.status==='dating'?(p.gender==='Female'?'Girlfriend':'Boyfriend'):relationshipRoleLabel(p);
 const spouse=p.parent&&life.family?.parents.length===2?life.family.parents.find(parent=>parent.id!==p.id):undefined;
 const relationshipStatus=spouse?<>Married to <button className="profile-link" onClick={()=>onViewProfile?.(spouse.id)}>{spouse.name}</button></>:p.status==='dating'?`Dating ${life.name}`:'Single';
 const details=<dl><div><dt>Relationship</dt><dd>{relationship}</dd></div><div><dt>Gender</dt><dd>{p.gender}</dd></div><div><dt>Age</dt><dd>{p.age}</dd></div>{p.age>=12&&<div><dt>Sexuality</dt><dd>{p.sexuality}</dd></div>}{p.age>=10&&<div><dt>Relationship Status</dt><dd>{relationshipStatus}</dd></div>}<div><dt>Education</dt><dd>{p.education}</dd></div>{p.age>=18&&<div><dt>Occupation</dt><dd>{p.occupation}</dd></div>}{p.age>=10&&p.extracurriculars!==undefined&&<div><dt>Extracurriculars</dt><dd>{p.extracurriculars.length?p.extracurriculars.map(id=>{const activity=schoolActivities.find(item=>item.id===id);return activity?schoolActivityName(activity,p.gender):id;}).join(', '):'None'}</dd></div>}</dl>;
 const stats=Object.entries(p.stats).map(([name,value])=><Meter key={name} name={name==='Appearance'?'Attractiveness':name} value={value}/>);
 if(flat)return <section className="detailed-profile-popup"><header><PersonIcon gender={p.gender} age={p.age} id={life.id+':'+p.id} relationship={p.strength}/><h2>{p.name}</h2></header><div className="detailed-profile-list">{details}{stats}</div></section>;
 return <section className="confirmation-profile"><div className="contact-heading"><PersonIcon gender={p.gender} age={p.age} id={life.id+':'+p.id} relationship={p.strength}/><h3>{p.name}</h3></div><fieldset className="contact-profile"><legend>Character details</legend>{details}</fieldset><Meter name="Relationship" value={p.strength}/><fieldset><legend>Character statistics</legend>{stats}</fieldset></section>;
}
