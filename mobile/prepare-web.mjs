// Web dosyalarını www/ klasörüne kopyalar; CDN kütüphanelerini uygulama içine alır,
// service worker ve reklam alanlarını uygulama sürümünde kapatır.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve('..'), WWW = path.resolve('www');
fs.rmSync(WWW, { recursive: true, force: true }); fs.mkdirSync(WWW + '/vendor', { recursive: true });
for (const f of ['index.html', 'app.js', 'utils.js', 'style.css', 'about-extra.css', 'gizlilik.html', 'manifest.json'])
  if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(WWW, f));
for (const d of ['assets', 'data', 'images', 'geo'])
  if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(WWW, d), { recursive: true });
const V = { 'd3@7.9.0/dist/d3.min.js': 'd3/dist/d3.min.js', 'leaflet@1.9.4/dist/leaflet.js': 'leaflet/dist/leaflet.js',
  'leaflet@1.9.4/dist/leaflet.css': 'leaflet/dist/leaflet.css', 'leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js': 'leaflet.markercluster/dist/leaflet.markercluster.js',
  'leaflet.markercluster@1.5.3/dist/MarkerCluster.css': 'leaflet.markercluster/dist/MarkerCluster.css', 'leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css': 'leaflet.markercluster/dist/MarkerCluster.Default.css' };
let html = fs.readFileSync(WWW + '/index.html', 'utf8');
for (const [cdn, local] of Object.entries(V)) {
  const name = path.basename(local); fs.copyFileSync('node_modules/' + local, WWW + '/vendor/' + name);
  html = html.split('https://cdn.jsdelivr.net/npm/' + cdn).join('./vendor/' + name);
}
fs.cpSync('node_modules/leaflet/dist/images', WWW + '/vendor/images', { recursive: true });
html = html.replace(/navigator\.serviceWorker\.register\([^)]*\)/g, 'Promise.resolve()')
  .replace(/<script src="https:\/\/yandex\.ru\/ads\/system\/context\.js"[^>]*><\/script>/, '')
  .replace(/<link rel="preconnect" href="https:\/\/cdn\.jsdelivr\.net"[^>]*>/, '')
  .replace('<body', '<body data-app="android"').replace(/<body([^>]*)class="/, '<body$1class="ads-off ');
if (!/class="[^"]*ads-off/.test(html.match(/<body[^>]*>/)[0])) html = html.replace(/<body([^>]*)>/, '<body$1 class="ads-off">');
fs.writeFileSync(WWW + '/index.html', html);
let js = fs.readFileSync(WWW + '/app.js', 'utf8');
js = js.replace(/if \('serviceWorker' in navigator\) \{/, "if (false && 'serviceWorker' in navigator) {");
fs.writeFileSync(WWW + '/app.js', js);
const left = html.match(/https:\/\/cdn\.jsdelivr[^"']*/g); console.log('www hazır', left ? 'KALAN CDN: ' + left : '');
