import {barColor} from './statBars';

export function Meter({name,value}:{name:string;value:number}){return <div className="occupation-meter"><div><span>{name}</span></div><div className="relationship-meter" role="progressbar" aria-label={name} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${value}%`,background:barColor(value)}}/></div></div>;}


