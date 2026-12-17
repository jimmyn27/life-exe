import test from 'node:test';
import assert from 'node:assert/strict';
import {memoryAges,memoryYears} from '../src/memoryTimeline.ts';

test('Memories includes every age even when a year has no events',()=>{
 assert.deepEqual(memoryAges({age:5}),[5,4,3,2,1,0]);
 assert.deepEqual(memoryAges({age:0}),[0]);
});

test('Memories groups entries once, preserving blank years and the order within a year',()=>{
 const log=[{age:0,text:'Born'},{age:2,text:'First'},{age:2,text:'Second'}];
 assert.deepEqual(memoryYears({age:3,log}),[
  {age:3,entries:[]},{age:2,entries:log.slice(1)},{age:1,entries:[]},{age:0,entries:[log[0]]}
 ]);
});
