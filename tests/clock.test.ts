import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Clock} from '../src/engine.ts'
function setup(){let now=0;const clock=new Clock([{type:'bag',seconds:10,substeps:[{seconds:4,cue:'One'},{seconds:6,cue:'Two'}]},{type:'video',seconds:24},{type:'floor',seconds:8}],()=>now)
return {clock,advance:(n:number)=>{now+=n;clock.tick()}}}
test('monotonic time, nested cue, pause and resume',()=>{const {clock:c,advance}=setup();c.start();advance(4);assert.equal(c.cue,'Two');c.pause();advance(20);assert.equal(c.offset,4);c.start();advance(2);assert.equal(c.remaining,36)})
test('media never consumes buffered time or catches up on resume',()=>{const {clock:c,advance}=setup();c.start();advance(100);assert.equal(c.index,1);advance(300);assert.equal(c.offset,0);c.mediaTime(4);c.pause();c.mediaTime(10);assert.equal(c.offset,4);c.start();c.next();advance(8);assert.equal(c.done,true);assert.equal(c.remaining,0)})
test('restart, navigation and extensions',()=>{const {clock:c,advance}=setup();c.start();advance(3);c.extend(5);assert.equal(c.total,47);c.restartStep();assert.equal(c.offset,0);c.next();c.previous();assert.equal(c.index,0);c.restart();assert.equal(c.running,false)})
test('delayed callbacks cross multiple timed rounds accurately',()=>{let now=0;const c=new Clock([4,3,6].map(seconds=>({seconds,type:'floor'})),()=>now);c.start();now=10;c.tick();assert.equal(c.index,2);assert.equal(c.offset,3);now=13;c.tick();assert.equal(c.done,true)})
