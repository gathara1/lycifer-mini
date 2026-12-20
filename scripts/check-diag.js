const fs = require('fs');
const s = fs.readFileSync('./pair.js', 'utf8');
console.log('AFTER set diag:', s.includes('AFTER set — has:'));
console.log('OPEN-HANDLER diag:', s.includes('OPEN-HANDLER has:'));
