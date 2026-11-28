export type SocialApproach = 'Charisma' | 'Intelligence' | 'Creativity';
export type SocialOutcome = 'critical-success' | 'success' | 'failure' | 'critical-failure';
export type ApproachAction = 'Ask for money'|'Compliment' | 'Conversation' | 'Flirt' | 'Ask out' | 'Hook up';
export type AftermathChoice = 'stay' | 'leave';
export type SafeSexChoice='condom'|'unprotected'|'withdrawal'|'cancel';
export type SafeSexScenario=0|1|2|3|4;

export type SocialApproachRoll = {
  outcome: SocialOutcome;
  affinity: number;
  crazinessModifier: number;
  effectiveRelationship: number;
  relationshipRoll: number;
  playerRoll: number;
};

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function npcAffinity(stat: number): number {
  return Math.round((clamp(stat) - 50) * 0.2);
}

export function socialApproachRoll(
  relationshipScore: number,
  playerStatScore: number,
  npcStatScore: number,
  crazinessScore: number,
  random: () => number = Math.random,
  extraModifier = 0,
  targetMultiplier = 1,
): SocialApproachRoll {
  const spread = Math.floor(clamp(crazinessScore) / 2);
  const crazinessModifier = Math.floor(random() * (spread * 2 + 1)) - spread;
  const affinity = npcAffinity(npcStatScore);
  const normalTarget = clamp(relationshipScore + affinity + crazinessModifier + extraModifier);
  const effectiveRelationship = clamp(normalTarget * targetMultiplier);
  const relationshipRoll = 1 + Math.floor(random() * 100);
  const playerRoll = 1 + Math.floor(random() * 100);
  const relationshipSuccess = relationshipRoll <= effectiveRelationship;
  const playerSuccess = playerRoll <= clamp(playerStatScore);
  const outcome: SocialOutcome = relationshipSuccess
    ? playerSuccess ? 'critical-success' : 'success'
    : playerSuccess ? 'failure' : 'critical-failure';
  return {outcome, affinity, crazinessModifier, effectiveRelationship, relationshipRoll, playerRoll};
}

export function socialOutcomeDelta(action: 'Befriend'|'Make love'|ApproachAction, outcome: SocialOutcome): number {
  const strong = ['Befriend','Ask out','Hook up','Make love'].includes(action);
  const large = strong ? 20 : 10;
  const small = strong ? 10 : 5;
  return outcome === 'critical-success' ? large : outcome === 'success' ? small : outcome === 'failure' ? -small : -large;
}

export function singleRelationshipRoll(relationshipScore:number,crazinessScore:number,appearanceModifier:number,random:()=>number=Math.random){
 const spread=Math.floor(clamp(crazinessScore)/2);
 const crazinessModifier=Math.floor(random()*(spread*2+1))-spread;
 const effectiveRelationship=clamp(relationshipScore+crazinessModifier+appearanceModifier);
 const relationshipRoll=1+Math.floor(random()*100);
 return {success:relationshipRoll<=effectiveRelationship,crazinessModifier,appearanceModifier,effectiveRelationship,relationshipRoll};
}

const approachLead: Record<Exclude<ApproachAction,'Hook up'>, Record<SocialApproach, string>> = {
  'Ask for money':{
    Charisma:'I politely asked NAME for some money',
    Intelligence:'I explained to NAME why I needed some money',
    Creativity:'I made a creative pitch to NAME for some money',
  },
  Compliment: {
    Charisma: 'I gave NAME a warm, confident compliment',
    Intelligence: 'I complimented NAME with a thoughtful observation',
    Creativity: 'I came up with an original compliment for NAME',
  },
  Conversation: {
    Charisma: 'I started a friendly chat with NAME',
    Intelligence: 'I started a thoughtful discussion with NAME',
    Creativity: 'I drew NAME into an imaginative conversation',
  },
  Flirt: {
    Charisma: 'I made a bold move on NAME',
    Intelligence: 'I flirted with NAME using some sharp wit',
    Creativity: 'I found an imaginative way to flirt with NAME',
  },
  'Ask out': {
    Charisma: 'I confidently asked NAME out',
    Intelligence: 'I made a clever invitation to NAME',
    Creativity: 'I found an imaginative way to ask NAME out',
  },
};

