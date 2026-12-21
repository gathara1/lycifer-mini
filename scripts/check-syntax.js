const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('./case.js', 'utf8');
try {
    new vm.Script(src);
    console.log('✅ case.js parses cleanly');
} catch (e) {
    console.error('❌ PARSE ERROR:', e.message);
    console.error('STACK:', e.stack);
}
