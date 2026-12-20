const fs = require('fs');
const s = fs.readFileSync('./pair.js', 'utf8');
console.log('has AFTER set diag:', s.includes('AFTER set — has:'));
console.log('has OPEN-HANDLER diag:', s.includes('OPEN-HANDLER has:'));
