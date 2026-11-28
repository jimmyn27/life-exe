import type {Life} from './saves.ts';

export function memoryAges(life:Pick<Life,'age'>):number[]{
 const current=Math.max(0,Math.floor(life.age));
 return Array.from({length:current+1},(_,age)=>current-age);
}
