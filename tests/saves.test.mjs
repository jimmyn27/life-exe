import test from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, resetLocalSavesOnce, clearPrototypeSaves, emptyStore, parseStore, persistStore, loadStore, upsertLife, restartLife, lifeDate } from '../src/saves.ts';

const life = (id = 'alex') => ({ id, name: id, city: 'Toronto', age: 18, birthYear: 2000, balance: 2450, stats:{Health:94,Happiness:82,Appearance:68 ,Intelligence:76},hiddenStats:{Athleticism:50,Charisma:68 ,Creativity:50,Discipline:50,Fertility:50,Karma:50},log: [{ age: 0, tag: 'LIFE', text: 'Born in Toronto.' }] });
function storage() { const values = new Map(); return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }; }

test('saving and reloading multiple characters preserves each life and active character', () => {
  const disk = storage();
  let store = upsertLife(emptyStore(), life());
  store = upsertLife(store, life('casey'));
  store = upsertLife(store, { ...life(), age: 19, balance: 3000 });
  persistStore(disk, store);
  const loaded = loadStore(disk);
  assert.equal(loaded.activeId, 'alex');
  assert.equal(loaded.lives.length, 2);
  assert.equal(loaded.lives.find(item => item.id === 'alex').age, 19);
  assert.equal(loaded.lives.find(item => item.id === 'casey').age, 18);
});

test('live changes and restarting cannot change the previous saved snapshot', () => {
  const current = life();
  const store = upsertLife(emptyStore(), current);
  current.stats.Health = 10;
  current.log.push({ age: 18, tag: 'ACTIVITY', text: 'Changed.' });
  const restarted = restartLife(current);
  assert.equal(store.lives[0].stats.Health, 94);
  assert.equal(store.lives[0].log.length, 1);
  assert.equal(store.lives[0].age, 18);
  assert.equal(restarted.age, 0);
  assert.equal(restarted.balance, 0);
  for (const key of ['id', 'name', 'city', 'birthYear']) assert.equal(restarted[key], current[key]);
  assert.ok(restarted.log.every(entry => entry.age === 0));
  assert.equal(lifeDate(restarted), '01/01/2000');
});

test('storage write failures propagate and leave the previous save intact', () => {
  const disk = storage();
  const original = upsertLife(emptyStore(), life());
  persistStore(disk, original);
  const full = { getItem: disk.getItem, setItem: () => { throw new Error('Storage full'); } };
  assert.throws(() => persistStore(full, upsertLife(original, { ...life(), age: 20 })), /Storage full/);
  assert.deepEqual(loadStore(disk),original);
});

test('unreadable previous saves are backed up before replacement', () => {
  const disk = storage();
  disk.setItem(SAVE_KEY, '{broken');
  assert.throws(() => loadStore(disk));
  persistStore(disk, upsertLife(emptyStore(), life()));
  assert.equal(disk.getItem(`${SAVE_KEY}.backup`), '{broken');
  assert.equal(loadStore(disk).lives[0].id, 'alex');
});

test('inconsistent and out-of-range save data is rejected', () => {
  for (const invalid of [
    { version: 99, activeId: null, lives: [] },
    { version: 1, activeId: 'missing', lives: [life()] },
    { version: 1, activeId: 'alex', lives: [life(), life()] },
    upsertLife(emptyStore(), { ...life(), age: -1 }),
    upsertLife(emptyStore(), { ...life(), stats: { ...life().stats, Health: 101 } }),
    upsertLife(emptyStore(), { ...life(), log: [{ age: 99, tag: 'LIFE', text: 'Future' }] })
  ]) assert.throws(() => parseStore(JSON.stringify(invalid)));
});

