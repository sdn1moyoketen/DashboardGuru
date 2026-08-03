const fs = require('fs');
const content = fs.readFileSync('raw_decoded_full.json', 'utf8');
for (let i = 2150; i < 2200; i++) {
  console.log(`${i}: ${JSON.stringify(content[i])}`);
}
