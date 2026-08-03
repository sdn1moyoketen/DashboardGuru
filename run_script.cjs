const fs = require('fs');

let mockEl = {
  onload: null
};

// Mock browser globals
global.document = {
  getElementById: function(id) {
    console.log('Mock getElementById called for:', id);
    return mockEl;
  }
};

// Mock goog.script.init
global.goog = {
  script: {
    init: function(dataString) {
      console.log('Received data in goog.script.init. Length:', dataString.length);
      try {
        const parsed = JSON.parse(dataString);
        console.log('Successfully parsed JSON!');
        if (parsed.userHtml) {
          fs.writeFileSync('userHtml.html', parsed.userHtml);
          console.log('Wrote userHtml.html. Length:', parsed.userHtml.length);
        } else {
          console.log('userHtml not found in keys:', Object.keys(parsed));
        }
      } catch (e) {
        console.log('JSON parse failed in callback:', e.message);
        fs.writeFileSync('raw_data_string.txt', dataString);
      }
    }
  }
};

// Now load the script
console.log('Running script_1.js...');
require('./script_1.js');
console.log('Finished running script_1.js');

// Trigger onload manually
if (mockEl.onload) {
  console.log('Triggering mockEl.onload manually...');
  mockEl.onload();
} else {
  console.log('mockEl.onload was not set!');
}
