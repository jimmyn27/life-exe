import {seededRandom} from './family.ts';
import {attractedTo} from './preferences.ts';
import type {Person,RelationshipAction} from './relationships';
import type {Life} from './saves';
import {playerHiddenStats} from './characterStats.ts';
export function romanceOutcome(life:Life,person:Person,action:RelationshipAction){
 const random=seededRandom(`${life.id}:${person.id}:${life.age}:${action}:${life.log.length}:romance`);
 const compatible=attractedTo(life.sexuality??'Straight',life.family?.gender??'Male',person.gender)&&attractedTo(person.sexuality,person.gender,life.family?.gender??'Male');
 const alreadyDating=Object.entries(life.relationships??{}).some(([id,r])=>id!==person.id && r.status==='dating');
 const rational=action==='Make love'?person.strength/100:Math.min(.95,.05+life.stats.Appearance*.003+playerHiddenStats(life).Charisma*.0015+person.strength*.003)*(alreadyDating?.4:1);
 const crazyWeight=person.hiddenStats.Craziness*.0035,chance=rational*(1-crazyWeight)+random()*crazyWeight;
 const accepted=compatible && random()<chance;
 return {accepted,compatible,yourEnjoyment:Math.round(random()*70+person.strength*.3),theirEnjoyment:Math.round(random()*70+person.strength*.3)};
}
