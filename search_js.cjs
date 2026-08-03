const fs = require('fs');

const html = fs.readFileSync('userHtml.html', 'utf8');

// Find all script blocks
const scripts = html.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) || [];
console.log('Number of scripts:', scripts.length);

// The large inline script is the last one
const js = scripts[scripts.length - 1];
console.log('Large script length:', js.length);

console.log('Searching for login functions...');

// Search for prosesLogin
let processIdx = js.indexOf('prosesLogin');
if (processIdx !== -1) {
  console.log('Found prosesLogin! Slice around it:');
  console.log(js.slice(processIdx - 100, processIdx + 1200));
} else {
  console.log('prosesLogin keyword not found');
}

// Search for "cekLogin" or password checking
let checkIdx = js.indexOf('cekLogin');
if (checkIdx !== -1) {
  console.log('\nFound cekLogin! Slice around it:');
  console.log(js.slice(checkIdx - 100, checkIdx + 1200));
}

// Search for default credentials in code
console.log('\nSearching for default username or password variables...');
let adminIdx = 0;
while (true) {
  adminIdx = js.indexOf('admin', adminIdx);
  if (adminIdx === -1) break;
  console.log(`- "admin" at index ${adminIdx}:`, js.slice(adminIdx - 50, adminIdx + 100));
  adminIdx += 5;
}

// Search for "login" in general
let loginIdx = 0;
let count = 0;
while (count < 5) {
  loginIdx = js.indexOf('login', loginIdx);
  if (loginIdx === -1) break;
  console.log(`- "login" at index ${loginIdx}:`, js.slice(loginIdx - 20, loginIdx + 100));
  loginIdx += 5;
  count++;
}
