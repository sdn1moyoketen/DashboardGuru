const fs = require('fs');

// The file decoded_init.json contains a JSON-like string which was not fully parsed because of hex/octal escapes
// Let's read it and properly unescape it
let content = fs.readFileSync('decoded_init.json', 'utf8');

// The file actually starts with a double quote and ends with a double quote as a JS string.
// Let's unescape hex escapes: e.g. \x7b -> {
content = content.replace(/\\x([0-9A-Fa-f]{2})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16)));
content = content.replace(/\\u([0-9A-Fa-f]{4})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16)));

// Now, it's a JSON string. Let's parse it.
try {
  // If it still starts and ends with double quotes, remove them or parse as string
  if (content.startsWith('"') && content.endsWith('"')) {
    content = JSON.parse(content);
  }
  
  const parsed = JSON.parse(content);
  console.log('Successfully parsed JSON!');
  if (parsed.userHtml) {
    console.log('Found userHtml! Length:', parsed.userHtml.length);
    // Write the raw HTML
    fs.writeFileSync('userHtml.html', parsed.userHtml);
    console.log('Wrote userHtml.html');
  } else {
    console.log('userHtml field not found in parsed JSON');
  }
} catch (e) {
  console.error('Error parsing decoded JSON:', e.message);
  // Fallback: extract userHtml using regex
  const userHtmlMatch = content.match(/"userHtml"\s*:\s*"([\s\S]*?)"\s*(,\s*"|$)/);
  if (userHtmlMatch) {
    console.log('Regex extracted userHtml. Length:', userHtmlMatch[1].length);
    let rawHtml = userHtmlMatch[1]
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\')
      .replace(/\\\//g, '/');
    fs.writeFileSync('userHtml.html', rawHtml);
    console.log('Wrote extracted userHtml.html');
  } else {
    console.log('Regex extraction failed');
  }
}
