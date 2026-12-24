// Edição online (modo nuvem) com um banco falso no lugar do window.claude.
import {test,expect} from '@playwright/test';
import {build,preview} from 'vite';
let server;const url='http://127.0.0.1:5175/';
test.beforeAll(async()=>{await build({mode:'nuvem',logLevel:'error',build:{outDir:'test-results/nuvem',emptyOutDir:true,copyPublicDir:true}});server=await preview({mode:'nuvem',build:{outDir:'test-results/nuvem'},preview:{port:5175,strictPort:true,host:'127.0.0.1'}})});
test.afterAll(()=>server?.close());
function fake(initial){
  const docs=new Map(Object.entries(JSON.parse(sessionStorage.fake||JSON.stringify(initial)))),subs=[],meta={fromCache:false,hasPendingWrites:false};window.saved=[];
  const snap=p=>({id:p.split('/').pop(),exists:docs.has(p),data:()=>docs.get(p),metadata:meta});
  const emit=()=>{sessionStorage.fake=JSON.stringify(Object.fromEntries(docs));subs.forEach(f=>f())};
  window.remote=(p,v)=>{docs.set(p,v);emit()};window.docs=()=>Object.fromEntries(docs);
  const sub=f=>{subs.push(f);setTimeout(f,50)};
  const db={doc:p=>({set:async v=>{docs.set(p,JSON.parse(JSON.stringify(v)));emit()},delete:async()=>{docs.delete(p);emit()},onSnapshot:n=>sub(()=>n(snap(p)))}),
    collection:c=>({onSnapshot:n=>sub(()=>{const d=[...docs.keys()].filter(k=>k.startsWith(c+'/')).map(snap);n({docs:d,size:d.length,metadata:meta})})})};
  window.claude={use:async n=>n==='db'?db:n==='downloads'?{save:async r=>{window.saved.push(r)}}:null};
}
test('salva na nuvem e recupera sem o armazenamento do navegador',async({page})=>{
  await page.addInitScript(fake,{});await page.goto(url+'#manuscript');
  await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  expect(await page.evaluate(()=>Object.keys(window.docs()))).toEqual([]);
  await page.locator('#page-select').selectOption('2');
  await page.locator('[data-page="text"]').fill('Texto da nuvem');
  await expect.poll(()=>page.evaluate(()=>window.docs()['estudio/publicacao']?.pages[2].text)).toBe('Texto da nuvem');
  await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  await page.evaluate(()=>localStorage.clear());await page.reload();
  await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  await page.locator('#page-select').selectOption('2');await expect(page.locator('[data-page="text"]')).toHaveValue('Texto da nuvem');
});
test('mudança feita de fora aparece sem interromper a digitação',async({page})=>{
  await page.addInitScript(fake,{});await page.goto(url+'#manuscript');await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  const title=page.locator('[data-key="title"]');await title.fill('Meu título');
  await expect.poll(()=>page.evaluate(()=>window.docs()['estudio/publicacao']?.title)).toBe('Meu título');await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  await page.evaluate(()=>window.remote('estudio/publicacao',{...window.docs()['estudio/publicacao'],subtitle:'Subtítulo do Claude'}));
  await expect(page.locator('.book p')).toHaveText('Subtítulo do Claude');await expect(title).toBeFocused();
  await title.blur();await expect(page.locator('[data-key="subtitle"]')).toHaveValue('Subtítulo do Claude');
});
test('guarda e reabre edições, e baixa arquivos pela página',async({page})=>{
  await page.addInitScript(fake,{});await page.goto(url+'#editions');await expect(page.locator('#save-status')).toHaveText('Salvo na nuvem');
  await page.locator('#new-title').fill('Segunda edição');await page.getByRole('button',{name:'Criar publicação'}).click();
  const titles=()=>page.evaluate(()=>{const d=window.docs();return [d['estudio/publicacao']?.title,...Object.keys(d).filter(k=>k.startsWith('edicoes/')).map(k=>d[k].title)]});
  await expect.poll(titles).toEqual(['Segunda edição','Meu filho só fica no quarto']);
  await page.goto(url+'#editions');await page.getByRole('button',{name:'Meu filho só fica no quarto'}).click();
  await expect.poll(titles).toEqual(['Meu filho só fica no quarto','Segunda edição']);
  await page.getByRole('button',{name:'Exportar projeto'}).click();
  expect(await page.evaluate(()=>window.saved[0].filename)).toBe('paraquett-projeto.json');
});
test('sem nuvem, avisa e continua editável',async({page})=>{
  await page.goto(url+'#web');await expect(page.locator('#save-status')).toContainText('só neste navegador');
  await expect(page.locator('[data-export]')).toHaveCount(0);await page.goto(url+'#arquivos');await expect(page.getByLabel('Restaurar projeto JSON')).toBeEnabled();
});
