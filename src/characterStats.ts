import type {Stats,PlayerHiddenStats,NpcHiddenStats} from './data.ts';

const clamp=(value:number)=>Math.max(0,Math.min(100,Math.round(value)));
const sample=(seed:string,label:string)=>{
 let state=2166136261;
 for(const char of seed+':'+label)state=Math.imul(state^char.charCodeAt(0),16777619);
 state^=state<<13;state^=state>>>17;state^=state<<5;
 return (state>>>0)/4294967296;
};
const spread=(seed:string,label:string,center:number,width:number)=>clamp(center+(sample(seed,label)-.5)*width);

export const initialPlayerHiddenStats:PlayerHiddenStats={Athleticism:72,Charisma:65,Creativity:58,Discipline:62,Fertility:55,Karma:50};

export function createPlayerHiddenStats(seed:string,stats:Stats):PlayerHiddenStats{
 return {
  Athleticism:spread(seed,'athleticism',stats.Health*.7,35),
  Charisma:spread(seed,'charisma',stats.Appearance*.55+stats.Happiness*.2,45),
  Creativity:spread(seed,'creativity',55,70),
  Discipline:spread(seed,'discipline',stats.Intelligence*.5,55),
  Fertility:spread(seed,'fertility',55,70),
  Karma:50
 };
}

export function createNpcHiddenStats(seed:string,stats:Stats):NpcHiddenStats{
 return {
  Athleticism:spread(seed,'athleticism',stats.Health*.7,35),
  Charisma:spread(seed,'charisma',stats.Appearance*.55+stats.Happiness*.2,45),
  Creativity:spread(seed,'creativity',55,70),
  Discipline:spread(seed,'discipline',stats.Intelligence*.5,55),
  Fertility:spread(seed,'fertility',55,70),
  Craziness:spread(seed,'craziness',50,100)
 };
}

export const playerHiddenStats=(life:{id:string;stats:Stats;hiddenStats?:PlayerHiddenStats}):PlayerHiddenStats=>life.hiddenStats??createPlayerHiddenStats(life.id,life.stats);
export const roleStat=(id:string,role:'strictness'|'professionalism'|'coolness')=>spread(id,role,50,100);