const outcomeEndings: Record<Exclude<ApproachAction,'Hook up'>, Record<SocialOutcome, string[]>> = {
  'Ask for money':{
    'critical-success':[', and NAME was completely convinced and eagerly agreed to help.','; NAME appreciated how I asked and generously agreed.','; NAME immediately understood and offered to help.',', and my request went over perfectly with NAME.','; NAME readily agreed and was happy to support me.'],
    success:[', and NAME agreed to help.','; NAME accepted my request.',', and NAME decided to give me the money.','; NAME understood and said yes.',', and NAME was willing to help me out.'],
    failure:[', but NAME was not convinced and declined.','; NAME understood the request but said no.',', but NAME did not think it was a good idea.','; NAME politely refused to give me the money.',', but my request failed to persuade NAME.'],
    'critical-failure':[', but NAME reacted badly and told me to stop asking for money.','; NAME firmly refused and warned me not to ask again this year.',', but the request seriously upset NAME, who told me to stop asking.','; NAME rejected the request and made it clear the subject was closed.',', but NAME became angry and refused to discuss money again this year.'],
  },
  Compliment: {
    'critical-success': [
      ', and it landed perfectly. NAME lit up.',
      '. NAME was genuinely delighted by what I said.',
      ', and NAME responded with an especially warm smile.',
      '. It meant a great deal to NAME and brought us closer.',
      ', and NAME was clearly touched by it.',
    ],
    success: [
      ', and NAME appreciated it.',
      '. NAME took it well and smiled.',
      ', and it brightened NAME’s mood.',
      '. NAME seemed pleased by what I said.',
      ', and NAME thanked me warmly.',
    ],
    failure: [
      ', but it did not come across the way I intended.',
      '. NAME seemed uncomfortable with what I said.',
      ', but NAME did not appreciate it.',
      '. The comment fell flat with NAME.',
      ', but it left NAME feeling awkward.',
    ],
    'critical-failure': [
      ', but it came across terribly and upset NAME.',
      '. NAME took it very badly.',
      ', but it sounded insulting instead of kind.',
      '. The comment badly offended NAME.',
      ', and the moment became painfully uncomfortable.',
    ],
  },
  Conversation: {
    'critical-success': [
      ', and we became completely absorbed in the exchange.',
      '. The conversation flowed effortlessly and brought us much closer.',
      ', and NAME enthusiastically kept it going.',
      '. We connected deeply over the discussion.',
      ', and it turned into a memorable conversation for both of us.',
    ],
    success: [
      ', and we had a good exchange.',
      '. NAME enjoyed talking with me.',
      ', and the conversation went well.',
      '. We found plenty to talk about.',
      ', and NAME responded positively.',
    ],
    failure: [
      ', but the conversation never found its rhythm.',
      '. NAME did not seem interested in talking.',
      ', but the exchange felt strained.',
      '. We struggled to connect over the topic.',
      ', but NAME quickly lost interest.',
    ],
    'critical-failure': [
      ', but the discussion went badly and upset NAME.',
      '. The conversation became painfully awkward.',
      ', but we badly misunderstood each other.',
      '. NAME reacted very poorly to the discussion.',
      ', and the exchange left us both frustrated.',
    ],
  },
  Flirt: {
    'critical-success':[', and the chemistry was immediate.','; NAME eagerly flirted back.',', and NAME moved noticeably closer.','; the spark between us was impossible to miss.',', and NAME was completely captivated.'],
    success:[', and NAME responded warmly.','; NAME flirted back.',', and it created a playful spark.','; NAME seemed interested.',', and NAME enjoyed the attention.'],
    failure:[', but NAME was not interested.','; NAME did not return the energy.',', but the attempt fell flat.','; NAME gently pulled away.',', but NAME changed the subject.'],
    'critical-failure':[', but I came on far too strongly.','; NAME reacted badly and pulled away.',', and the moment became painfully awkward.','; NAME made it clear I had crossed a line.',', but it seriously upset NAME.'],
  },
  'Ask out': {
    'critical-success':[', and NAME enthusiastically said yes.','; NAME was thrilled by the invitation.',', and NAME eagerly agreed to a date.','; NAME had clearly hoped I would ask.',', and the moment brought us much closer.'],
    success:[', and NAME agreed.','; NAME said yes to a date.',', and NAME accepted my invitation.','; NAME smiled and agreed.',', and we made plans to go out.'],
    failure:[', but NAME politely declined.','; NAME was not interested in dating.','; NAME gently turned me down.',', but NAME wanted to remain friends.','; NAME said no.'],
    'critical-failure':[', but the invitation went badly.','; NAME reacted harshly and rejected me.',', and the moment became deeply awkward.','; NAME was upset by the invitation.',', but it seriously damaged our connection.'],
  },
};

