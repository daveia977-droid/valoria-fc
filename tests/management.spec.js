import { test, expect } from '@playwright/test';
test('diagnostic accessible, cinq axes et recommandations',async({page})=>{
await page.goto('/');
const link=page.locator('.organisation-dossier');
await expect(link).toHaveAccessibleName('Consulter le diagnostic');
await expect(link).toBeVisible();
await link.click();
await expect(page).toHaveURL(/management\.html$/);
for(const id of ['structure','direction','pouvoir','culture','environnement','actions','sources'])await expect(page.locator('#'+id)).toBeVisible();
await expect(page.locator('#structure')).toContainText('Messie');
await expect(page.locator('#contenu')).toContainText('Étude de cas fictive');
});
for(const width of [320,390,768,1440])test('diagnostic sans débordement '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto('/management.html');await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);});

for(const width of [320,390,768,1440])test('lien du dossier accessible '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto('/');const link=page.locator('.organisation-dossier');await link.scrollIntoViewIfNeeded();await expect(link).toBeVisible();expect(await link.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height>=44;})).toBe(true);await link.focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/management\.html$/);});

test('les auteurs sont cités sans année dans le diagnostic web', async ({page}) => {
  await page.goto('/management.html');
  const body = await page.locator('#contenu').innerText();
  expect(body).not.toMatch(/(?:Mintzberg|Fayol|Stalker|Lewin|McGregor|Herzberg|Maslow|Raven|Friedberg|Kilmann|Hofstede)\s*(?:,\s*|\(\s*)\d{4}/i);
  for (const name of ['Mintzberg','Fayol','Burns et Stalker','Lewin','McGregor','Herzberg','Maslow','French et Raven','Crozier et Friedberg','Thomas et Kilmann','Hofstede']) expect(body).toContain(name);
  expect(body).toContain('6 juin 2026');
});
for (const path of ['/', '/management.html', '/mentions-legales.html', '/confidentialite.html', '/cgu.html']) {
  test('adresse sans attribution superflue : '+path, async ({page}) => {
    await page.goto(path+'?utm_source=chatgpt.com&source=chatgpt.com&lang=fr#contenu');
    await expect.poll(()=>new URL(page.url()).search).toBe('?lang=fr');
    expect(new URL(page.url()).hash).toBe('#contenu');
    await page.goto(path+'?source=direct&lang=fr');
    await expect.poll(()=>new URL(page.url()).search).toBe('?source=direct&lang=fr');
  });
}

test('organisation juste après l’histoire et deuxième entrée sur bureau et mobile', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#club + #organisation')).toHaveCount(1);
  await expect(page.locator('.desktop-nav a').nth(1)).toHaveText('Organisation');
  await page.setViewportSize({width: 390, height: 844});
  await page.getByRole('button', {name:'Menu'}).click();
  await expect(page.locator('#mobile-menu nav a').nth(1)).toHaveText('Organisation');
  await page.locator('#mobile-menu nav a').nth(1).click();
  await expect(page).toHaveURL(/#organisation$/);
  await expect(page.locator('#mobile-menu')).not.toBeVisible();
  await page.locator('#organisation button[data-person="messi"]').click();
  await expect(page.locator('#person-dialog')).toBeVisible();
});

test('accès public PDF et retour au chapitre Organisation', async ({page}) => {
  await page.goto('/#organisation');
  const pdf=page.getByRole('link',{name:'Télécharger le dossier PDF'});
  await expect(pdf).toHaveAttribute('download','');
  const [download]=await Promise.all([page.waitForEvent('download'),pdf.click()]);
  expect(download.suggestedFilename()).toBe('Valoria_FC_Dossier_public.pdf');
  const response=await page.request.get('/assets/Valoria_FC_Dossier_public.pdf');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-');
  await page.locator('.organisation-dossier').click();
  const back=page.getByRole('link',{name:'Retour à l’organisation'});
  await expect(back.locator('svg')).toHaveAttribute('aria-hidden','true');
  await back.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#organisation$/);
});

test('menu et diagnostic avec le profil iPhone 15 Pro Max', async ({browser, baseURL, playwright}) => {
  const page=await browser.newPage({...playwright.devices['iPhone 15 Pro Max'],baseURL,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button',{name:'Menu'}).tap();
  await page.getByRole('link',{name:'Organisation',exact:true}).tap();
  await expect(page).toHaveURL(/#organisation$/);
  const pdf=page.locator('.organisation-dossier-pdf');
  const first=await page.locator('.organisation-dossier').boundingBox(), second=await pdf.boundingBox();
  expect(Math.abs(first.x-second.x)).toBeLessThan(1);
  expect(Math.abs(first.width-second.width)).toBeLessThan(1);
  expect(second.y).toBeGreaterThan(first.y+first.height);
  for (const selector of ['.organisation-dossier','.organisation-dossier-pdf']) {
    const link=page.locator(selector);
    const dimensions=await link.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth}));
    expect(dimensions.width).toBeGreaterThan(200);
    expect(dimensions.height).toBeGreaterThanOrEqual(44);
    expect(dimensions.overflow).toBe(false);
  }
  await page.getByRole('link',{name:'Consulter le diagnostic'}).tap();
  await expect(page.locator('#structure')).toBeVisible();
  expect(errors).toEqual([]);
  await page.close();
});
