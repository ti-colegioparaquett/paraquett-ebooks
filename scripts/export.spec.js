import {test,expect} from '@playwright/test';
import {readFile,stat} from 'node:fs/promises';

// Exportação local: os três botões chamam server/export.js (pandoc; tectonic no PDF).
const MAGIC={epub:'PK',docx:'PK',pdf:'%PDF'};
for(const [format,label] of [['epub','Baixar EPUB'],['docx','Baixar DOCX'],['pdf','Baixar PDF']]){
  test(`exportação ${format.toUpperCase()} baixa arquivo da publicação`,async({page})=>{
    test.setTimeout(300000);
    await page.goto('/#web');
    const d=page.waitForEvent('download',{timeout:280000});
    await page.getByRole('button',{name:label}).click();
    await expect(page.getByRole('button',{name:new RegExp(`Gerando ${format.toUpperCase()}`)})).toBeDisabled();
    const download=await d;
    expect(download.suggestedFilename()).toBe(`meu-filho-so-fica-no-quarto.${format}`);
    const file=await download.path();
    expect((await stat(file)).size).toBeGreaterThan(0);
    expect((await readFile(file)).subarray(0,MAGIC[format].length).toString('latin1')).toBe(MAGIC[format]);
    await expect(page.locator('#export-status')).toContainText(`${format.toUpperCase()} pronto`);
    await expect(page.getByRole('button',{name:label})).toBeEnabled();
  });
}

test('manuscrito Markdown canônico é baixado',async({page})=>{
  await page.goto('/#manuscript');
  const d=page.waitForEvent('download');
  await page.getByRole('button',{name:'Baixar manuscrito Markdown'}).click();
  const download=await d;
  expect(download.suggestedFilename()).toBe('manuscrito.md');
  const text=await readFile(await download.path(),'utf8');
  expect(text).toMatch(/^---\ntitle: "Meu filho só fica no quarto"\n/);
  expect(text).toContain('lang: pt-BR');
  expect(text).toContain('\n# Para começar\n');
  expect(text.match(/^# /gm)).toHaveLength(30);
});

test('erro de exportação aparece em linguagem simples',async({page})=>{
  await page.route('**/api/export/pdf',r=>r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'tectonic não encontrado. Instale com “brew install tectonic” para gerar PDF.'})}));
  await page.goto('/#web');
  await page.getByRole('button',{name:'Baixar PDF'}).click();
  await expect(page.getByRole('alert')).toContainText('tectonic não encontrado');
  await expect(page.getByRole('button',{name:'Baixar PDF'})).toBeEnabled();
});

test('API de exportação recusa origem externa e payload inválido',async({request})=>{
  const foreign=await request.post('/api/export/pdf',{data:{title:'x',pages:[{title:'a',text:'b'}]},headers:{Origin:'http://example.com'}});
  expect(foreign.status()).toBe(403);
  expect((await request.post('/api/export/odt',{data:{}})).status()).toBe(404);
  const empty=await request.post('/api/export/docx',{data:{title:'',pages:[]}});
  expect(empty.status()).toBe(400);
  expect((await empty.json()).error).toBe('Informe o título da publicação.');
  const status=await (await request.get('/api/export/status')).json();
  expect(status).toMatchObject({pandoc:true,tectonic:true});
});
