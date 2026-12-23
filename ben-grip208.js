// Visual-only hand presets for existing ordinary carry interactions.
// These affect finger-bone posing; prop attachment and release physics are
// owned by the existing game and are deliberately not changed here.
const styles=Object.freeze({
 none:{name:'relaxed',curl:.44,spread:0},
 support:{name:'broad two-handed support',curl:.68,spread:.035},
 round:{name:'rounded object cradle',curl:.88,spread:.012},
 square:{name:'box-shaped carry',curl:.80,spread:.021},
 furniture:{name:'wide object cradle',curl:.74,spread:.027}
});
export function benGrip208(prop,holding=false){
 if(!holding||!prop)return styles.none;
 if(prop.car)return styles.support;
 const kind=prop.m?.geometry?.type||'';
 if(kind==='CylinderGeometry'||kind==='SphereGeometry')return styles.round;
 if(kind==='BoxGeometry')return styles.square;
 return styles.furniture;
}
