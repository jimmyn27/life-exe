import test from 'node:test';
import assert from 'node:assert/strict';
import {memoryAges} from '../src/memoryTimeline.ts';

test('Memories includes every age even when a year has no events',()=>{
 assert.deepEqual(memoryAges({age:5}),[5,4,3,2,1,0]);
 assert.deepEqual(memoryAges({age:0}),[0]);
});
