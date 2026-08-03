const fs = require('fs');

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
  const file = `section_${id}.html`;
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  console.log(`\n=================== SECTION: ${id.toUpperCase()} ===================`);
  
  // Find all cards or headers
  const cardHeaders = content.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi) || [];
  console.log('Headers:');
  cardHeaders.forEach(h => console.log('  ', h.replace(/<[^>]*>/g, '').trim()));
  
  // Find all buttons with their texts or IDs
  const buttons = content.match(/<button[^>]*>([\s\S]*?)<\/button>/gi) || [];
  console.log('Buttons:');
  buttons.forEach(b => {
    const text = b.replace(/<[^>]*>/g, '').trim();
    const idMatch = b.match(/id="([^"]*)"/);
    const onclickMatch = b.match(/onclick="([^"]*)"/);
    console.log(`   - Text: "${text}" | ID: ${idMatch ? idMatch[1] : 'none'} | OnClick: ${onclickMatch ? onclickMatch[1] : 'none'}`);
  });
  
  // Find all inputs / selects with name or id
  const inputs = content.match(/<(input|select)[^>]*>/gi) || [];
  console.log('Form Inputs/Controls:');
  inputs.forEach(i => {
    const idMatch = i.match(/id="([^"]*)"/);
    const nameMatch = i.match(/name="([^"]*)"/);
    const placeholderMatch = i.match(/placeholder="([^"]*)"/);
    const typeMatch = i.match(/type="([^"]*)"/);
    console.log(`   - Tag: <${i.slice(1, 10).trim()}... | Type: ${typeMatch ? typeMatch[1] : 'none'} | ID: ${idMatch ? idMatch[1] : 'none'} | Name: ${nameMatch ? nameMatch[1] : 'none'} | Placeholder: ${placeholderMatch ? placeholderMatch[1] : 'none'}`);
  });
});
