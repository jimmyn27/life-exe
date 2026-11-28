const replacements:ReadonlyArray<readonly [RegExp,string]>=[
 [/\bI wasn't\b/g,"You weren't"],
 [/\bI was\b/g,'You were'],
 [/\bI am\b/g,'You are'],
 [/\bI'm\b/g,"You're"],
 [/\bI've\b/g,"You've"],
 [/\bI'll\b/g,"You'll"],
 [/\bI'd\b/g,"You'd"],
 [/\bI\b/g,'You'],
 [/\bmyself\b/g,'yourself'],
 [/\bMyself\b/g,'Yourself'],
 [/\bmine\b/g,'yours'],
 [/\bMine\b/g,'Yours'],
 [/\bmy\b/g,'your'],
 [/\bMy\b/g,'Your'],
 [/\bme\b/g,'you'],
 [/\bMe\b/g,'You'],
 [/\bWe\b/g,'You both'],
 [/\bwe\b/g,'you both'],
 [/\bourselves\b/g,'yourselves'],
 [/\bOurselves\b/g,'Yourselves'],
 [/\bours\b/g,'yours'],
 [/\bOurs\b/g,'Yours'],
 [/\bour\b/g,'your'],
 [/\bOur\b/g,'Your'],
 [/\bus\b/g,'you both'],
 [/\bUs\b/g,'You both']
];

/** Convert life-log narration for a popup without altering the first-person log. */
export function toSecondPerson(text:string):string {
 const converted=replacements.reduce((result,[pattern,replacement])=>result.replace(pattern,replacement),text);
 const sentenceCase=(word:string,offset:number,source:string)=>offset===0||/[.!?]\s*$/.test(source.slice(0,offset))?word:word.toLowerCase();
 return converted.replace(/\bYou\b/g,sentenceCase).replace(/\bYour\b/g,sentenceCase);
}
