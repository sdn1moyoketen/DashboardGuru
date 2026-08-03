const fs = require('fs');

const content = fs.readFileSync('script_1.js', 'utf8');

// Find the start of the argument
const prefix = 'goog.script.init("';
const startIndex = content.indexOf(prefix);
if (startIndex !== -1) {
  console.log('Found start at:', startIndex);
  const dataStart = startIndex + prefix.length;
  // Let's find the closing quote and paren. In GAS, the argument is a single huge double-quoted string.
  // The end of the string will be "); which is followed by })(); or similar, or just ");
  // Let's search for "); from the end of the file backwards, or find the next occurrence of "); that is followed by the end of the script.
  // Let's find all occurrences of "); and see which one is the real end.
  let endIndex = -1;
  let searchIndex = dataStart;
  while (true) {
    const idx = content.indexOf('");', searchIndex);
    if (idx === -1) break;
    // Check if there is another "); after this. If not, or if this is the last one in this script block.
    // In our case, let's see if thisIdx has no more "); or we can just find the last "); in the file.
    endIndex = idx;
    searchIndex = idx + 1;
  }
  
  if (endIndex !== -1) {
    console.log('Found end at:', endIndex);
    const escapedData = content.slice(dataStart, endIndex);
    console.log('Escaped data length:', escapedData.length);
    
    // Now decode the escaped data.
    // The data is a Javascript string literal with hex escapes: \x22, \x7b, etc.
    // Let's decode it by replacing hex escapes.
    let decoded = escapedData.replace(/\\x([0-9A-Fa-f]{2})/g, (match, hex) => {
      return String.fromCharCode(parseInt(hex, 16));
    });
    
    // Also, inside the decoded string, there might be backslash escapes like \" or \\ or \n.
    // Let's write the raw decoded string first
    fs.writeFileSync('raw_decoded_full.json', decoded);
    console.log('Wrote raw_decoded_full.json. Length:', decoded.length);
    
    // Now let's try to parse it as JSON
    try {
      const parsed = JSON.parse(decoded);
      console.log('SUCCESS: Parsed JSON!');
      if (parsed.userHtml) {
        fs.writeFileSync('userHtml.html', parsed.userHtml);
        console.log('Wrote userHtml.html. Length:', parsed.userHtml.length);
      } else {
        console.log('userHtml not found in JSON keys:', Object.keys(parsed));
      }
    } catch (e) {
      console.log('JSON parsing failed:', e.message);
      // Let's do regex or manual extraction of userHtml from decoded
      const searchStr = '"userHtml":"';
      const userHtmlStartIdx = decoded.indexOf(searchStr);
      if (userHtmlStartIdx !== -1) {
        console.log('Found userHtml in decoded at:', userHtmlStartIdx);
        const htmlStart = userHtmlStartIdx + searchStr.length;
        // The HTML string is escaped inside the JSON. Let's find the closing quote of userHtml.
        // It's a JSON string, so we find the unescaped closing quote: a " that is not preceded by an odd number of backslashes,
        // followed by a comma or brace.
        let htmlEnd = -1;
        for (let i = htmlStart; i < decoded.length; i++) {
          if (decoded[i] === '"') {
            // Count backslashes before this quote
            let bsCount = 0;
            let j = i - 1;
            while (j >= htmlStart && decoded[j] === '\\') {
              bsCount++;
              j--;
            }
            if (bsCount % 2 === 0) {
              // This is an unescaped double quote!
              // Let's verify if it is followed by , or } to be sure it's the end of the JSON field
              const nextChar = decoded[i+1];
              if (nextChar === ',' || nextChar === '}') {
                htmlEnd = i;
                break;
              }
            }
          }
        }
        
        if (htmlEnd !== -1) {
          console.log('Found htmlEnd at:', htmlEnd);
          const escapedHtml = decoded.slice(htmlStart, htmlEnd);
          console.log('Escaped HTML length:', escapedHtml.length);
          // Unescape backslash escapes
          let html = escapedHtml
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\"/g, '"')
            .replace(/\\'/g, "'")
            .replace(/\\\\/g, '\\')
            .replace(/\\\//g, '/');
          fs.writeFileSync('userHtml.html', html);
          console.log('Wrote userHtml.html via manual JSON string parsing!');
        } else {
          console.log('Could not find htmlEnd');
        }
      }
    }
  } else {
    console.log('Could not find goog.script.init start');
  }
} else {
  console.log('goog.script.init start not found');
}
