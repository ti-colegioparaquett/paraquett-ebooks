// Exportação local EPUB / DOCX / PDF. O navegador envia o projeto; o servidor do Vite escreve os
// arquivos em output/export/<uuid>/, roda pandoc (e tectonic para PDF) sem shell, devolve o arquivo
// e apaga a pasta temporária. Mesmo modelo de proteção do audiobook: origem, tamanho e um job por vez.
import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile,rm,readdir,access,stat,constants} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {inflateSync} from 'node:zlib';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {projectMarkdown,coverInfo} from '../src/markdown.js';

const root=process.cwd(), output=path.join(root,'output/export'), fontDir=path.join(output,'fonts');
const FORMATS={epub:'application/epub+zip',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pdf:'application/pdf'};
const MAX_BODY=8_000_000, TIMEOUT=Number(process.env.EXPORT_TIMEOUT_MS)||240_000;
const ENV_PATH=[process.env.PATH,'/opt/homebrew/bin','/usr/local/bin','/usr/bin','/bin'].filter(Boolean).join(path.delimiter);
const BRAND={primary:'#c8102e',paper:'#ffffff',accent:'#ffc928',text:'#3c3f46',ink:'#1b1c20',muted:'#5d616b',heading:'Baloo 2',body:'Montserrat'};
const FONT_CHOICES=['Baloo 2','Montserrat','Georgia','Palatino','Arial','Verdana'];
// Arquivos estáticos (subconjunto latin, cobre pt-BR) do @fontsource. OFL 1.1 permite embutir e converter.
const FONT_FILES={
  'Baloo2-Bold':'baloo-2/files/baloo-2-latin-700-normal',
  'Baloo2-ExtraBold':'baloo-2/files/baloo-2-latin-800-normal',
  'Montserrat-Medium':'montserrat/files/montserrat-latin-500-normal',
  'Montserrat-MediumItalic':'montserrat/files/montserrat-latin-500-italic',
  'Montserrat-SemiBold':'montserrat/files/montserrat-latin-600-normal',
  'Montserrat-Bold':'montserrat/files/montserrat-latin-700-normal',
  'Montserrat-BoldItalic':'montserrat/files/montserrat-latin-700-italic',
  'Montserrat-ExtraBold':'montserrat/files/montserrat-latin-800-normal'};
const fontsource=name=>path.join(root,'node_modules/@fontsource',FONT_FILES[name]);

// ---------- ferramentas ----------
async function which(cmd){for(const dir of ENV_PATH.split(path.delimiter)){const f=path.join(dir,cmd);try{await access(f,constants.X_OK);return f}catch{}}return null}
export async function tools(){const [pandoc,tectonic,rsvg,qlmanage,zip,unzip]=await Promise.all(['pandoc','tectonic','rsvg-convert','qlmanage','zip','unzip'].map(which));return {pandoc,tectonic,rsvg,qlmanage,zip,unzip};}
const FRIENDLY={pandoc:'pandoc não encontrado. Instale com “brew install pandoc” e reinicie o estúdio.',tectonic:'tectonic não encontrado. Instale com “brew install tectonic” para gerar PDF.',zip:'zip/unzip não encontrados; não foi possível preparar o modelo de estilos do DOCX.',unzip:'zip/unzip não encontrados; não foi possível preparar o modelo de estilos do DOCX.'};
function run(cmd,args,{cwd,env}={}){return new Promise((resolve,reject)=>{
  let log='';const child=spawn(cmd,args,{cwd,env:{...process.env,PATH:ENV_PATH,...env},shell:false});
  const timer=setTimeout(()=>{child.kill('SIGKILL');reject(Error(`${path.basename(cmd)} excedeu o tempo limite de ${Math.round(TIMEOUT/1000)} s.`))},TIMEOUT);
  const add=c=>{log=(log+c).slice(-6000)};child.stdout.on('data',add);child.stderr.on('data',add);
  child.on('error',e=>{clearTimeout(timer);reject(e.code==='ENOENT'?Error(FRIENDLY[path.basename(cmd)]||`${path.basename(cmd)} não encontrado.`):e)});
  child.on('close',code=>{clearTimeout(timer);code===0?resolve(log):reject(Object.assign(Error(`${path.basename(cmd)} falhou (código ${code}).`),{log}))});
})}

