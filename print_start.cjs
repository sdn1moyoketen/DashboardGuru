const fs = require('fs');
const content = fs.readFileSync('raw_decoded.json', 'utf8');
console.log('START OF FILE:', content.slice(0, 500));
console.log('END OF FILE:', content.slice(-500));
