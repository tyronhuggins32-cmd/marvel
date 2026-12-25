import assert from 'node:assert/strict';
import fs from 'node:fs';
import {VoiceDirector,recordingKey} from '../voice-director.js';
import {RECORDED_VOICES227} from '../recorded-voices227.js';
const inv=JSON.parse(fs.readFileSync(new URL('../voice-casting227.json',import.meta.url),'utf8'));
const expected=new Map(Object.entries(inv.characters).flatMap(([speaker,c])=>c.cues.map(q=>[q.id,{speaker,...q}])));
const sources=['index.html','inhuman-cast.js'].map(f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8')).join('\n');
const records=new Map();const actors=new Set();
for(const q of RECORDED_VOICES227){
 const p=new URL('../audio/voices/'+q.file,import.meta.url), bytes=fs.readFileSync(p);
 assert.equal(bytes.subarray(0,4).toString(),'OggS',q.id);
 assert.equal(q.synthetic,true);assert(q.duration>0.1);
 if(expected.has(q.id)){const e=expected.get(q.id);assert.equal(recordingKey(q.speaker,q.text),recordingKey(e.speaker,e.text),q.id);assert.equal(q.file,e.file);}
 else assert(sources.includes(q.text),q.id+' must come from existing dialogue source');
 const k=recordingKey(q.speaker,q.text);assert(!records.has(k),q.id+' duplicate');
 records.set(k,q);actors.add(q.speaker);
}
const v=new VoiceDirector({manifest:RECORDED_VOICES227,audioFactory:()=>({play(){return Promise.resolve()},pause(){}})});
assert.equal(v.available,records.size);for(const q of records.values())assert.equal(v.chooseTake(q.speaker,q.text)?.file,q.file);
assert.equal(v.play('sharon','Unrecorded placeholder'),false);assert.equal(v.metrics().missing,1);assert(![...actors].includes('black bolt'));
console.log('PASS '+records.size+' exact OGG paths / '+actors.size+' speakers, inventory/source line matching, safe silence for missing cue; no Black Bolt speech.');
