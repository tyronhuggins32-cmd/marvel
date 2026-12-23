/* Compatibility entry point: the connected campaign now includes the
   expanded playable lunar prologue and investigation. Run the current
   end-to-end fixture rather than bypassing the new story. */
if(!process.env.ROYAL_ONLY)process.env.CONNECTED='1';
require('./annual18-expansion189-smoke.cjs');
