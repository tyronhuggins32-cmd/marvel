// Game-only ownership cleanup: a virtual residence is a single breakaway prop.
// Do not model real structural failure; dispose exact scene/collider references.
export function residenceRecords(home){
 return [...new Set([...(home.colliderRecords||[]),...(home.walls||[]),home.partition].filter(Boolean))];
}
export function residenceRoots(home){
 return [...new Set([...(home.visualRoots||[]),...residenceRecords(home).map(o=>o.mesh),home.roof,home.door,home.decor,home.indoor,home.floor].filter(o=>o&&typeof o==='object'))];
}
function belongsToResidence(home,record){return !!record&&(residenceRecords(home).includes(record)||(home.id!=null&&(record.residenceId===home.id||record.mesh?.userData?.residenceId===home.id)));}
export function ownerOfResidence(homes,record){return homes.find(h=>!h.collapsed&&belongsToResidence(h,record))||null;}
export function sweptVirtualContact(record,{x,z,y=0,dx=0,dz=0,radius=.78}){
 if(!record||record.h<=y+.26)return false;
 const minX=Math.min(x,x+dx)-radius,maxX=Math.max(x,x+dx)+radius,minZ=Math.min(z,z+dz)-radius,maxZ=Math.max(z,z+dz)+radius;
 return maxX>=record.x-record.w/2&&minX<=record.x+record.w/2&&maxZ>=record.z-record.d/2&&minZ<=record.z+record.d/2;
}
export function touchedResidence(homes,obstacles,step){
 const active=new Set(obstacles);
 for(const h of homes)if(!h.collapsed&&residenceRecords(h).some(o=>active.has(o)&&sweptVirtualContact(o,step)))return h;
 for(const o of obstacles){const id=o.residenceId??o.mesh?.userData?.residenceId;if(id!=null&&sweptVirtualContact(o,step)){const h=homes.find(h=>!h.collapsed&&h.id===id);if(h)return h;}}
 return null;
}
export function clearVirtualResidence(home,{obstacles,rocks,colliderHandles,removeCollider,onRemoved=()=>{}}){
 if(!home||home.collapsed)return false;
 home.collapsed=true;
 // Late owned fixtures/replacement props may not be in the initial registry,
 // but explicit owner IDs still identify their virtual lot. Never remove
 // unrelated public scenery merely because it is spatially nearby.
 const records=new Set([...residenceRecords(home),...obstacles.filter(r=>belongsToResidence(home,r))]);
 const roots=[...new Set([...residenceRoots(home),...[...records].map(r=>r.mesh).filter(Boolean)])],removedHandles=new Set();
 for(const r of records){const h=colliderHandles?.get(r);if(h!==undefined)removedHandles.add(h);colliderHandles?.delete(r);}
 for(const [h,r] of rocks){if(records.has(r)){removedHandles.add(h);rocks.delete(h);}}
 for(const h of removedHandles)removeCollider(h);
 for(let i=obstacles.length-1;i>=0;i--)if(records.has(obstacles[i]))obstacles.splice(i,1);
 // Detach (not dispose) geometry/materials; another house may share them.
 for(const o of roots){o.visible=false;if(typeof o.removeFromParent==='function')o.removeFromParent();else o.parent?.remove?.(o);}
 if(home.rubbleRoot)home.rubbleRoot.visible=true;
 onRemoved(home,{records:records.size,roots:roots.length,colliders:removedHandles.size});
 return true;
}