test('local cleanup clears old saves once and preserves future saves and unrelated data',()=>{
  const values=new Map([[SAVE_KEY,'old'],[SAVE_KEY+'.backup','backup'],['other','keep']]);
  const disk={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
  resetLocalSavesOnce(disk,undefined);
  assert.equal(values.get(SAVE_KEY),'old');
  resetLocalSavesOnce(disk,'cleanup');
  assert.equal(loadStore(disk).lives.length,0);
  assert.equal(values.has(SAVE_KEY+'.backup'),false);
  assert.equal(values.get('other'),'keep');
  persistStore(disk,upsertLife(emptyStore(),life()));
  resetLocalSavesOnce(disk,'cleanup');
  assert.equal(loadStore(disk).lives[0].id,'alex');
});

test('retired data drops on load while accepted jobs and memories survive',()=>{
  const old={...life(),age:21,social:{created:true},inbox:[{age:20,event:{category:'Job offer'},decision:0}]};
  const migrated=parseStore(JSON.stringify(upsertLife(emptyStore(),old))).lives[0];
  assert.equal('social' in migrated,false);
  assert.equal('inbox' in migrated,false);
  assert.equal(migrated.occupation.job.position,'Library assistant');
  assert.equal(migrated.occupation.job.startAge,20);
  assert.deepEqual(migrated.log,old.log);
  assert.deepEqual(parseStore(JSON.stringify(upsertLife(emptyStore(),migrated))).lives[0],migrated);
});

test('life dates follow the character birth year', () => {
  assert.equal(lifeDate({ ...life(), age: 19 }), '01/01/2019');
});

 test('first and last names persist separately and survive restart', () => {
   const disk = storage();
   const current = { ...life(), name: 'Jamie van Dijk', firstName: 'Jamie', lastName: 'van Dijk' };
   persistStore(disk, upsertLife(emptyStore(), current));
   const loaded = loadStore(disk).lives[0];
   assert.equal(loaded.firstName, 'Jamie'); assert.equal(loaded.lastName, 'van Dijk');
   assert.equal(restartLife(loaded).lastName, 'van Dijk');
   assert.throws(() => parseStore(JSON.stringify(upsertLife(emptyStore(), {...current, lastName:undefined}))));
 });
 test('current saves do not attempt legacy name conversion', () => {
   const disk = storage(); const current = { ...life(), name: 'Jamie van Dijk' };
   persistStore(disk, upsertLife(emptyStore(), current));
   assert.equal(loadStore(disk).lives[0].firstName, undefined);
   assert.equal(loadStore(disk).lives[0].lastName, undefined);
 });

test('prototype reset removes old saves and backups while retaining new playtest saves', () => {
  const values = new Map([['life.exe.saves.v1', 'old'], ['life.exe.saves.v1.backup', 'old backup'], [SAVE_KEY, 'new'], ['other-site-data', 'keep']]);
  clearPrototypeSaves({removeItem: key => values.delete(key)});
  assert.equal(values.has('life.exe.saves.v1'), false);
  assert.equal(values.has('life.exe.saves.v1.backup'), false);
  assert.equal(values.get(SAVE_KEY), 'new');
  assert.equal(values.get('other-site-data'), 'keep');
});

test('current visible and hidden stats save while yearly activities reset on restart',()=>{
 const disk=storage(),current={...life(),activityActions:{age:18,ids:['book','walk']}};
 disk.setItem(SAVE_KEY,JSON.stringify(upsertLife(emptyStore(),current)));
 const loaded=loadStore(disk).lives[0];assert.equal(loaded.stats.Appearance,68);assert.equal(loaded.hiddenStats.Charisma,68);assert.deepEqual(loaded.activityActions.ids,['book','walk']);assert.equal(restartLife(loaded).activityActions,undefined);
 assert.throws(()=>parseStore(JSON.stringify(upsertLife(emptyStore(),{...life(),activityActions:{age:18,ids:['book','book']}}))));
});
test('safe-sex encounters preserve pairing and pregnancy targets',()=>{
 const encounter={age:18,partnerId:'partner',action:'Make love',scenario:2,pairing:'female-male',protection:'withdrawal',pregnancyRisk:true,pregnancyTarget:'player',stdRisk:false,withdrawalSucceeded:false};
 const current={...life(),sexualEncounters:[encounter]},loaded=parseStore(JSON.stringify(upsertLife(emptyStore(),current))).lives[0];assert.deepEqual(loaded.sexualEncounters,[encounter]);
 const invalid={...life(),sexualEncounters:[{...encounter,pairing:'male-male',pregnancyTarget:'player'}]};assert.throws(()=>parseStore(JSON.stringify(upsertLife(emptyStore(),invalid))));
 assert.throws(()=>parseStore(JSON.stringify(upsertLife(emptyStore(),{...life(),sexualEncounters:[{...encounter,action:'Cuddle'}]}))));
});
test('critical social lockouts persist and validate',()=>{
 const current={...life(),relationships:{partner:{strength:20,status:'friend',stats:{Health:50,Happiness:50,Appearance:50,Intelligence:50},blockedAge:18,blockedActions:['Ask out','Hook up']}}},loaded=parseStore(JSON.stringify(upsertLife(emptyStore(),current))).lives[0];assert.deepEqual(loaded.relationships.partner.blockedActions,['Ask out','Hook up']);
 assert.throws(()=>parseStore(JSON.stringify(upsertLife(emptyStore(),{...current,relationships:{partner:{...current.relationships.partner,blockedActions:['Compliment']}}}))));
});
