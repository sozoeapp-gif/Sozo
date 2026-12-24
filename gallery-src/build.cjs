// Rebuild the portable file after changing the gallery or its art. Requires sharp.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
async function build() {
  let html = await fs.readFile(path.join(__dirname, 'gallery.template.html'), 'utf8');
  for (const [token, name] of [['NIGHT', 'night'], ['DAY', 'day'], ['DRIVER', 'driver'], ['ADMIN', 'admin']]) {
    const file = path.join(root, 'design', 'art', name + '.png');
    const encoded = await sharp(file).webp({quality:91}).toBuffer();
    html = html.replace('__' + token + '__', 'data:image/webp;base64,' + encoded.toString('base64'));
  }
  const source = name => fs.readFile(path.join(__dirname,name),'utf8');
  const styles = (await Promise.all(['flow.css','screens.css','assets.css','presentation.css','motion.css','skeleton.css'].map(source))).join('\n');
  const library = (await Promise.all(['inventory.js','sign-in.js','driver-setup.js','screens.js','timing.js','settings.js','account.js','support.js','orders.js','payment.js','driver-trip.js','driver-jobs.js','driver-listings.js','driver-review.js','admin-review.js','operations.js','admin-listings.js','admin-dispatch.js','admin-ledger.js','admin-cases.js','admin.js','driver-status.js','driver-work.js','request.js','carriers.js','quotes.js','presentation.js'].map(source))).join('\n');
  html = html.replace('/* SCREEN_LIBRARY */', () => library);
  const sheet = (await source('motion-assets.js'))+'\n'+(await source('assets.js'));
  html = html.replace('/* ASSET_SHEET */', () => sheet);
  const actions = (await Promise.all(['booking-state.js','journey.js','flow.js'].map(name =>
    fs.readFile(path.join(__dirname, name), 'utf8')))).join('\n');
  html = html.replace('</style>', () => styles + '</style>')
             .replace('</html>', () => '<script>' + actions + '</script></html>');
  await fs.mkdir(path.join(root, 'gallery'), {recursive:true});
  await fs.writeFile(path.join(root, 'gallery', 'index.html'), html);
}
build().catch(error => {console.error(error); process.exitCode = 1;});