const variedApproachNarratives: Record<'Befriend'|'Compliment'|'Conversation'|'Flirt', Record<SocialApproach, Record<SocialOutcome,string[]>>> = {
 Befriend:{
  Charisma:{
   'critical-success':['I spent some time with NAME, and our easy chemistry turned into a genuine friendship.','I opened up to NAME with warmth and confidence, and we became much closer.','I made NAME laugh until being friends felt completely natural.','I encouraged NAME to open up, and the connection between us deepened immediately.','I brought out the best in our time together, and NAME warmly embraced our new friendship.'],
   success:['I made an effort to spend more time with NAME, and we became friends.','I opened up to NAME, and the warmth between us grew into friendship.','I shared a good laugh with NAME, and we decided to become friends.','I made NAME feel comfortable around me, and our connection grew closer.','I showed NAME that I valued our connection, and a friendship began.'],
   failure:['I tried to grow closer to NAME, but they did not seem interested in friendship.','I opened up to NAME, but they preferred to keep some distance.','I tried to make our time together feel more personal, but it felt forced.','I encouraged NAME to loosen up around me, but they did not return the friendly energy.','I tried to deepen our connection, but my charm fell flat.'],
   'critical-failure':['I pushed for a closer friendship far too strongly, and NAME firmly rejected me.','My attempt to charm NAME into becoming closer felt fake and damaged our connection.','I acted as though NAME and I were already close, making them deeply uncomfortable.','I became overly familiar with NAME, and they reacted very poorly.','I tried too hard to force a friendship, and NAME pulled away completely.'],
  },
  Intelligence:{
   'critical-success':['I explored a shared interest with NAME, and our bond deepened into a close friendship.','I drew NAME into a fascinating discussion that made us understand each other far better.','I remembered exactly what mattered to NAME, and we bonded deeply over it.','I exchanged thoughtful ideas with NAME, and our growing connection became a strong friendship.','I found meaningful common ground with NAME that brought us remarkably close.'],
   success:['I spent time discussing a shared interest with NAME, and we became friends.','I started a thoughtful discussion with NAME that brought us closer.','I asked NAME more about something important to them, and we connected.','I exchanged ideas with NAME, and our acquaintance grew into friendship.','I built on some common ground with NAME, and our relationship became closer.'],
   failure:['I tried to connect through a shared interest, but NAME did not engage.','My chosen topic went over NAME’s head, and the conversation stalled.','I approached NAME too formally, making friendship feel awkward.','I tried to find common ground, but NAME had little interest in the subject.','I overthought how to deepen our connection, and NAME remained distant.'],
   'critical-failure':['I spoke down to NAME while trying to grow closer, and they rejected me angrily.','My attempt at a deeper discussion came across as condescending.','I turned our conversation into an argument and ruined any chance of friendship.','I corrected NAME repeatedly until they wanted nothing to do with me.','I treated our relationship like a problem to solve, leaving NAME insulted and alienated.'],
  },
  Creativity:{
   'critical-success':['I planned something wonderfully original for NAME and me, and it brought us much closer.','I invited NAME into a playful idea that deepened our connection into friendship.','I made a memorable gesture that showed NAME how much I valued our bond.','I turned our time together into a fun little adventure, and we became close friends.','I shared an imaginative experience with NAME that created an unforgettable connection.'],
   success:['I suggested something original for NAME and me to do, and we became friends.','I invited NAME to try something creative, and our connection grew closer.','I used a playful idea to strengthen my bond with NAME, and it worked.','I made our time together memorable, and a friendship formed.','I shared something imaginative with NAME, and we connected over it.'],
   failure:['My unusual idea confused NAME rather than bringing us closer.','I suggested something playful, but NAME did not understand what I was trying to do.','My creative attempt to strengthen our connection felt awkward to NAME.','I made an original gesture, but NAME did not want to join in.','I tried to make our time memorable, but NAME simply found it strange.'],
   'critical-failure':['My elaborate plan overwhelmed NAME and drove them away.','NAME badly misinterpreted my creative gesture and became upset.','My attempt to create a memorable bonding experience became an embarrassing spectacle.','I pushed a bizarre idea too far, making NAME deeply uncomfortable.','My dramatic effort to deepen our friendship backfired terribly with NAME.'],
  },
 },
 Compliment:{
  Charisma:{
   'critical-success':['I gave NAME a warm, confident compliment that made them light up.','I praised NAME with such sincerity that they could not stop smiling.','I confidently told NAME what I admired about them, and it truly touched them.','I delivered the perfect compliment, leaving NAME delighted and flattered.','I made NAME feel genuinely special with a few well-chosen words.'],
   success:['I gave NAME a confident compliment, and they smiled warmly.','I told NAME something kind, and they appreciated hearing it.','I offered NAME a sincere compliment that brightened their mood.','I praised NAME openly, and they thanked me with a smile.','I said something flattering to NAME, and it landed well.'],
   failure:['I tried to charm NAME with a compliment, but it sounded rehearsed.','I complimented NAME confidently, but they seemed unconvinced.','I laid the praise on a little thick, and NAME grew uncomfortable.','I tried to flatter NAME, but my delivery felt forced.','I gave NAME a bold compliment, but they did not respond well.'],
   'critical-failure':['I tried to flatter NAME, but came across as painfully insincere.','My confident compliment sounded arrogant and badly offended NAME.','I pushed the charm too far, leaving NAME irritated and uncomfortable.','My attempt at praise sounded more like mockery, upsetting NAME.','I gave NAME an overly familiar compliment that crossed a line.'],
  },
  Intelligence:{
   'critical-success':['I noticed something remarkable about NAME that no one else had, and they were deeply touched.','I praised NAME for a subtle strength they valued greatly, bringing us much closer.','I made a thoughtful observation about NAME that showed I truly understood them.','I recognized NAME’s intelligence with a precise compliment that delighted them.','I complimented an overlooked talent of NAME’s, and they lit up at being understood.'],
   success:['I made a thoughtful observation about NAME, and they appreciated it.','I complimented NAME on a strength I had noticed, and they smiled.','I praised NAME’s insight, which they received warmly.','I pointed out something NAME did especially well, and they thanked me.','I gave NAME a perceptive compliment that landed nicely.'],
   failure:['I gave NAME an overly analytical compliment that left them puzzled.','I praised something subtle about NAME, but they did not understand what I meant.','I tried to sound thoughtful, but my compliment came across as clinical.','I overexplained why I admired NAME until the compliment lost its warmth.','I made an obscure observation about NAME that failed to connect.'],
   'critical-failure':['I analyzed NAME so intensely that my compliment felt like harsh criticism.','My clever observation sounded condescending and deeply annoyed NAME.','I pointed out a trait NAME was sensitive about, thinking it was praise.','I overthought the compliment until it became insulting rather than kind.','I tried to impress NAME with my insight, but only made them feel judged.'],
  },
  Creativity:{
   'critical-success':['I gave NAME a beautifully original compliment they said they would never forget.','I found the perfect poetic words to describe NAME, leaving them deeply moved.','I turned my admiration for NAME into a playful little verse that delighted them.','I compared NAME to something unexpectedly beautiful, and the idea captivated them.','I expressed what made NAME special in a wonderfully imaginative way.'],
   success:['I gave NAME an original compliment that made them smile.','I found a playful way to praise NAME, and they enjoyed it.','I used a vivid comparison to compliment NAME, and it landed well.','I improvised a charming compliment that pleasantly surprised NAME.','I praised NAME in an imaginative way they appreciated.'],
   failure:['I tried an unusual compliment on NAME, but the meaning got lost.','My poetic praise confused NAME more than it flattered them.','I improvised a creative compliment that came out strangely.','My elaborate comparison left NAME unsure how to respond.','I tried to be original, but NAME found the compliment odd.'],
   'critical-failure':['My elaborate compliment sounded bizarre and made NAME deeply uncomfortable.','I chose a terrible metaphor that accidentally insulted NAME.','My dramatic attempt at praise embarrassed NAME in the worst way.','I improvised an eccentric compliment that NAME found genuinely offensive.','My artistic description of NAME was badly misinterpreted and upset them.'],
  },
 },
 Conversation:{
  Charisma:{
   'critical-success':['I drew NAME into a lively conversation that neither of us wanted to end.','NAME and I traded stories effortlessly, laughing and connecting for hours.','I made NAME feel completely at ease, and our conversation brought us much closer.','I kept the conversation warm and engaging, and NAME opened up to me completely.','NAME was captivated by our conversation, and the connection felt immediate.'],
   success:['I started a friendly chat with NAME, and we had a good time talking.','I kept the conversation flowing, and NAME responded warmly.','NAME enjoyed the stories I shared and happily joined in.','I found an easy rhythm with NAME, and we had a pleasant conversation.','I made NAME laugh, and we enjoyed talking together.'],
   failure:['I tried to keep NAME engaged, but the conversation felt forced.','My stories failed to interest NAME, who soon grew distracted.','I filled the silence with chatter, but NAME did not warm to it.','I tried to steer the conversation, but NAME offered little in return.','My friendly banter fell flat, and the exchange quickly faded.'],
   'critical-failure':['I dominated the conversation so completely that NAME became visibly irritated.','My attempt to be charming came across as obnoxious and upset NAME.','I told an ill-judged story that made the conversation painfully awkward.','I kept pushing the conversation after NAME wanted it to end, damaging our connection.','My relentless chatter badly annoyed NAME and ended the conversation abruptly.'],
  },
  Intelligence:{
   'critical-success':['NAME and I became absorbed in a fascinating discussion that brought us much closer.','I introduced a challenging idea that NAME eagerly explored with me for hours.','NAME matched my curiosity perfectly, and our thoughtful exchange became unforgettable.','I offered an insight that sparked a deep and meaningful conversation with NAME.','NAME and I connected intensely while unpacking a complex subject together.'],
   success:['I started a thoughtful discussion with NAME, and they offered some interesting ideas.','NAME followed my reasoning, and we enjoyed comparing our views.','I raised an interesting question that led to a good conversation with NAME.','NAME appreciated the topic I chose, and we had a stimulating exchange.','I shared an insight with NAME, and they responded thoughtfully.'],
   failure:['I chose a topic that went over NAME’s head, and the conversation stalled.','NAME did not follow my reasoning and quickly lost interest.','I made the discussion too technical for NAME to enjoy.','My thoughtful question only earned a confused response from NAME.','I tried to explore a complex idea, but NAME had little to say about it.'],
   'critical-failure':['I spoke down to NAME during the discussion, leaving them angry and insulted.','I refused to let go of a complicated point until NAME became deeply frustrated.','My attempt at an intellectual debate turned condescending and upset NAME.','I dismissed NAME’s opinion too sharply, bringing the conversation to an ugly end.','I buried NAME in jargon and corrections until they walked away annoyed.'],
  },
  Creativity:{
   'critical-success':['I drew NAME into a wildly imaginative conversation that inspired us both.','NAME and I built an entire imaginary world together and completely lost track of time.','I turned an ordinary topic into a captivating story that brought NAME much closer to me.','NAME eagerly joined my creative train of thought, and our ideas flowed effortlessly.','I sparked NAME’s imagination, leading to a conversation neither of us would forget.'],
   success:['I posed a playful what-if question, and NAME happily ran with it.','NAME enjoyed hearing one of my ideas, and we had fun expanding on it.','I shared a creative thought with NAME that led to a lively conversation.','I turned our chat into a playful story, and NAME joined in.','NAME responded well when I steered the conversation somewhere imaginative.'],
   failure:['I offered an imaginative idea, but NAME did not know what to make of it.','My playful scenario seemed too strange for NAME to engage with.','I tried to turn the conversation into a story, but NAME lost interest.','NAME could not follow my wandering train of thought.','My unusual topic left NAME with little to say.'],
   'critical-failure':['My bizarre scenario made NAME deeply uncomfortable and ended the conversation.','I became so carried away with my own idea that NAME felt completely ignored.','NAME badly misinterpreted my strange story and took personal offense.','My dramatic improvisation embarrassed NAME and ruined the moment.','I pushed an eccentric idea far beyond NAME’s comfort, leaving them upset.'],
  },
 },
 Flirt:{
  Charisma:{
   'critical-success':['I made a bold move on NAME, and the chemistry between us was immediate.','I turned on the charm, and NAME eagerly flirted back.','I held NAME’s gaze with confidence, and they moved noticeably closer.','I teased NAME playfully, creating an unmistakable spark between us.','I made my interest clear, and NAME was completely captivated.'],
   success:['I flirted confidently with NAME, and they responded warmly.','I gave NAME a charming smile, and they flirted back.','I made a playful move on NAME that created a pleasant spark.','I confidently showed my interest, and NAME seemed receptive.','I turned on the charm, and NAME enjoyed the attention.'],
   failure:['I made a confident move, but NAME was not interested.','I tried to charm NAME, but they did not return the energy.','My flirtatious approach fell flat with NAME.','I moved a little closer, but NAME gently pulled away.','I made my interest obvious, but NAME quickly changed the subject.'],
   'critical-failure':['I came on far too strongly, and NAME recoiled from me.','My bold flirting crossed a line and badly upset NAME.','I misread the moment completely, leaving NAME angry and uncomfortable.','My relentless charm felt pushy, and NAME firmly shut me down.','I made an overly intimate move that seriously damaged my connection with NAME.'],
  },
  Intelligence:{
   'critical-success':['I traded sharp, flirtatious banter with NAME until the chemistry became undeniable.','I slipped a clever double meaning into our conversation, and NAME answered perfectly.','My quick wit captivated NAME and drew them irresistibly closer.','NAME matched every playful remark I made, turning our banter electric.','I delivered the perfect clever line, and NAME was thoroughly charmed.'],
   success:['I flirted with NAME using some sharp wit, and they smiled knowingly.','I teased NAME with a clever remark, and they played along.','NAME caught my subtle hint and responded with interest.','I used a witty line on NAME that earned a warm reaction.','I turned our conversation flirtatious, and NAME followed my lead.'],
   failure:['My clever hint went over NAME’s head, and the moment passed.','NAME missed the double meaning in my flirtatious remark.','I tried some witty banter, but NAME did not understand my intention.','My subtle approach left NAME more confused than interested.','I flirted through a clever joke that NAME took completely literally.'],
   'critical-failure':['My clever remark sounded condescending and immediately upset NAME.','NAME mistook my flirtatious teasing for a cruel insult.','I overexplained my suggestive joke until the moment became excruciating.','My attempt at sophisticated flirting made NAME feel mocked.','I used a smug line that offended NAME and destroyed the mood.'],
  },
  Creativity:{
   'critical-success':['I improvised a playful romantic gesture that completely enchanted NAME.','I found a wonderfully original way to flirt, and NAME eagerly joined in.','I turned the moment into a charming little scene that swept NAME away.','My imaginative flirting delighted NAME and brought them much closer.','I expressed my attraction through a beautiful spontaneous gesture that captivated NAME.'],
   success:['I found an imaginative way to flirt with NAME, and they smiled warmly.','I used a playful little gesture to show my interest, and NAME responded well.','NAME appreciated my original approach and flirted back.','I improvised a charming way to catch NAME’s attention.','My creative flirting pleasantly surprised NAME.'],
   failure:['My imaginative flirting seemed strange to NAME rather than charming.','I tried a playful gesture, but NAME did not understand what I meant.','My original approach failed to create the spark I hoped for.','NAME appreciated the effort but did not return my interest.','I improvised a romantic moment that landed awkwardly.'],
   'critical-failure':['My elaborate romantic gesture overwhelmed NAME and ruined the mood.','NAME badly misinterpreted my imaginative flirting and became upset.','My dramatic display felt embarrassing rather than romantic to NAME.','I tried something far too unusual, leaving NAME deeply uncomfortable.','My creative advance became a humiliating spectacle that angered NAME.'],
  },
 },
};

