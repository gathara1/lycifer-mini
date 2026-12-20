const fs = require('fs');
const s = fs.readFileSync('./case.js', 'utf8');
console.log('has JID-CAPTURE:', s.includes('JID-CAPTURE'));
console.log('has _CHANNEL_URL:', s.includes('_CHANNEL_URL'));
console.log('forwardedNewsletterMessageInfo occurrences:', (s.match(/forwardedNewsletterMessageInfo/g) || []).length);
