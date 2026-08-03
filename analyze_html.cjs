const fs = require('fs');

const html = fs.readFileSync('userHtml.html', 'utf8');

console.log('HTML Length:', html.length);

// 1. Look for stylesheets / frameworks imported
console.log('\n--- HEAD LINK TAGS ---');
const links = html.match(/<link[^>]*>/gi) || [];
links.forEach(l => console.log(' ', l));

// 2. Look for style blocks
const styles = html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || [];
console.log('\nNumber of style blocks:', styles.length);
if (styles.length > 0) {
  console.log('Style block 0 length:', styles[0].length);
  // Let's print some of the key CSS selectors
  console.log('First 500 chars of style block 0:');
  console.log(styles[0].slice(0, 800));
}

// 3. Look for the main layout elements (e.g., div elements with key classes or IDs)
console.log('\n--- KEY UI CONTAINERS / ELEMENTS ---');
const matches = html.match(/<div[^>]+(?:id|class)="[^"]*"(?:[^>]*>)/gi) || [];
// Filter down to interesting ones
const keyIds = ['sidebar', 'wrapper', 'content', 'nav', 'menu', 'container', 'login', 'dashboard', 'siswa', 'guru', 'jadwal', 'absensi', 'nilai', 'rekap', 'jurnal'];
matches.forEach(m => {
  if (keyIds.some(id => m.toLowerCase().includes(id))) {
    console.log(' ', m);
  }
});

// 4. Find all sections or tabs
console.log('\n--- NAVIGATION TABS / VIEWS ---');
const tabMatches = html.match(/class="[^"]*nav-link[^"]*"[^>]*>/gi) || [];
tabMatches.forEach(t => console.log(' ', t));

// Let's also search for id="v-..." or data-tab or onclick handlers that switch views
const viewIds = html.match(/id="v-[^"]*"/gi) || [];
console.log('View container IDs found:', viewIds);

// 5. Check if there are script blocks in the body
const bodyScripts = html.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) || [];
console.log('\nNumber of script blocks in HTML:', bodyScripts.length);
bodyScripts.forEach((s, idx) => {
  console.log(`Script ${idx} length:`, s.length);
  if (s.length > 1000) {
    // Print first 500 chars and last 500 chars of large scripts
    console.log(`Script ${idx} sample:`);
    console.log(s.slice(0, 500));
    console.log('...');
    console.log(s.slice(-500));
  }
});