const hookupNarratives:Record<SocialApproach,Record<SocialOutcome,string[]>>={
 Charisma:{
  'critical-success':['I boldly invited NAME closer, and NAME eagerly accepted.','My confident suggestion sparked immediate chemistry with NAME.','I made my intentions clear, and NAME enthusiastically agreed.','My daring invitation worked perfectly, and NAME left with me.','I took a bold chance, and NAME could not resist.'],
  success:['My confident invitation worked, and NAME joined me.','I made a bold suggestion, and NAME agreed.','I confidently made my move, and NAME responded warmly.','My direct approach won NAME over.','I took a chance, and NAME said yes.'],
  failure:['My bold invitation was politely declined.','I made my move, but NAME was not interested.','My confidence failed to win NAME over.','NAME turned down my direct invitation.','I took a chance, but NAME stepped back.'],
  'critical-failure':['My invitation was far too bold, and NAME pulled away.','My confidence crossed a line, upsetting NAME.','I came on too strongly, and the mood collapsed.','NAME reacted badly to my blunt suggestion.','My bold approach left the moment painfully awkward.'],
 },
 Intelligence:{
  'critical-success':['My sharp wit captivated NAME, and the chemistry took over.','I impressed NAME with a clever proposition they eagerly accepted.','My intelligent banter drew NAME irresistibly closer.','NAME and I traded clever remarks until the attraction became undeniable.','My brilliant invitation left NAME intrigued and eager for more.'],
  success:['My clever proposition interested NAME, who agreed.','I impressed NAME with my wit, and we left together.','My intelligent approach won NAME over.','A clever conversation led to a private night together.','NAME understood my subtle invitation and accepted.'],
  failure:['My clever invitation went over NAME’s head.','NAME missed my intellectual hints entirely.','My intelligent approach failed to connect with NAME.','NAME did not understand what I was suggesting.','My clever proposition earned only a confused look.'],
  'critical-failure':['I completely lost NAME with an overly complicated proposition.','My intellectual hints left NAME bewildered and uncomfortable.','NAME mistook my clever invitation for an insult.','My attempt to sound brilliant came across as condescending.','I overexplained the moment until all attraction disappeared.'],
 },
 Creativity:{
  'critical-success':['My imaginative invitation enchanted NAME, who eagerly accepted.','I turned the moment into something unforgettable and swept NAME away.','My playful creativity brought our chemistry to life.','I improvised a romantic gesture that left NAME captivated.','My original invitation delighted NAME and drew them closer.'],
  success:['My imaginative invitation charmed NAME, who agreed.','I used a playful idea to win NAME over.','My artistic gesture created a spark with NAME.','A creative invitation led to a private night together.','NAME appreciated my originality and accepted.'],
  failure:['My imaginative invitation did not appeal to NAME.','NAME did not connect with my artistic gesture.','My playful idea failed to create the spark I hoped for.','My creative invitation earned a polite refusal.','NAME appreciated the effort but declined.'],
  'critical-failure':['My elaborate artistic gesture made the moment painfully awkward.','NAME completely misinterpreted my imaginative invitation.','My creative idea seemed strange rather than enticing.','My dramatic gesture overwhelmed NAME and ruined the mood.','My unusual invitation left NAME confused and uncomfortable.'],
 },
};

