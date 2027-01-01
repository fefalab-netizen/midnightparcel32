import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const clean=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const mod=await import('data:text/javascript,'+encodeURIComponent(clean('pet-progress.js')));
test('every companion has four rewards at levels two to five',()=>{for(const id of ['otty','imp','mawhound'])assert.deepEqual(mod.REWARDS[id].map(r=>r.level),[2,3,4,5]);});
test('the next reward is never missing or repeated',()=>{for(const id of ['otty','imp','mawhound']){assert.equal(mod.nextReward({id,sigilFragments:0}).level,1);assert.equal(mod.nextReward({id,sigilFragments:5}).level,2);assert.equal(mod.nextReward({id,sigilFragments:30}),null);}});
test('every playable reward has a toy on the tray',()=>{const src=clean('pet-play.js');for(const id of ['imp','mawhound'])for(const r of mod.REWARDS[id])if(r.key!=='glow')assert.ok(src.includes(`toy('${id}','${r.key}',${r.level},`),r.key);});
