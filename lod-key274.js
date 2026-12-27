// Content identity for off-device simplified index data. Every source
// coordinate, index and weighted attribute participates; no name-based match.
const keys=['position','normal','uv','color','skinWeight','skinIndex'];
export function lodKey274(g){
 if(!g.index||!g.attributes.position)return null;
 let a=2166136261,b=0x9e3779b9;const add=v=>{a=Math.imul(a^v,16777619)>>>0;b=Math.imul(b^v,2246822519)>>>0;};
 const feed=at=>{if(!at||at.isInterleavedBufferAttribute)return false;const x=at.array;add(at.itemSize);add(at.count);add(x.byteLength);const words=new Uint32Array(x.buffer,x.byteOffset,Math.floor(x.byteLength/4));for(let i=0;i<words.length;i++)add(words[i]);const rem=new Uint8Array(x.buffer,x.byteOffset+words.length*4,x.byteLength-words.length*4);for(const v of rem)add(v);return true;};
 try{if(!feed(g.index))return null;for(let i=0;i<keys.length;i++){add(i+1);const at=g.attributes[keys[i]];if(at&&!feed(at))return null;if(!at)add(0);}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')+'-'+g.attributes.position.count+'-'+g.index.count;}catch{return null;}
}
// Varint delta indices are compact and reconstruct the original vertex IDs.
export function decodeLod274(s,count,Type=Uint32Array){const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),out=new Type(count);let j=0,last=0,n=0,shift=0;for(const v of bytes){n|=(v&127)<<shift;if(v&128){shift+=7;continue;}last+=(n>>>1)^-(n&1);if(j>=count||last<0)throw Error('bad LOD index');out[j++]=last;n=0;shift=0;}if(j!==count||shift)throw Error('bad LOD count');return out;}
export function encodeLod274(indices){let last=0,out=[];for(const i of indices){const delta=i-last;last=i;let n=((delta<<1)^(delta>>31))>>>0;while(n>=128){out.push((n&127)|128);n>>>=7;}out.push(n);}let s='';for(let i=0;i<out.length;i+=8192)s+=String.fromCharCode(...out.slice(i,i+8192));return btoa(s);}