export function socialNarrative(
  action: 'Befriend' | ApproachAction,
  name: string,
  outcome: SocialOutcome,
  approach: SocialApproach,
  random: () => number,
  gender: 'Female'|'Male' = 'Male',
): string {
  const personalize = (text:string) => {
    const subject=gender==='Female'?'she':'he';
    const object=gender==='Female'?'her':'him';
    const possessive=gender==='Female'?'her':'his';
    return text.replaceAll('NAME',name).replace(/\bthey\b/g,subject).replace(/\bthem\b/g,object).replace(/\btheir\b/g,possessive);
  };
  if(action==='Hook up'){
    const options=hookupNarratives[approach][outcome];
    return personalize(options[Math.floor(random()*options.length)]);
  }
  if(action==='Befriend'){
    const options=variedApproachNarratives.Befriend.Charisma[outcome];
    return personalize(options[Math.floor(random()*options.length)]);
  }
  if(action==='Compliment'||action==='Conversation'||action==='Flirt'){
    const options=variedApproachNarratives[action][approach][outcome];
    return personalize(options[Math.floor(random()*options.length)]);
  }
  const endings = outcomeEndings[action][outcome];
  return personalize(`${approachLead[action][approach]}${endings[Math.floor(random() * endings.length)]}`);
}

export function aftermathRoll(relationshipScore:number,crazinessScore:number,random:()=>number=Math.random){
 const spread=Math.floor(clamp(crazinessScore)/2);
 const crazinessModifier=Math.floor(random()*(spread*2+1))-spread;
 const target=clamp(relationshipScore+crazinessModifier);
 const roll=1+Math.floor(random()*100);
 return {success:roll<=target,crazinessModifier,target,roll};
}

