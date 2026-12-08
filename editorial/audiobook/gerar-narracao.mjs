// Gera o texto de síntese do audiolivro: lê roteiro-narracao.md (texto legível) e pronuncias.json,
// escreve um cap-*.txt por capítulo, narracao-completa.txt e capitulos.json (títulos para o M4B).
// Uso: node editorial/audiobook/gerar-narracao.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const dir=path.dirname(new URL(import.meta.url).pathname);
const src=readFileSync(path.join(dir,'roteiro-narracao.md'),'utf8').replace(/<!--[\s\S]*?-->/g,'');
const {substituicoes}=JSON.parse(readFileSync(path.join(dir,'pronuncias.json'),'utf8'));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&');
const speak=t=>substituicoes.reduce((acc,[from,to])=>acc.replace(new RegExp(`(?<![\\p{L}\\p{N}])${esc(from)}(?![\\p{L}\\p{N}])`,'gu'),to),t);
const chapters=[];
for(const block of src.split(/^@@ /m).slice(1)){
  const [head,...body]=block.split('\n');
  const [file,title]=head.split('|').map(s=>s.trim());
  const text=body.join('\n').trim().replace(/\n{3,}/g,'\n\n');
  if(/\[(confirmar|validar)/i.test(text))throw Error(`Marcador pendente em ${file}`);
  const out=speak(text).replace(/"/g,'')+'\n';
  writeFileSync(path.join(dir,`${file}.txt`),out);
  chapters.push({file:`${file}.txt`,title,chars:out.length});
}
writeFileSync(path.join(dir,'narracao-completa.txt'),chapters.map(c=>readFileSync(path.join(dir,c.file),'utf8')).join('\n'));
writeFileSync(path.join(dir,'capitulos.json'),JSON.stringify(chapters,null,1)+'\n');
console.log(chapters.map(c=>`${c.file}\t${c.chars}`).join('\n'));
