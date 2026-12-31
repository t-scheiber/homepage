import assert from 'node:assert/strict';import test from 'node:test';import fs from 'node:fs';
import {applicationModule,render} from './component-harness.mjs';
const {default:Home}=await applicationModule('app/page.tsx');
const {default:PDFViewer}=await applicationModule('components/PDFViewer.tsx');
const {default:CertificatesList}=await applicationModule('components/CertificatesList.tsx');
test('home opens its existing CV, offers exact local download and closes by Escape or backdrop',async t=>{
 const view=await render(t,Home);assert.equal(view.container.querySelectorAll('h1').length,1);assert.equal(view.document.querySelector('[role="dialog"]'),null);
 const opener=view.container.querySelector('button[aria-label*="CV"]');assert.ok(opener,'existing CV button');opener.focus();await view.click(opener);
 let dialog=view.document.querySelector('[role="dialog"]');assert.ok(dialog);assert.equal(dialog.getAttribute('aria-modal'),'true');assert.equal(view.document.body.style.overflow,'hidden');
 assert.equal(view.document.activeElement, dialog.querySelector('button[aria-label="Close PDF viewer"]'));assert.equal(view.container.inert,true,'background is inert while the viewer is open');
 const download=dialog.querySelector('a[download]'),url=download.getAttribute('href');assert.ok(url.startsWith('/files/pdf/'));assert.ok(fs.existsSync('public'+url));assert.equal(dialog.querySelector('iframe'),null); const open=dialog.querySelector('a[target="_blank"]');assert.equal(open.getAttribute('href'),url);assert.match(open.getAttribute('rel'),/noopener/);
 await view.key('Escape');assert.equal(view.document.querySelector('[role="dialog"]'),null);assert.equal(view.document.body.style.overflow,'');assert.equal(view.document.activeElement,opener,'closing returns focus to the CV control');assert.ok(!view.container.inert,'background interaction is restored');
 await view.click(opener);dialog=view.document.querySelector('[role="dialog"]');await view.click(dialog);assert.equal(view.document.querySelector('[role="dialog"]'),null);
});
test('PDF viewer retains the document on inner clicks and closes only through its close control',async t=>{
 let closes=0;const view=await render(t,PDFViewer,{pdfUrl:'/files/pdf/fixture.pdf',fileName:'fixture.pdf',isOpen:true,onClose:()=>closes++});
 await view.click(view.document.querySelector('h2'));assert.equal(closes,0);await view.key('Enter');assert.equal(closes,0);await view.click(view.document.querySelector('button[aria-label="Close PDF viewer"]'));assert.equal(closes,1);
 await view.update({pdfUrl:'/files/pdf/fixture.pdf',isOpen:false,onClose:()=>closes++});assert.equal(view.container.childElementCount,0);await view.key('Escape');assert.equal(closes,1);
});
test('project rows show the detail text a visitor needs to open the demos',async t=>{
 const {default:CodingProjectsList}=await applicationModule('components/CodingProjectsList.tsx');
 const view=await render(t,CodingProjectsList);
 assert.match(view.container.querySelector('#drone-wallet').textContent,/enter the passphrase "demo"/);
 for(const id of ['wohnly','ai-video','rock-paper-scissors'])assert.ok(view.container.querySelector('#'+id),'the home page links to #'+id);
});
test('experience lists every role from the CV export with its dates',async t=>{
 const {default:Experience}=await applicationModule('components/Experience.tsx');
 const {profile}=JSON.parse(fs.readFileSync('lib/professional-profile.json','utf8'));
 t.mock.timers.enable({apis:['Date'],now:new Date('2027-01-06T23:59:59+01:00')});
 const view=await render(t,Experience),items=[...view.container.querySelectorAll('li')];
 assert.equal(items.length,profile.employment.length);
 profile.employment.forEach((job,i)=>{
  assert.ok(items[i].textContent.includes(job.title)&&items[i].textContent.includes(job.employer));
  assert.deepEqual([...items[i].querySelectorAll('time')].map(node=>node.getAttribute('datetime')),[job.start,job.end].filter(Boolean));
 });
});
test('the new job tops the experience list from midnight in Vienna on 7 January 2027',async t=>{
 const {default:Experience}=await applicationModule('components/Experience.tsx');
 t.mock.timers.enable({apis:['Date'],now:new Date('2027-01-07T00:00:00+01:00')});
 const view=await render(t,Experience),first=view.container.querySelector('li');
 assert.match(first.textContent,/Jan 2027 to today.*IT Integration and Automation Expert.*Heißenberger GmbH$/);
 assert.equal(view.container.querySelectorAll('li p:empty').length,0);
});
test('all existing certificate links point to preserved local PDFs',async t=>{
 const view=await render(t,CertificatesList),links=[...view.container.querySelectorAll('a')];assert.equal(links.length,10);
 for(const link of links){const href=link.getAttribute('href');assert.match(href,/^\/files\/pdf\/[A-Za-z0-9_-]+\.pdf$/);assert.ok(fs.existsSync('public'+href));assert.equal(link.getAttribute('target'),'_blank');assert.match(link.getAttribute('rel'),/noopener/);}
});


