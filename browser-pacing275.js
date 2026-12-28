// Mobile browser compositors already present the WebGL drawing buffer
// through requestAnimationFrame. Avoid a synchronous clientWaitSync/gl.flush
// pair between every view, which can stall Safari/ANGLE's main thread.
// The adaptive budget tracks actual submission duration and RAF cadence.
export function createBrowserPacer275(renderer,enabled=true,now=()=>performance.now()){
 let skipped=0,submitted=0,at=0,elapsed=0,last=0;
 function ready(force=false){if(!enabled||force)return true;at=now();return true;}
 function afterDraw(){const t=now();submitted++;const cost=at?Math.max(0,t-at)/1000:0;elapsed=elapsed?elapsed*.7+cost*.3:cost;last=t;at=0;}
 return {ready,afterDraw,clear(){elapsed=0;at=0;last=0;},pressure(){return Math.min(.25,elapsed);},metrics:()=>({disabled:!enabled,native:true,skipped,submitted,gpuElapsed:0,submissionCPU:elapsed})};
}
