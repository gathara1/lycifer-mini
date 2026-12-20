const sb = require('../session-db');
(async () => {
  const nums = ['254716609965'];
  for (const n of nums) {
    try { await sb.deleteSessionCreds(n); console.log('creds deleted:', n); } catch (e) { console.log('err delete:', e.message); }
    try { await sb.removeLinkedNumber(n); console.log('unlinked:', n); } catch (e) { console.log('err unlink:', e.message); }
  }
  try { const list = await sb.getActiveLinkedNumbers(); console.log('linked now:', list); } catch (e) { console.log('err list:', e.message); }
  process.exit(0);
})();
