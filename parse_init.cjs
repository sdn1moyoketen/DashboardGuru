const fs = require('fs');

const content = fs.readFileSync('script_1.js', 'utf8');

// Look for goog.script.init
const initMatch = content.match(/goog\.script\.init\(([\s\S]*?)\);/);
if (initMatch) {
  console.log('Found goog.script.init!');
  const arg = initMatch[1];
  console.log('Argument length:', arg.length);
  // It is often a JSON-like string, possibly with escaped characters like \x7b
  // Let's decode it
  let decoded = arg;
  if (decoded.startsWith('"') && decoded.endsWith('"')) {
    // It's a string, we can parse it as a JS string
    try {
      decoded = eval(arg);
    } catch (e) {
      console.log('Eval failed, trying manual replace');
      decoded = decoded
        .replace(/\\x([0-9A-Fa-f]{2})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16)))
        .replace(/\\u([0-9A-Fa-f]{4})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16)));
    }
  }
  
  console.log('Decoded length:', decoded.length);
  fs.writeFileSync('decoded_init.json', decoded);
  console.log('Wrote decoded_init.json');
  
  try {
    const parsed = JSON.parse(decoded);
    console.log('Keys in parsed:', Object.keys(parsed));
    if (parsed.clientSideProperties) {
      console.log('Keys in clientSideProperties:', Object.keys(parsed.clientSideProperties));
    }
  } catch (e) {
    console.log('JSON parse failed:', e.message);
  }
} else {
  console.log('goog.script.init not found');
}
