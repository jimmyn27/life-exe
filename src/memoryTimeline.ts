import type {Life} from './saves.ts';

export function memoryAges(life:Pick<Life,'age'>):number[]{
 const current=Math.max(0,Math.floor(life.age));
 return Array.from({length:current+1},(_,age)=>current-age);
}

export function memoryYears({age,log}:Pick<Life,'age'|'log'>){
 const years=memoryAges({age}).map(age=>({age,entries:[] as Life['log']}));
 for(const entry of log)years[years.length-1-entry.age]?.entries.push(entry);
 return years;
}