// ---------- fontes: WOFF 1.0 (zlib) → TTF, sem dependências ----------
export function woffToSfnt(buf){
  if(buf.toString('latin1',0,4)!=='wOFF')throw Error('Arquivo WOFF inválido.');
  const flavor=buf.readUInt32BE(4),n=buf.readUInt16BE(12),tables=[];
  for(let i=0;i<n;i++){const o=44+i*20,tag=buf.subarray(o,o+4),offset=buf.readUInt32BE(o+4),comp=buf.readUInt32BE(o+8),orig=buf.readUInt32BE(o+12),checksum=buf.readUInt32BE(o+16);const raw=buf.subarray(offset,offset+comp);tables.push({tag,checksum,data:comp<orig?inflateSync(raw):Buffer.from(raw)})}
  tables.sort((a,b)=>Buffer.compare(a.tag,b.tag));
  let pow=1,log2=0;while(pow*2<=n){pow*=2;log2++}
  const head=Buffer.alloc(12+16*n);head.writeUInt32BE(flavor,0);head.writeUInt16BE(n,4);head.writeUInt16BE(pow*16,6);head.writeUInt16BE(log2,8);head.writeUInt16BE(n*16-pow*16,10);
  let offset=head.length;const body=[];
  tables.forEach((t,i)=>{const e=12+i*16;t.tag.copy(head,e);head.writeUInt32BE(t.checksum,e+4);head.writeUInt32BE(offset,e+8);head.writeUInt32BE(t.data.length,e+12);const padded=Buffer.alloc((t.data.length+3)&~3);t.data.copy(padded);body.push(padded);offset+=padded.length});
  return Buffer.concat([head,...body]);
}
let fontsReady;
function ensureFonts(){return fontsReady??=(async()=>{await mkdir(fontDir,{recursive:true});for(const name of Object.keys(FONT_FILES)){const out=path.join(fontDir,name+'.ttf');try{await access(out)}catch{await writeFile(out,woffToSfnt(await readFile(fontsource(name)+'.woff')))}}await writeFile(path.join(fontDir,'OFL.txt'),await readFile(path.join(root,'node_modules/@fontsource/montserrat/LICENSE')));return fontDir})().catch(e=>{fontsReady=undefined;throw e})}

