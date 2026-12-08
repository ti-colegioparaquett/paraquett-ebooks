// Markdown canônico (Pandoc) a partir do estado do estúdio. Usado no navegador (download do manuscrito)
// e no servidor local (server/export.js) para gerar EPUB, DOCX e PDF a partir do mesmo texto.
const BULLET=/^[•●▪◦‣–-]\s+/;
const NUMBER=/^(\d{1,3})[.)]\s+/;
const FILL=/^_{3,}$/;

// Escapa marcações inline; sequências de sublinhados (linhas para preencher) ficam literais.
function inline(text){
  return String(text??'')
    .replace(/[\\`*[\]<>$~^|@{}#]/g,'\\$&')
    .replace(/(?<!_)_(?!_)/g,'\\_');
}
// Escapa o início de uma linha comum para que não vire lista, citação ou divisória.
function line(text){
  const s=inline(text);
  if(FILL.test(text))return '\\'+s;
  return s.replace(/^([+-])(\s)/,'\\$1$2').replace(/^(\d+|[A-Za-z])([.)])(\s)/,'$1\\$2$3');
}
const isLabel=s=>s.length<=40&&!/_{3,}/.test(s)&&(/:$/.test(s)||!/[.!?…”"»)]$/.test(s));

function block(raw){
  const lines=raw.split('\n').map(l=>l.trim()).filter(Boolean);
  if(!lines.length)return '';
  const bullets=ls=>ls.map(l=>'- '+inline(l.replace(BULLET,''))).join('\n');
  if(lines.every(l=>BULLET.test(l)))return bullets(lines);
  if(lines.length>1&&lines.slice(1).every(l=>BULLET.test(l)))return `${isLabel(lines[0])?`**${inline(lines[0])}**`:line(lines[0])}\n\n${bullets(lines.slice(1))}`;
  if(lines.every(l=>NUMBER.test(l)))return lines.map(l=>`${l.match(NUMBER)[1]}. ${inline(l.replace(NUMBER,''))}`).join('\n');
  if(NUMBER.test(lines[0])&&lines.length>1&&!lines.slice(1).some(l=>NUMBER.test(l))){
    const n=lines[0].match(NUMBER)[1],pad=' '.repeat(n.length+2);
    return `${n}. **${inline(lines[0].replace(NUMBER,''))}**\\\n${lines.slice(1).map(l=>pad+inline(l)).join('\\\n')}`;
  }
  if(lines.length===1)return line(lines[0]);
  const [first,...rest]=lines;
  return [isLabel(first)?`**${inline(first)}**`:line(first),...rest.map(line)].join('\\\n');
}

// Registro "Rótulo / Chave: valor / Chave: valor". Dois ou mais registros seguidos com as mesmas
// chaves viram tabela (ex.: "Geralmente é fase" × "Merece atenção").
function record(raw){
  const lines=raw.split('\n').map(l=>l.trim()).filter(Boolean);
  if(lines.length<3||!isLabel(lines[0])||/:$/.test(lines[0]))return null;
  const pairs=lines.slice(1).map(l=>l.match(/^([^:]{2,40}):\s+(.+)$/));
  if(pairs.some(m=>!m))return null;
  return {label:lines[0],keys:pairs.map(m=>m[1]),values:pairs.map(m=>m[2])};
}
function table(records){
  const row=cells=>`| ${cells.join(' | ')} |`;
  return [row(['',...records[0].keys.map(k=>`**${inline(k)}**`)]),row(['----',...records[0].keys.map(()=>'--------')]),...records.map(r=>row([`**${inline(r.label)}**`,...r.values.map(inline)]))].join('\n');
}
// Corpo de uma página: blocos separados por linha em branco. A primeira linha repete o título da página
// no texto extraído; ela é omitida para não duplicar o título.
export function pageBody(page){
  const blocks=String(page?.text??'').replace(/\r\n?/g,'\n').split(/\n\s*\n/);
  if(blocks.length&&blocks[0].trim()===String(page?.title??'').trim())blocks.shift();
  const out=[];
  for(let i=0;i<blocks.length;i++){
    const first=record(blocks[i]);
    if(first){
      const group=[first];
      while(i+1<blocks.length){const next=record(blocks[i+1]);if(!next||next.keys.join('\n')!==first.keys.join('\n'))break;group.push(next);i++}
      if(group.length>1){out.push(table(group));continue}
    }
    out.push(block(blocks[i]));
  }
  return out.filter(Boolean).join('\n\n');
}

// A página 1 é a capa quando o título dela é o título da publicação. Nos formatos com capa gerada
// (EPUB e PDF) ela é substituída pela capa, e os itens em lista dela entram na arte.
export function coverInfo(project){
  const page=project.pages?.[0];
  const isCover=!!page&&String(page.title).trim()===String(project.title).trim();
  if(!isCover)return {isCover:false,kicker:'',bullets:[]};
  const lines=String(page.text).split('\n').map(l=>l.trim()).filter(Boolean);
  const kicker=lines[0]&&lines[0]!==String(project.title).trim()&&!BULLET.test(lines[0])?lines[0]:'';
  return {isCover:true,kicker,bullets:lines.filter(l=>BULLET.test(l)).map(l=>l.replace(BULLET,''))};
}

const yaml=s=>JSON.stringify(inline(s));
export function projectMarkdown(project,{skipCover=false}={}){
  const pages=(project.pages||[]).filter((p,i)=>!(skipCover&&i===0&&coverInfo(project).isCover));
  const meta=['---',`title: ${yaml(project.title)}`];
  if(project.subtitle)meta.push(`subtitle: ${yaml(project.subtitle)}`);
  if(project.author)meta.push(`author: ${yaml(project.author)}`);
  meta.push('lang: pt-BR','---');
  return `${meta.join('\n')}\n\n${pages.map(p=>{const body=pageBody(p);return `# ${inline(p.title||'Sem título')}${body?`\n\n${body}`:''}`}).join('\n\n')}\n`;
}
