// Optional local-only, nonblocking GPU elapsed-time samples. WebGL timer
// queries are not available on every Safari/device; missing is not zero.
export function createGpuTiming276(renderer,enabled=false){
 const gl=renderer.getContext?.();
 let ext=null;if(enabled&&gl?.createQuery)try{ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')}catch{}
 const pending=[],values=[];let count=0,active=null,disjoint=0;
 function poll(){
  if(!ext||!pending.length)return;
  try{
   if(!gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE))return;
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){disjoint++;for(const q of pending)gl.deleteQuery(q);pending.length=values.length=0;return;}
   while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
    const q=pending.shift(),ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(Number.isFinite(ms)&&ms>=0){values.push(ms);if(values.length>64)values.shift();}
   }
  }catch{ext=null;}
 }
 function begin(){if(!ext)return;poll();if(active||pending.length>=2||count++%12!==0)return;
  try{const q=gl.createQuery();if(!q)return;gl.beginQuery(ext.TIME_ELAPSED_EXT,q);active=q;}catch{ext=null;}}
 function end(){if(!active||!ext)return;try{gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);}catch{ext=null;}active=null;}
 function metrics(){if(!ext)return {supported:false,samples:0};const s=values.slice().sort((a,b)=>a-b),at=q=>s.length?Math.round(s[Math.floor((s.length-1)*q)]*10)/10:null;return {supported:true,samples:s.length,median:at(.5),p95:at(.95),worst:at(1),disjoint,pending:pending.length};}
 return {begin,end,metrics};
}