// ---------- validação ----------
const str=(v,max,fallback='')=>typeof v==='string'?v.slice(0,max):fallback;
const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():fallback;
export function sanitize(body){
  if(!body||typeof body!=='object')throw Error('Projeto inválido.');
  const title=str(body.title,300).trim();if(!title)throw Error('Informe o título da publicação.');
  if(!Array.isArray(body.pages)||!body.pages.length||body.pages.length>300)throw Error('Envie entre 1 e 300 páginas.');
  const pages=body.pages.map(p=>{if(!p||typeof p.text!=='string')throw Error('Cada página precisa de texto.');return {title:str(p.title,300).trim()||'Sem título',text:p.text.slice(0,60000)}});
  let logo=null;if(typeof body.logo==='string'&&body.logo){const m=body.logo.match(/^data:(image\/(?:png|jpeg|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);if(!m||body.logo.length>3_000_000)throw Error('Logo inválido: use PNG, JPG ou SVG de até 2 MB.');logo={type:m[1],data:m[2]}}
  return {title,subtitle:str(body.subtitle,500),author:str(body.author,300),name:str(body.name,200,'Colégio Paraquett'),tagline:str(body.tagline,200),signature:str(body.signature,200),
    primary:color(body.primary,BRAND.primary),paper:color(body.paper,BRAND.paper),accent:color(body.accent,BRAND.accent),text:color(body.text,BRAND.text),
    heading:FONT_CHOICES.includes(body.heading)?body.heading:BRAND.heading,body:FONT_CHOICES.includes(body.body)?body.body:BRAND.body,logo,pages};
}
export function slug(title){return String(title).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'')||'publicacao'}

// ---------- capa (SVG sem foreignObject, rasterizável pelo rsvg-convert) ----------
const xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const shade=(hex,f=.72)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
function wrap(text,max){const lines=[];let cur='';for(const w of String(text).split(/\s+/).filter(Boolean)){if(cur&&(cur+' '+w).length>max){lines.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)lines.push(cur);return lines}
// Os arquivos estáticos do @fontsource registram cada peso como família própria no fontconfig
// ("Montserrat Medium", "Baloo 2 ExtraBold"); o atributo aponta para a família exata do peso.
const STATIC={Montserrat:{500:'Montserrat Medium',600:'Montserrat SemiBold',700:'Montserrat',800:'Montserrat ExtraBold'},'Baloo 2':{700:'Baloo 2',800:'Baloo 2 ExtraBold'}};
const font=(name,weight)=>{const exact=STATIC[name]?.[weight];return exact?`font-family="'${exact}', '${name}', sans-serif" font-weight="${weight}"`:`font-family="'${xml(name)}', sans-serif" font-weight="${weight}"`};
export async function coverSVG(p){
  const info=coverInfo(p),W=1480,H=2100,X=130,inner=W-2*X,hf=w=>font(p.heading,w),bf=w=>font(p.body,w);
  const logo=p.logo?`data:${p.logo.type};base64,${p.logo.data}`:`data:image/png;base64,${(await readFile(path.join(root,'public/brand/m27-smiley.png'))).toString('base64')}`;
  const parts=[];let y=130;
  if(p.logo)parts.push(`<image x="${X}" y="${y}" width="480" height="160" preserveAspectRatio="xMinYMin meet" href="${logo}" xlink:href="${logo}"/>`);
  else{const words=p.name.split(' '),l1=words.length>1?words[0]:p.name,l2=words.slice(1).join(' ');parts.push(`<image x="${X}" y="${y}" width="150" height="150" href="${logo}" xlink:href="${logo}"/><text x="${X+180}" y="${y+66}" ${bf(800)} font-size="40" letter-spacing="2" fill="${p.paper}">${xml(l1.toUpperCase())}</text>${l2?`<text x="${X+180}" y="${y+116}" ${bf(800)} font-size="40" letter-spacing="2" fill="${p.paper}">${xml(l2.toUpperCase())}</text>`:''}`)}
  y=560;
  if(p.tagline){const w=Math.min(inner,Math.round(p.tagline.length*38*.6+90));parts.push(`<rect x="${X}" y="${y}" width="${w}" height="76" rx="38" fill="${p.accent}"/><text x="${X+45}" y="${y+51}" ${bf(700)} font-size="38" fill="${BRAND.ink}">${xml(p.tagline)}</text>`);y+=170}
  if(info.kicker){parts.push(`<text x="${X}" y="${y}" ${bf(700)} font-size="38" letter-spacing="5" fill="${p.paper}" fill-opacity=".9">${xml(info.kicker.toUpperCase())}</text>`);y+=40}
  let size=150,lines=wrap(p.title,16);while(lines.length>4&&size>90){size-=15;lines=wrap(p.title,Math.floor(inner/(size*.5)))}
  y+=size*.95;
  lines.forEach((l,i)=>{const last=i===lines.length-1&&l.includes(' ')?l.lastIndexOf(' '):-1,words=p.title.trim().split(/\s+/).length>1&&i===lines.length-1;const body=words?(last>=0?`${xml(l.slice(0,last))} <tspan fill="${p.accent}">${xml(l.slice(last+1))}</tspan>`:`<tspan fill="${p.accent}">${xml(l)}</tspan>`):xml(l);parts.push(`<text x="${X}" y="${Math.round(y)}" ${hf(800)} font-size="${size}" fill="${p.paper}">${body}</text>`);y+=size*.93});
  if(p.subtitle){y+=40;for(const l of wrap(p.subtitle,42)){parts.push(`<text x="${X}" y="${Math.round(y)}" ${bf(500)} font-size="48" fill="${p.paper}">${xml(l)}</text>`);y+=66}}
  if(info.bullets.length){y+=50;for(const b of info.bullets.slice(0,6)){parts.push(`<circle cx="${X+12}" cy="${Math.round(y-15)}" r="12" fill="${p.accent}"/><text x="${X+48}" y="${Math.round(y)}" ${bf(700)} font-size="42" fill="${p.paper}">${xml(b)}</text>`);y+=68}}
  const foot=[p.author&&p.author!==p.name?p.author:'',p.signature].filter(Boolean);
  foot.reverse().forEach((t,i)=>parts.push(`<text x="${X}" y="${H-140-i*56}" ${bf(600)} font-size="36" fill="${p.paper}" fill-opacity=".92">${xml(t)}</text>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="148mm" height="210mm" viewBox="0 0 ${W} ${H}"><title>${xml(p.title)}</title><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.primary}"/><stop offset="1" stop-color="${shade(p.primary)}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="${W-60}" cy="${H-260}" r="520" fill="${p.paper}" fill-opacity=".06"/><rect x="${X}" y="${H-230}" width="120" height="8" rx="4" fill="${p.accent}"/>${parts.join('')}</svg>`;
}
// Gera cover.png (EPUB) e cover.pdf vetorial (PDF). rsvg-convert usa as fontes da marca via fontconfig;
// sem ele, tenta qlmanage (macOS) só para o PNG. Sem nenhum dos dois, segue sem imagem de capa.
async function renderCover(dir,p,t){
  const svg=path.join(dir,'cover.svg');await writeFile(svg,await coverSVG(p));
  if(t.rsvg){
    const conf=path.join(dir,'fonts.conf');
    await writeFile(conf,`<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><include ignore_missing="yes">/opt/homebrew/etc/fonts/fonts.conf</include><include ignore_missing="yes">/usr/local/etc/fonts/fonts.conf</include><dir>${xml(fontDir)}</dir><cachedir>${xml(path.join(dir,'fc-cache'))}</cachedir></fontconfig>`);
    // PANGOCAIRO_BACKEND=fc: no macOS o pango usaria CoreText e ignoraria as fontes da marca.
    const env={FONTCONFIG_FILE:conf,PANGOCAIRO_BACKEND:'fc'};
    await run(t.rsvg,['-w','1480','-h','2100','-f','png','-o',path.join(dir,'cover.png'),svg],{cwd:dir,env});
    await run(t.rsvg,['-f','pdf','-o',path.join(dir,'cover.pdf'),svg],{cwd:dir,env});
    return {png:path.join(dir,'cover.png'),pdf:path.join(dir,'cover.pdf'),engine:'rsvg-convert'};
  }
  if(t.qlmanage){try{await run(t.qlmanage,['-t','-s','1480','-o',dir,svg],{cwd:dir});const png=path.join(dir,'cover.svg.png');await access(png);return {png,pdf:null,engine:'qlmanage'}}catch{}}
  return {png:null,pdf:null,engine:null};
}

// ---------- EPUB ----------
function epubCSS(p){
  const face=(fam,file,weight,style='normal')=>`@font-face{font-family:"${fam}";font-weight:${weight};font-style:${style};src:url("../fonts/${file}.woff2") format("woff2")}`;
  const stack=n=>n==='Baloo 2'?'"Baloo 2", Montserrat, sans-serif':n==='Montserrat'?'Montserrat, sans-serif':`"${n}", serif`;
  return `${face('Baloo 2','baloo-2-latin-700-normal',700)}
${face('Baloo 2','baloo-2-latin-800-normal',800)}
${face('Montserrat','montserrat-latin-500-normal',500)}
${face('Montserrat','montserrat-latin-500-italic',500,'italic')}
${face('Montserrat','montserrat-latin-700-normal',700)}
${face('Montserrat','montserrat-latin-700-italic',700,'italic')}
html{font-size:100%}
body{font-family:${stack(p.body)};font-weight:500;line-height:1.6;color:${p.text};margin:0 4%;}
h1,h2,h3,.title{font-family:${stack(p.heading)};font-weight:800;color:${p.primary};line-height:1.1;letter-spacing:-.01em;margin:1.2em 0 .7em;page-break-after:avoid;break-after:avoid}
h1{font-size:1.7em}
p{margin:0 0 .8em;orphans:2;widows:2}
strong{font-weight:700;color:${BRAND.ink}}
ul,ol{padding-left:1.4em;margin:0 0 1em}
li{margin:.25em 0}
li::marker{color:${p.primary};font-weight:700}
table{border-collapse:collapse;width:100%;font-size:.88em;margin:1em 0}
th{background:${p.primary};color:#fff;text-align:left;font-weight:700;padding:.45em .5em}
td{border-bottom:1px solid #e2e3e6;padding:.45em .5em;vertical-align:top}
hr{border:0;border-top:2px solid ${p.primary};width:30%;margin:1.5em 0}
header#title-block-header{margin-top:3em}
.title{font-size:2.2em;margin-top:0}
.subtitle{font-size:1.15em;color:${p.text};font-weight:500}
.author{color:${BRAND.muted};font-weight:600}
nav#toc ol{list-style:none;padding-left:0}
nav#toc a{color:${p.text};text-decoration:none}
a{color:${p.primary}}
`;
}

// ---------- DOCX: reference-doc com cores e fontes da marca ----------
async function referenceDocx(dir,p,t){
  if(!t.zip||!t.unzip)throw Error(FRIENDLY.zip);
  const ref=path.join(dir,'reference.docx'),x=path.join(dir,'reference');
  await run(t.pandoc,['-o',ref,'--print-default-data-file','reference.docx'],{cwd:dir});
  await run(t.unzip,['-q','-o',ref,'word/styles.xml','word/theme/theme1.xml','-d',x],{cwd:dir});
  const hex=c=>c.slice(1).toUpperCase(),hf=xml(p.heading),bf=xml(p.body);
  const stylesFile=path.join(x,'word/styles.xml');let s=await readFile(stylesFile,'utf8');
  s=s.replace(/<w:rFonts w:asciiTheme="minorHAnsi"[^>]*\/>/,`<w:rFonts w:ascii="${bf}" w:hAnsi="${bf}" w:eastAsia="${bf}" w:cs="${bf}" /><w:color w:val="${hex(p.text)}" />`)
    .replace(/(<w:rPrDefault>[\s\S]*?)<w:sz w:val="24" \/>\s*<w:szCs w:val="24" \/>/,'$1<w:sz w:val="21" /><w:szCs w:val="21" />')
    .replace(/w:val="en-US" w:eastAsia/,'w:val="pt-BR" w:eastAsia')
    .replace(/<w:rFonts w:asciiTheme="majorHAnsi"\s+w:eastAsiaTheme="majorEastAsia" w:hAnsiTheme="majorHAnsi"\s+w:cstheme="majorBidi" \/>/g,`<w:rFonts w:ascii="${hf}" w:hAnsi="${hf}" w:eastAsia="${hf}" w:cs="${hf}" /><w:b />`)
    .replace(/<w:color w:val="[0-9A-F]{6}" w:themeColor="accent1"\s+w:themeShade="BF" \/>/g,`<w:color w:val="${hex(p.primary)}" />`)
    .replace(/(<w:style w:type="paragraph" w:styleId="Heading1">[\s\S]*?<w:pPr>)/,'$1<w:pageBreakBefore />')
    .replace(/(<w:style w:type="paragraph" w:styleId="Title">[\s\S]*?<w:rPr>)/,`$1<w:color w:val="${hex(p.primary)}" />`)
    .replace(/(<w:style w:type="paragraph" w:styleId="Title">[\s\S]*?)<w:jc w:val="center" \/>/,'$1<w:jc w:val="left" />');
  await writeFile(stylesFile,s);
  const themeFile=path.join(x,'word/theme/theme1.xml');let th=await readFile(themeFile,'utf8');
  th=th.replace(/(<a:majorFont>\s*<a:latin typeface=")[^"]*"/,`$1${hf}"`).replace(/(<a:minorFont>\s*<a:latin typeface=")[^"]*"/,`$1${bf}"`);
  await writeFile(themeFile,th);
  await run(t.zip,['-q',ref,'word/styles.xml','word/theme/theme1.xml'],{cwd:x});
  return ref;
}

// ---------- PDF: pandoc + tectonic ----------
// Linhas para preencher (sequências de sublinhados) viram fios que respeitam a margem.
const PAGEBREAK_LUA=`local first = true
function Str(s)
  local pre, run, post = s.text:match('^(.-)(___+)(.-)$')
  if not run then return nil end
  local w = math.min(#run * 0.42, 10)
  return { pandoc.Str(pre), pandoc.RawInline('latex', string.format('\\\\allowbreak\\\\rule[-1.5pt]{%.1fem}{0.5pt}', w)), pandoc.Str(post) }
end
function Header(h)
  for i = #h.content, 1, -1 do
    if h.content[i].t == 'Space' then h.content[i] = pandoc.RawInline('latex', '~'); break end
  end
  if h.level ~= 1 then return h end
  if first then first = false; return h end
  return { pandoc.RawBlock('latex', '\\\\clearpage'), h }
end
`;
const tex=s=>String(s).replace(/[\\{}$&#^_%~]/g,c=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]||'\\'+c));
function latexHeader(p,cover){
  const dir=fontDir.split(path.sep).join('/')+'/';
  const body=p.body==='Montserrat'?`\\setmainfont{Montserrat-Medium.ttf}[Path=${dir},BoldFont=Montserrat-Bold.ttf,ItalicFont=Montserrat-MediumItalic.ttf,BoldItalicFont=Montserrat-BoldItalic.ttf]`:p.body==='Baloo 2'?`\\setmainfont{Baloo2-Bold.ttf}[Path=${dir},BoldFont=Baloo2-ExtraBold.ttf]`:`\\setmainfont{${tex(p.body)}}`;
  const head=p.heading==='Baloo 2'?`\\newfontfamily\\headingfont{Baloo2-ExtraBold.ttf}[Path=${dir},Ligatures=TeX]`:p.heading==='Montserrat'?`\\newfontfamily\\headingfont{Montserrat-ExtraBold.ttf}[Path=${dir},Ligatures=TeX]`:`\\newfontfamily\\headingfont{${tex(p.heading)}}[FakeBold=1.5,Ligatures=TeX]`;
  const h=c=>c.slice(1).toUpperCase();
  return `\\usepackage{fontspec}
${body}
${head}
\\definecolor{marca}{HTML}{${h(p.primary)}}
\\definecolor{texto}{HTML}{${h(p.text)}}
\\definecolor{realce}{HTML}{${h(p.accent)}}
\\definecolor{apoio}{HTML}{5D616B}
\\definecolor{linha}{HTML}{E2E3E6}
\\usepackage{titlesec}
\\titleformat{\\section}{\\headingfont\\fontsize{19}{21}\\selectfont\\color{marca}\\raggedright}{}{0pt}{}
\\titlespacing*{\\section}{0pt}{0pt}{9pt}
\\titleformat{\\subsection}{\\headingfont\\fontsize{14}{16}\\selectfont\\color{marca}\\raggedright}{}{0pt}{}
\\usepackage{fancyhdr}
\\pagestyle{fancy}\\fancyhf{}\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[L]{\\fontsize{7.5}{9}\\selectfont\\color{apoio}${tex(p.name)}}
\\fancyfoot[R]{\\fontsize{8}{9}\\selectfont\\bfseries\\color{marca}\\thepage}
\\usepackage{enumitem}
\\setlist{itemsep=2pt,parsep=0pt,topsep=3pt}
\\setlist[itemize]{label=\\textcolor{marca}{\\textbullet}}
\\setlist[enumerate]{label=\\textcolor{marca}{\\bfseries\\arabic*.}}
\\usepackage{etoolbox}
\\AtBeginEnvironment{longtable}{\\fontsize{8.5}{10.5}\\selectfont\\renewcommand{\\arraystretch}{1.45}}
\\setlength{\\tabcolsep}{4pt}
\\widowpenalty=10000 \\clubpenalty=10000 \\raggedbottom
\\usepackage{ragged2e}\n\\AtBeginDocument{\\color{texto}\\RaggedRight\\frenchspacing}
\\usepackage{pdfpages}
\\renewcommand{\\maketitle}{${cover?`\\includepdf[pages=1,fitpaper=false,noautoscale=false]{${cover.split(path.sep).join('/')}}`:`\\begin{titlepage}\\raggedright{\\headingfont\\fontsize{30}{32}\\selectfont\\color{marca}${tex(p.title)}\\par}\\vspace{12pt}{\\large ${tex(p.subtitle)}\\par}\\vfill ${tex(p.author)}\\end{titlepage}`}}
`;
}

// ---------- orquestração ----------
let busy=false;
export async function buildExport(format,project){
  const t=await tools();if(!t.pandoc)throw Error(FRIENDLY.pandoc);if(format==='pdf'&&!t.tectonic)throw Error(FRIENDLY.tectonic);
  const p=sanitize(project),id=randomUUID(),dir=path.join(output,id);
  await mkdir(dir,{recursive:true});
  try{
    await ensureFonts();
    const md=path.join(dir,'livro.md'),out=path.join(dir,`${slug(p.title)}.${format}`),warnings=[];
    await writeFile(md,projectMarkdown(p,{skipCover:format!=='docx'}));
    if(format==='epub'){
      const cover=await renderCover(dir,p,t);if(!cover.png)warnings.push('Capa sem imagem: rsvg-convert e qlmanage indisponíveis.');
      await writeFile(path.join(dir,'epub.css'),epubCSS(p));
      const fonts=['baloo-2/files/baloo-2-latin-700-normal','baloo-2/files/baloo-2-latin-800-normal','montserrat/files/montserrat-latin-500-normal','montserrat/files/montserrat-latin-500-italic','montserrat/files/montserrat-latin-700-normal','montserrat/files/montserrat-latin-700-italic'].map(f=>`--epub-embed-font=${path.join(root,'node_modules/@fontsource',f)}.woff2`);
      await run(t.pandoc,[md,'--from','markdown','--to','epub3','-o',out,'--css',path.join(dir,'epub.css'),'--toc','--toc-depth=1','--split-level=1','--metadata',`publisher=${p.name}`,'--metadata',`date=${new Date().toISOString().slice(0,10)}`,...fonts,...(cover.png?['--epub-cover-image',cover.png]:[])],{cwd:dir});
    }else if(format==='docx'){
      const ref=await referenceDocx(dir,p,t);
      await run(t.pandoc,[md,'--from','markdown','--to','docx','-o',out,'--reference-doc',ref],{cwd:dir});
    }else{
      const cover=await renderCover(dir,p,t);
      if(!cover.pdf&&!cover.png)warnings.push('Capa sem imagem: rsvg-convert e qlmanage indisponíveis.');
      await writeFile(path.join(dir,'header.tex'),latexHeader(p,cover.pdf||cover.png));
      await writeFile(path.join(dir,'pagebreak.lua'),PAGEBREAK_LUA);
      await run(t.pandoc,[md,'--from','markdown','-o',out,`--pdf-engine=${t.tectonic}`,'--include-in-header',path.join(dir,'header.tex'),'--lua-filter',path.join(dir,'pagebreak.lua'),
        '-V','geometry:paperwidth=148mm','-V','geometry:paperheight=210mm','-V','geometry:top=16mm','-V','geometry:bottom=20mm','-V','geometry:left=15mm','-V','geometry:right=15mm','-V','geometry:footskip=10mm',
        '-V','fontsize=11pt','-V','linestretch=1.15','-V','colorlinks=true','-V','linkcolor=marca','-V','urlcolor=marca'],{cwd:dir});
    }
    return {dir,file:out,name:path.basename(out),warnings};
  }catch(e){await rm(dir,{recursive:true,force:true});throw e}
}
// Remove pastas de exportação que sobraram (servidor encerrado no meio de uma geração).
async function cleanStale(){try{for(const item of await readdir(output,{withFileTypes:true}))if(item.isDirectory()&&/^[a-f0-9-]{36}$/.test(item.name))await rm(path.join(output,item.name),{recursive:true,force:true})}catch{}}

export function exportPlugin(){return {name:'paraquett-local-export',configureServer(server){cleanStale();server.middlewares.use('/api/export',async(req,res)=>{
  const json=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))};
  try{
    if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)return json(403,{error:'Origem não permitida.'});
    const url=new URL(req.url,'http://localhost'),format=url.pathname.slice(1);
    if(req.method==='GET'&&url.pathname==='/status'){const t=await tools();return json(200,{pandoc:!!t.pandoc,tectonic:!!t.tectonic,cover:t.rsvg?'rsvg-convert':t.qlmanage?'qlmanage':null,busy})}
    if(req.method!=='POST'||!FORMATS[format])return json(404,{error:'Rota não encontrada.'});
    let text='';for await(const c of req){text+=c;if(text.length>MAX_BODY)return json(413,{error:'Projeto muito grande para exportar (limite de 8 MB).'})}
    let body;try{body=JSON.parse(text)}catch{return json(400,{error:'Projeto inválido.'})}
    if(busy)return json(409,{error:'Já existe uma exportação em andamento. Aguarde terminar.'});
    busy=true;let result;
    try{result=await buildExport(format,body)}finally{busy=false}
    const size=(await stat(result.file)).size,cleanup=()=>rm(result.dir,{recursive:true,force:true});
    res.statusCode=200;res.setHeader('Content-Type',FORMATS[format]);res.setHeader('Content-Length',size);
    res.setHeader('Content-Disposition',`attachment; filename="${result.name}"; filename*=UTF-8''${encodeURIComponent(result.name)}`);
    if(result.warnings.length)res.setHeader('X-Export-Warning',encodeURIComponent(result.warnings.join(' ')));
    res.on('close',cleanup);createReadStream(result.file).on('error',cleanup).pipe(res);
  }catch(e){if(e.log)console.warn(`[export] ${e.message}\n${e.log}`);json(e.message?.startsWith('Já existe')?409:400,{error:e.message,detail:e.log?String(e.log).slice(-1200):undefined})}
})}}}
