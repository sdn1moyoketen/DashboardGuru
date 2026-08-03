const fs = require('fs');

let raw = fs.readFileSync('decoded_init.json', 'utf8').trim();

// Strip outer quotes if any
if (raw.startsWith('"') && raw.endsWith('"')) {
  raw = raw.slice(1, -1);
}

// Convert hex escapes \\xHH first
raw = raw.replace(/\\x([0-9A-Fa-f]{2})/g, (match, hex) => {
  return String.fromCharCode(parseInt(hex, 16));
});

// Now write it to raw_decoded.json
fs.writeFileSync('raw_decoded.json', raw);
console.log('Wrote raw_decoded.json');

try {
  const parsed = JSON.parse(raw);
  console.log('Success parsing JSON!');
  if (parsed.userHtml) {
    fs.writeFileSync('userHtml.html', parsed.userHtml);
    console.log('Wrote userHtml.html. Length:', parsed.userHtml.length);
  } else {
    console.log('No userHtml in parsed object. Keys:', Object.keys(parsed));
  }
} catch (e) {
  console.log('JSON parse failed:', e.message);
  // Let's do manual search for "userHtml" in raw_decoded.json
  const decoded = fs.readFileSync('raw_decoded.json', 'utf8');
  const userHtmlIndex = decoded.indexOf('"userHtml":');
  if (userHtmlIndex !== -1) {
    console.log('Found "userHtml": at position', userHtmlIndex);
    // Find the value, which starts with a double quote
    let valueStart = decoded.indexOf('"', userHtmlIndex + 11);
    if (valueStart !== -1) {
      valueStart += 1;
      // Find the end of the string, which is unescaped double quote
      let valueEnd = -1;
      for (let i = valueStart; i < decoded.length; i++) {
        if (decoded[i] === '"' && decoded[i-1] !== '\\') {
          valueEnd = i;
          break;
        }
      }
      if (valueEnd !== -1) {
        let userHtmlStr = decoded.slice(valueStart, valueEnd);
        console.log('Extracted userHtml string length:', userHtmlStr.length);
        // Replace escapes in the HTML string
        let html = userHtmlStr
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\"/g, '"')
          .replace(/\\'/g, "'")
          .replace(/\\\\/g, '\\')
          .replace(/\\\//g, '/');
        fs.writeFileSync('userHtml.html', html);
        console.log('Wrote extracted userHtml.html via manual scan');
      }
    }
  } else {
    console.log('Could not find userHtml in raw_decoded.json');
  }
}
