import { readFileSync, writeFileSync } from 'node:fs';

const path = name => new URL(name, import.meta.url);
const text = name => readFileSync(path(name), 'utf8');
const modules = ['pixel', 'scene', 'sprites', 'title', 'combat', 'view', 'main'];
const code = modules.map(name => text('src/' + name + '.js')).join('\n');
const audio = readFileSync(path('assets/theme.mp3')).toString('base64');
const html = text('src/frame.html')
  .replace('/*SCRIPT*/', () => code)
  .replace('THEME_URI', 'data:audio/mpeg;base64,' + audio);
if (process.argv.includes('--check')) {
  if (text('docs/index.html') !== html) throw new Error('Run node build.mjs to refresh docs/index.html');
  console.log('Published game matches the sources.');
} else {
  writeFileSync(path('docs/index.html'), html);
  console.log('Built docs/index.html');
}
