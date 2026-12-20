const fs = require('fs');
const s = fs.readFileSync('./pair.js', 'utf8');
console.log('has watchdog re-register:', s.includes('RE-REGISTER the 30s health-check watchdog'));
console.log('watchdog interval count:', (s.match(/healthCheckInterval = setInterval/g) || []).length);