const aftermathNarratives:Record<AftermathChoice,{success:string[];failure:string[]}>= {
 stay:{
  success:['I stayed until morning, and the quiet time brought us closer.','NAME was clearly happy that I decided to stay.','We spent the rest of the night together and woke feeling closer.','The night settled into a comfortable warmth between us.','I stayed beside NAME, ending the night on a happy note.'],
  failure:['I stayed, but the rest of the night felt increasingly awkward.','NAME told me it would be better if I went home.','NAME abruptly asked me to gather my things and leave.','My attempt to stay ended with NAME showing me the door.','It quickly became clear that NAME expected me to leave.'],
 },
 leave:{
  success:['I quietly slipped away without disturbing NAME.','I gathered my things and left before morning.','I made a discreet exit while NAME remained asleep.','I left quietly, allowing the night to end without complication.','I slipped out unnoticed and headed home.'],
  failure:['NAME woke as I was leaving and looked deeply hurt.','My attempt to slip away made NAME feel discarded.','NAME noticed my quiet departure and took it personally.','I was caught leaving, turning the moment painfully awkward.','Sneaking away left NAME feeling insulted.'],
 },
};

export function aftermathNarrative(choice:AftermathChoice,name:string,success:boolean,random:()=>number){
 const options=aftermathNarratives[choice][success?'success':'failure'];
 return options[Math.floor(random()*options.length)].replaceAll('NAME',name);
}

