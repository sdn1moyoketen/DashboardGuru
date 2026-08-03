const https = require('https');
const fs = require('fs');

function fetch(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    }).on('error', reject);
  });
}

async function main() {
  const url = 'https://script.google.com/macros/s/AKfycbzz3lbN5kcoyTAwfAWeCu805DDeUcb6Hz83W2yuD5vYTeHjkd7X5-dxvOnZlN3E-_LQ/exec';
  let res = await fetch(url);
  if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
    res = await fetch(res.headers.location);
  }
  
  console.log('Body length:', res.body.length);
  fs.writeFileSync('main.html', res.body);
  
  // Find all <script> contents
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let index = 0;
  while ((match = scriptRegex.exec(res.body)) !== null) {
    const content = match[1];
    console.log(`Script ${index} length:`, content.length);
    // Write any large scripts to disk
    if (content.length > 5000) {
      fs.writeFileSync(`script_${index}.js`, content);
      console.log(`Wrote script_${index}.js`);
    }
    index++;
  }
}

main().catch(console.error);
