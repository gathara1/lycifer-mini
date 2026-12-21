const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('./case.js', 'utf8');
try {
    new vm.Script(src);
    console.log('OK — case.js parses');
} catch (e) {
    console.error('PARSE ERROR:', e.message);
    console.error('STACK:', e.stack);
}