export function resolveSafeSexChoice(scenario:number,choice:SafeSexChoice,discipline:number,random:()=>number=Math.random,pregnancyPossible=true){
 if(choice==='cancel')return null;
 const birthControlClaimed=pregnancyPossible&&scenario===1,birthControlEffective=birthControlClaimed&&choice==='unprotected'?random()<.5:undefined;
 const withdrawalSucceeded=choice==='withdrawal'?(1+Math.floor(random()*100)<=clamp(discipline)):undefined;
 const condom=choice==='condom',symptoms=scenario===3||scenario===4;
 return {protection:condom?'condom' as const:choice==='withdrawal'?'withdrawal' as const:'none' as const,pregnancyRisk:pregnancyPossible&&!condom&&!(birthControlEffective??false)&&!(withdrawalSucceeded??false),stdRisk:symptoms&&!condom,...(birthControlClaimed?{birthControlClaimed:true}:{}),...(birthControlEffective!==undefined?{birthControlEffective}:{}),...(withdrawalSucceeded!==undefined?{withdrawalSucceeded}:{})};
}

export function chooseSafeSexScenario(random:()=>number=Math.random,birthControlScenario=true):SafeSexScenario{
 const scenarios:SafeSexScenario[]=birthControlScenario?[0,1,2,3,4]:[0,2,3,4];
 return scenarios[Math.min(scenarios.length-1,Math.floor(random()*scenarios.length))];
}

export const socialNarrativeVariantCount = 5;
