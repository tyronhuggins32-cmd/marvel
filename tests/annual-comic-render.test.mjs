import assert from 'node:assert/strict';
import {readComicStyle,saveComicStyle,comicTargetSize,COMIC_STYLE_KEY} from '../annual-comic-render.js';
const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
assert.equal(readComicStyle(s),'illustrated');assert.equal(saveComicStyle('clean',s),'clean');assert.equal(m.get(COMIC_STYLE_KEY),'clean');
assert.equal(readComicStyle(s),'clean');assert.equal(saveComicStyle('bad',s),'illustrated');
assert.deepEqual(comicTargetSize(844,390),{width:844,height:390});
const b=comicTargetSize(4000,3000);assert.ok(b.width*b.height<=2450000);assert.ok(Math.abs(b.width/b.height-4/3)<.01);
assert.deepEqual(comicTargetSize(0,0),{width:1,height:1});
console.log('Annual comic renderer style persistence, pixel budget and aspect ratio pass.');
