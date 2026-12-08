import {test,expect} from '@playwright/test';
import {readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {loadJobs,argsFor,envFor} from '../server/audiobook.js';

const downloaded=async(page,buttonName)=>{const d=page.waitForEvent('download');await page.getByRole('button',{name:buttonName}).click();const download=await d;return {name:download.suggestedFilename(),text:await readFile(await download.path(),'utf8')};};

test('audiobook mostra o status do motor local',async({page})=>{
  const statusResponse=page.waitForResponse(r=>r.url().endsWith('/api/audiobook/status'));
  await page.goto('/#audio');
  const data=await (await statusResponse).json();
  expect(typeof data.installed).toBe('boolean');
  expect(data.language).toBe('por');
  expect(data.paidAPIs).toBe(false);
  await expect(page.locator('#audio-engine')).toContainText(`${data.freeGB} GB livres`);
  await expect(page.locator('#audio-engine')).toContainText(data.installed?'Lançador instalado':'Lançador não instalado');
});

test('audiobook usa Kokoro (nunca o XTTS padrão), sem telemetria nem downloads na geração',()=>{
  const args=argsFor('/tmp/in.txt','/tmp/out','m4b');
  expect(args[args.indexOf('--tts_engine')+1]).toBe('kokoro_tts');
  expect(args).not.toContain('--voice');
  expect(args[args.indexOf('--language')+1]).toBe('por');
  const env=envFor({});
  expect(env.DO_NOT_TRACK).toBe('1');
  expect(env.HF_HUB_OFFLINE).toBe('1');
});

test('audiobook rejeita payload inválido sem iniciar geração',async({request})=>{
  for(const [payload,message] of [[{kind:'sample',format:'m4b',text:''},'Envie um texto entre 1 e 500.000 caracteres.'],[{kind:'outro',format:'m4b',text:'Olá'},'Tipo de geração inválido.'],[{kind:'sample',format:'ogg',text:'Olá'},'Formato inválido.']]){
    const r=await request.post('/api/audiobook/jobs',{data:payload});
    expect(r.status()).toBe(400);
    expect((await r.json()).error).toBe(message);
  }
  const foreign=await request.post('/api/audiobook/jobs',{data:{kind:'sample',format:'m4b',text:''},headers:{Origin:'http://example.com'}});
  expect(foreign.status()).toBe(403);
  const traversal=await request.get(`/api/audiobook/file/${randomUUID()}/..%2F..%2Fpackage.json`);
  expect(traversal.status()).toBe(403);
});

test('jobs órfãos em disco são recarregados como falha',async()=>{
  const id=randomUUID(),dir=path.join(process.cwd(),'output/audiobook',id);
  await mkdir(dir,{recursive:true});
  await writeFile(path.join(dir,'job.json'),JSON.stringify({id,kind:'sample',status:'running',log:'',files:[]}));
  try{
    await loadJobs();
    const job=JSON.parse(await readFile(path.join(dir,'job.json'),'utf8'));
    expect(job.status).toBe('failed');
    expect(job.error).toContain('reiniciado antes da conclusão');
  }finally{await rm(dir,{recursive:true,force:true})}
});

test('podcast: fala editada persiste e é baixada em JSON',async({page})=>{
  page.on('dialog',d=>d.accept());
  await page.goto('/#podcast');
  const box=page.getByLabel('Roteiro de dois apresentadores (JSON)');
  const dialogue=JSON.parse(await box.inputValue());
  dialogue[0].text='Fala editada no teste automatizado.';
  await box.fill(JSON.stringify(dialogue,null,2));
  await page.getByRole('button',{name:'Salvar roteiro'}).click();
  await page.reload();
  expect(JSON.parse(await page.getByLabel('Roteiro de dois apresentadores (JSON)').inputValue())[0].text).toBe('Fala editada no teste automatizado.');
  const file=await downloaded(page,'Baixar diálogo JSON');
  expect(file.name).toBe('dialogue.json');
  expect(JSON.parse(file.text)[0]).toEqual({speaker:dialogue[0].speaker,text:'Fala editada no teste automatizado.'});
});

test('divulgação: texto persiste e capa SVG é baixada',async({page})=>{
  await page.goto('/#launch');
  await page.getByLabel('Texto de divulgação').fill('Campanha de teste para as famílias.');
  await page.reload();
  await expect(page.getByLabel('Texto de divulgação')).toHaveValue('Campanha de teste para as famílias.');
  const text=await downloaded(page,'Baixar texto de divulgação');
  expect(text.text).toBe('Campanha de teste para as famílias.');
  const svg=await downloaded(page,'Baixar arte SVG editável');
  expect(svg.name).toBe('paraquett-capa.svg');
  expect(svg.text).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  expect(svg.text).toContain('Meu filho só fica no quarto');
});

test('importar projeto JSON restaura o estado exportado',async({page})=>{
  await page.goto('/#brand');
  await page.getByLabel('Nome da marca',{exact:true}).fill('Marca exportada');
  await page.goto('/#settings');
  const d=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar projeto e identidade'}).click();
  const backup=await (await d).path();
  await page.goto('/#brand');
  await page.getByLabel('Nome da marca',{exact:true}).fill('Marca alterada');
  await page.goto('/#settings');
  await page.getByLabel('Restaurar projeto JSON').setInputFiles(backup);
  await page.goto('/#brand');
  await expect(page.getByLabel('Nome da marca',{exact:true})).toHaveValue('Marca exportada');
  await page.reload();
  await expect(page.getByLabel('Nome da marca',{exact:true})).toHaveValue('Marca exportada');
});
