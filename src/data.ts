export type Stats = { Health: number; Happiness: number; Appearance: number; Intelligence: number };
export type BaseHiddenStats = { Athleticism:number; Charisma:number; Creativity:number; Discipline:number; Fertility:number };
export type PlayerHiddenStats = BaseHiddenStats & { Karma:number };
export type NpcHiddenStats = BaseHiddenStats & { Craziness:number };
export type StatEffect = Partial<Stats & BaseHiddenStats>;
export type Entry = { age: number; tag: string; text: string };
export type FamilyRelationshipEffect = { parents?: number; siblings?: number };
export type PostsecondaryType='university'|'community-college';
export type UniversityDecisionKind='open-application'|'submit-application'|'back-to-plans'|'cancel-application'|'look-for-job'|'time-off'|'pay-cash'|'scholarship'|'parents'|'student-loan';
export type Choice = { label: string; hint: string; disabled?: boolean; showInList?:boolean; outcome: string; effect?: StatEffect; familyEffect?: FamilyRelationshipEffect; jobDecision?:{id:string;kind?:'part-time'|'full-time-apply'|'military-enlist'|'military-officer'|'interview'|'negotiate'|'return-offer'|'accept'|'decline';approach?:import('./careerHiring').HiringApproach;salary?:number}; friendshipDecision?:{id:string;salvage:boolean}; relationshipResponse?:{id:string;accept:boolean}; safeSexDecision?:{choice:'condom'|'unprotected'|'withdrawal'|'cancel'}; aftermathDecision?:{id:string;choice:import('./socialInteractions').AftermathChoice}; membershipAction?:{id:string;action:import('./schoolCommitments').MembershipAction}; schoolActivityDecision?:{id:string}; workAction?:{jobId:string;action:import('./partTimeWork').WorkAction;direction?:import('./partTimeWork').HoursDirection;approach?:import('./careerHiring').HiringApproach}; universityDecision?:{kind:UniversityDecisionKind;majorId?:string;programType?:PostsecondaryType}; schoolAction?: import('./occupation').SchoolAction; schoolEffect?: { grades?: number; popularity?: number }; relationship?: { id: string; action: import('./relationships').RelationshipAction; giftId?: string;invited?:boolean;approach?:import('./socialInteractions').SocialApproach } };
export type LifeEvent = { majorSelect?:boolean; acknowledge?:boolean; mustChoose?:boolean; icon?:string; meters?:{name:string;value:number}[]; details?:{label:string;value:string}[]; profileId?:string; category: string; title: string; text: string; choices: Choice[] };
export const initialStats: Stats = { Health: 94, Happiness: 82, Appearance: 68, Intelligence: 76 };
export const events: LifeEvent[] = [
  { category: 'Social event', title: 'An unexpected invitation', text: 'Your friend Maya invites you on a weekend camping trip. You have been meaning to spend more time together. How will you respond?', choices: [
    { label: 'Pack a bag and go', hint: 'Make a little room for adventure.', outcome: 'I went camping with Maya. We stayed up talking under the stars.', effect: { Happiness: 5 } },
    { label: 'Suggest something closer to home', hint: 'A coffee and a good conversation.', outcome: 'Maya and I caught up over coffee instead.', effect: { Happiness: 2 } },
    { label: 'Enjoy a quiet weekend', hint: 'Sometimes you need time to yourself.', outcome: 'I spent a quiet weekend at home and recharged.' }
  ] },
  { category: 'Personal event', title: 'A new chapter?', text: 'You spot a beginner photography class at the community center. Something about it catches your attention.', choices: [
    { label: 'Give it a try', hint: 'You might discover a new interest.', outcome: 'I tried photography and started noticing the little things.', effect: { Intelligence: 3, Happiness: 2 } },
    { label: 'Keep looking', hint: 'Find something that feels more like you.', outcome: 'I decided to explore other hobbies.' }
  ] },
  { category: 'Family event', title: 'Dinner at home', text: 'Your mother asks you to join the family for dinner. Your calendar is clear, but you had planned an evening to yourself.', choices: [
    { label: 'Join the family', hint: 'There is always room at the table.', outcome: 'I joined my family for dinner. It was good to be home.', effect: { Happiness: 4 } },
    { label: 'Call and arrange another day', hint: 'Stay in touch, on your own schedule.', outcome: 'I called my mother and made plans for another day.', effect: { Happiness: 1 } }
  ] }
];
export const startingLog = (name: string, city: string): Entry[] => [
  { age: 0, tag: 'LIFE', text: `My name is ${name}. I was born in ${city}.` },
  { age: 6, tag: 'SCHOOL', text: 'I started primary school. Everything felt a little bigger than me.' },
  { age: 12, tag: 'SOCIAL', text: 'I met Maya. We quickly became best friends.' },
  { age: 18, tag: 'MILESTONE', text: 'I graduated from secondary school. A whole new chapter is ahead.' }
];
