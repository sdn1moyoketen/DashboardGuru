const fs = require('fs');

const html = fs.readFileSync('userHtml.html', 'utf8');

// Find all divs with class="page-section"
// Let's use a state-based parser or a regex that finds <div id="..." class="page-section"> and gets everything until its matching closing div.
// Since HTML can have nested divs, let's write a simple nested div extractor for each id.
const ids = [
  'dashboard',
  'siswa',
  'mapel',
  'jadwal',
  'absensi',
  'nilai',
  'jurnal',
  'tugasSiswa',
  'catatanSiswa',
  'piket',
  'refleksiMingguan',
  'inventaris',
  'rekap',
  'setting'
];

ids.forEach(id => {
  const searchStr = `id="${id}"`;
  const idx = html.indexOf(searchStr);
  if (idx === -1) {
    console.log(`Could not find section: ${id}`);
    return;
  }
  
  // Find the opening tag start <div before id="..."
  let divStart = html.lastIndexOf('<div', idx);
  if (divStart === -1) {
    console.log(`Could not find opening div for section: ${id}`);
    return;
  }
  
  // Now find the matching closing div by counting nest level
  let nest = 0;
  let currentIdx = divStart;
  let divEnd = -1;
  while (currentIdx < html.length) {
    if (html.slice(currentIdx, currentIdx + 4) === '<div') {
      nest++;
      currentIdx += 4;
    } else if (html.slice(currentIdx, currentIdx + 5) === '</div') {
      nest--;
      if (nest === 0) {
        divEnd = currentIdx + 6; // include '</div>'
        break;
      }
      currentIdx += 5;
    } else {
      currentIdx++;
    }
  }
  
  if (divEnd !== -1) {
    const content = html.slice(divStart, divEnd);
    console.log(`Extracted section ${id}. Length:`, content.length);
    fs.writeFileSync(`section_${id}.html`, content);
  } else {
    console.log(`Could not find closing div for section: ${id}`);
  }
});