test('PDF pages fit a phone, resize after rotation, zoom and reset to fit', async t => {
 const {calls, reset} = await import('./pdf-engine-fixture.mjs'); reset();
 const {default:PDFPages} = await applicationModule('components/PDFPages.tsx');
 const view = await render(t, PDFPages, {pdfUrl:'/files/pdf/ScheiberThomasCV.pdf'});
 assert.deepEqual(calls.loads, ['/files/pdf/ScheiberThomasCV.pdf']);
 let pages = [...view.container.querySelectorAll('.pdf-page')];
 assert.equal(pages.length, 2); assert.equal(pages[0].style.width, '366px');
 assert.match(pages[0].textContent, /Document text for page 1/);
 assert.equal(view.container.querySelector('[aria-label="Zoom out"]').disabled, true);
 await view.click(view.container.querySelector('[aria-label="Zoom in"]'));
 assert.equal(pages[0].style.width, '457.5px');
 assert.equal(view.container.querySelector('[aria-label="Fit PDF to screen width"]').textContent, '125%');
 await view.click(view.container.querySelector('[aria-label="Fit PDF to screen width"]'));
 assert.equal(pages[0].style.width, '366px');
 await view.resize(844); assert.equal(pages[0].style.width, '820px');
 await view.resize(320); assert.equal(pages[0].style.width, '296px');
 assert.equal(view.container.querySelector('[aria-busy]').getAttribute('aria-busy'), 'false');
 assert.ok(calls.cancelled > 0, 'obsolete page renders are cancelled on resize or zoom');
 await view.unmount(); assert.equal(calls.destroyed, 1, 'closing releases the PDF worker');
});

test('PDF loading failures leave the original open and download links available', async t => {
 const view = await render(t, PDFViewer, {pdfUrl:'/files/pdf/missing.pdf',isOpen:true,onClose:()=>{}});
 const dialog = view.document.querySelector('[role="dialog"]');
 assert.match(dialog.querySelector('[role="alert"]').textContent, /Open PDF or Download/);
 assert.equal(dialog.querySelector('[aria-busy]').getAttribute('aria-busy'), 'false');
 assert.equal(dialog.querySelector('a[download]').getAttribute('href'), '/files/pdf/missing.pdf');
 assert.equal(dialog.querySelector('a[target="_blank"]').getAttribute('href'), '/files/pdf/missing.pdf');
});

test('PDF dialog traps keyboard focus and restores the page position and prior styles', async t => {
 const view = await render(t, Home);
 const body = view.document.body; body.style.overflow='auto';
 view.window.scrollTo({top:480});
 const opener = view.container.querySelector('button[aria-label="View CV"]'); opener.focus();
 await view.click(opener);
 assert.equal(body.style.position,'fixed'); assert.equal(body.style.top,'-480px');
 const dialog = view.document.querySelector('[role="dialog"]');
 const first = dialog.querySelector('a'), last = dialog.querySelector('[tabindex="0"]');
 last.focus(); await view.key('Tab'); assert.equal(view.document.activeElement, first);
 first.focus();
 const {act} = await import('./component-harness.mjs');
 await act(async () => view.window.dispatchEvent(new view.window.KeyboardEvent('keydown',{key:'Tab',shiftKey:true})));
 assert.equal(view.document.activeElement,last);
 await view.key('Escape');
 assert.equal(body.style.position,''); assert.equal(body.style.top,''); assert.equal(body.style.overflow,'auto');
 assert.equal(view.window.scrollY,480); assert.equal(view.document.activeElement,opener);
});


test('PDF zoom has bounds and limits canvas memory on large screens', async t => {
 const {default:PDFPages} = await applicationModule('components/PDFPages.tsx');
 const view = await render(t, PDFPages, {pdfUrl:'/files/pdf/ScheiberThomasCV.pdf'});
 await view.resize(2000);
 const zoomIn=view.container.querySelector('[aria-label="Zoom in"]');
 for(let step=0;step<8;step++) await view.click(zoomIn);
 assert.equal(zoomIn.disabled,true);
 assert.equal(view.container.querySelector('.pdf-page').style.width,'3000px');
 for(const canvas of view.container.querySelectorAll('canvas')) {
  assert.ok(canvas.width*canvas.height<4_010_000,'raster allocation stays bounded even at maximum zoom');
 }
 await view.click(view.container.querySelector('[aria-label="Fit PDF to screen width"]'));
 assert.equal(view.container.querySelector('[aria-label="Zoom out"]').disabled,true);
});
