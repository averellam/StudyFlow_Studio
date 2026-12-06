import test from 'node:test';import assert from 'node:assert/strict';import {record,report} from './metrics.mjs';
test('no consent means no collection',()=>{const s={};assert.equal(record(s,'page_view','direct',false),false);assert.deepEqual(s,{});});
test('only known events and campaigns',()=>{const s={};assert.equal(record(s,'email','direct',true),false);assert.equal(record(s,'page_view','private data',true),false);});
test('aggregate click rate and missing denominator',()=>{const s={};record(s,'page_view','direct',true);record(s,'workspace_click','direct',true);assert.equal(report(s).find(x=>x.campaign==='direct').rate,1);assert.equal(report(s)[0].rate,null);});
