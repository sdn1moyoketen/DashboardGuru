const fs = require('fs');
const content = fs.readFileSync('raw_decoded_full.json', 'utf8');
console.log('CHARS AROUND 2171:');
console.log(content.slice(2120, 2220));
