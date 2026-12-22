// Annual 17 pp. 2–6: progression follows actions, not just a sequence of captions.
export const openingActions=Object.freeze({
 engine:{name:'Inspect engine',x:-3,z:-15,range:5,objective:'Inspect the stalled roadster.'},
 map:{name:'Check road map',x:-3,z:-15,range:5,objective:'Check the map in the roadster for the nearest town.'},
 wave:{name:'Flag down truck',x:7.4,z:-18,range:3,objective:'Stand on the shoulder and try to flag down the farm truck.'},
 pack:{name:'Collect satchel',x:-3,z:-15,range:5,objective:'The truck passed. Collect your satchel and jacket.'},
 fence:{name:'Climb farm fence',x:-18,z:-47,range:10.5,objective:'Follow the country road and cross the fence into the field.'},
 crop:{name:'Examine strange plants',x:-26,z:-45,range:3.2,objective:'Explore the field and examine the unusual plants.'},
 pipe:{name:'Inspect irrigation',x:-30.5,z:-50.5,range:3.8,objective:'Trace the irrigation pipes to the source of the strange liquid.'},
 farmer:{name:'Speak with farmer',x:-21,z:-41,range:3.4,objective:'The field feels wrong. Return toward the roadside and speak to the farmer.'}
});
const order=Object.keys(openingActions);
export function createOpeningProgress(){return {index:0,clues:[],truck:false,complete:false};}
export function nextOpeningAction(s){return s.complete||s.truck?null:openingActions[order[s.index]]??null;}
export function nearbyOpeningAction(s,x,z){const q=nextOpeningAction(s);if(!q)return false;return s.index===4?Math.abs(x-q.x)<2.3&&Math.abs(z-q.z)<q.range:Math.hypot(x-q.x,z-q.z)<q.range;}
const notes=['The roadster will not restart.','King’s Crossing is the nearest settlement.','A passing truck ignored Sharon.','Sharon is ready to continue on foot.','The fenced farm looks unusually quiet.','The unfamiliar plants grow in perfectly even rows.','The irrigation liquid resembles milk.','The farmer knows more than he says.'];
export function advanceOpening(s,x,z){if(!nearbyOpeningAction(s,x,z))return null;const id=order[s.index];if(id==='wave'){s.truck=true;return id;}s.clues.push(notes[s.index]);s.index++;s.complete=s.index>=order.length;return id;}
export function finishTruck(s){if(!s.truck||order[s.index]!=='wave')return false;s.truck=false;s.clues.push(notes[s.index]);s.index++;return true;}

// Non-combat presentation: a brief two-handed prop interaction, returning to locomotion.
export function createShovePresentation(){return {age:1,active:false};}
export function startShove(s){if(s.active)return false;s.age=0;s.active=true;return true;}
export function stepShove(s,dt,enabled=true){
 const was=s.age;
 s.age=Math.min(1,s.age+Math.max(0,Math.min(.06,dt))/.88);
 if(!enabled)s.age=1;
 const frames=[[0,0,0,0],[.19,.55,.13,.04],[.47,1,.19,.065],[.67,.62,.10,.03],[1,0,0,0]];
 let i=1;while(i<frames.length-1&&s.age>frames[i][0])i++;
 const a=frames[i-1],b=frames[i],u=(s.age-a[0])/(b[0]-a[0]),v=u*u*(3-2*u);
 const [weight,lean,dip]=a.slice(1).map((n,j)=>n+(b[j+1]-n)*v);
 const contact=enabled&&s.active&&was<.47&&s.age>=.47;s.active=s.age<1;
 return {weight,lean,dip,contact,active:s.active};
}
