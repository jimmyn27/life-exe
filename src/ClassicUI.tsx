import type { ReactNode } from 'react';

type IconKind = 'document' | 'web' | 'assets' | 'new' | 'start' | 'save' | 'power' | 'restart' | 'logoff';
export function Icon({ kind, className = '' }: { kind: IconKind; className?: string }) {
  const shapes: Record<IconKind, ReactNode> = {
    document: <><path fill="url(#silver)" stroke="#6884a0" d="M6 2h15l6 6v22H6z"/><path fill="#c3d8ee" d="M21 2v7h6"/><path stroke="#537997" strokeWidth="1.4" d="M10 13h13m-13 4h13m-13 4h13m-13 4h9"/></>,
    web: <><circle cx="16" cy="16" r="12" fill="url(#blue)" stroke="#1270bc"/><path fill="none" stroke="#a0dfff" strokeWidth="1.2" d="M4 16h24M16 4c-10 8-10 16 0 24M16 4c10 8 10 16 0 24M7 9c5 4 13 4 18 0M7 23c5-4 13-4 18 0"/><ellipse cx="16" cy="16" rx="17" ry="6" fill="none" stroke="#f2c44b" strokeWidth="2.5" transform="rotate(-35 16 16)"/></>,
    assets: <><path fill="#bd7861" stroke="#9b523d" d="m1 14 15-12 15 12-3 2-12-9-12 9z"/><path fill="url(#silver)" stroke="#728c9b" d="M5 14h22v16H5z"/><path fill="#9bbfd7" d="M8 17h5v6H8zm11 0h5v6h-5z"/><path fill="#986f4f" d="M14 20h4v10h-4z"/></>,
    new: <><path fill="#fff" stroke="#829aad" d="M6 2h15l6 6v22H6z"/><path fill="url(#green)" stroke="#467a2f" d="M13 11h6v6h6v6h-6v6h-6v-6H7v-6h6z"/></>,
    start: <g transform="rotate(10 16 16)"><path fill="#e95a32" d="M2 3h13v12H2z"/><path fill="#79b537" d="M17 3h13v12H17z"/><path fill="#458fd9" d="M2 17h13v12H2z"/><path fill="#f7cd40" d="M17 17h13v12H17z"/></g>,
    save: <><rect x="3" y="2" width="26" height="28" rx="2" fill="url(#blue)" stroke="#174c9a"/><path fill="#dbeaf7" d="M8 3h17v9H8zM8 18h17v11H8z"/><path fill="#4576a0" d="M20 4h3v6h-3z"/><path stroke="#a6b9c9" d="M11 22h11m-11 4h11"/></>,
    power: <><rect x="2" y="2" width="28" height="28" rx="5" fill="url(#red)" stroke="#933f29"/><path fill="none" stroke="#fff" strokeWidth="2.7" d="M16 6v11M11 10a9 9 0 1 0 10 0"/></>,
    restart: <><rect x="2" y="2" width="28" height="28" rx="5" fill="url(#green)" stroke="#47842c"/><path fill="none" stroke="#fff" strokeWidth="2.4" d="M24 15a8 8 0 1 1-3-6"/><path fill="#fff" d="m19 5 7 5-8 1z"/></>,
    logoff: <><rect x="2" y="2" width="28" height="28" rx="5" fill="url(#gold)" stroke="#b39121"/><path fill="none" stroke="#fff" strokeWidth="2" d="M21 5h-8v12h8zM16 12v2"/><path fill="#fff" d="m5 24 0-8 5 0 0-3 7 7-7 7v-3z"/></>,
  };
  return <svg className={`pixel-icon xp-icon ${className}`} viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="blue" x2=".3" y2="1"><stop stopColor="#a6e5ff"/><stop offset=".45" stopColor="#40a9e9"/><stop offset="1" stopColor="#1268be"/></linearGradient><linearGradient id="silver" x2=".8" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#b1c5d9"/></linearGradient><linearGradient id="gold" x2=".7" y2="1"><stop stopColor="#fff39d"/><stop offset="1" stopColor="#e3b638"/></linearGradient><linearGradient id="green" x2=".3" y2="1"><stop stopColor="#d1f8a0"/><stop offset=".5" stopColor="#88c448"/><stop offset="1" stopColor="#419331"/></linearGradient><linearGradient id="red" x2=".3" y2="1"><stop stopColor="#ffbca0"/><stop offset=".5" stopColor="#e77745"/><stop offset="1" stopColor="#c84227"/></linearGradient></defs>{shapes[kind]}</svg>;
}
export function TitleBar({title,icon}:{title:string;icon:IconKind}) {
  return <header className="title-bar"><Icon kind={icon}/><span className="window-title">{title}</span></header>;
}

export function PersonIcon({gender,age=23}:{gender:string;age?:number;appearance?:unknown;id?:string;relationship?:number;expression?:string}) {
  const female=gender==='Female';
  const portrait=age<=2?'👶':age<=12?(female?'👧':'👦'):age<=22?(female?'👩':'🧑'):age<=67?(female?'👩':'👨'):(female?'👵':'👴');
  return <span className="pixel-icon xp-icon messenger-person-icon portrait-placeholder" role="img" aria-label={`${age}-year-old ${gender.toLowerCase()} portrait`}>{portrait}</span>;
}
