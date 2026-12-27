// Single-frame GPU backpressure: never queue stale camera views faster than
// the device can display them. Simulation and input continue every RAF.
export function createGpuPacer271(renderer,enabled=true){
 let gl=enabled?renderer.getContext():null,fence=null,disabled=!gl||typeof gl.fenceSync!=='function'||typeof gl.clientWaitSync!=='function',skipped=0,submitted=0;
 function clear(){if(fence){try{gl.deleteSync(fence)}catch{}fence=null;}}
 function ready(force=false){
  if(disabled||force||!fence)return true;
  try{const status=gl.clientWaitSync(fence,0,0);if(status===gl.TIMEOUT_EXPIRED){skipped++;return false;}clear();if(status===gl.WAIT_FAILED)disabled=true;return true;}
  catch{clear();disabled=true;return true;}
 }
 function afterDraw(){
  submitted++;if(disabled)return;
  try{clear();fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!fence){disabled=true;return;}gl.flush();}
  catch{clear();disabled=true;}
 }
 return {ready,afterDraw,clear,metrics:()=>({disabled,skipped,submitted})};
}
