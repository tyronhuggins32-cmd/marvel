// Annual 18 pp.19–21 court ceremony. Dedicated, authored named characters;
// keeps original ceremonial anchor positions and existing update interface.
import {createInhumanCast} from './inhuman-cast.js?v=267';
export function createRoyalCeremony(T,parent,_buildCivilian){
 const cast=createInhumanCast(T,parent,{ceremonial:true,anchors:{medusa:[-1.1,38],bolt:[1.1,38],celebrant:[0,39.25]},mobile:typeof window!=='undefined'&&Math.min(window.innerWidth,window.innerHeight)<520});
 return {group:cast.group,actors:cast.actors,update:(dt,phase)=>cast.update(dt,{phase})};
}
