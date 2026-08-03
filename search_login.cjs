const fs = require('fs');
const html = fs.readFileSync('userHtml.html', 'utf8');

const regex = /<div[^>]*id="[^"]*login[^"]*"[\s\S]*?<\/div>/gi;
const matches = html.match(regex) || [];
console.log('Matches for div with id login:', matches.length);
matches.forEach((m, idx) => {
  console.log(`Match ${idx}:`, m.slice(0, 1000));
});

// Let's search for "username" or "password" input fields
const inputMatches = html.match(/<input[^>]*(?:type="password"|id="[^"]*(?:pass|user|login)[^"]*")[^>]*>/gi) || [];
console.log('\nInput fields related to login:');
inputMatches.forEach(i => console.log('  ', i));
