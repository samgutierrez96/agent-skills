import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildZendeskTicketRead,buildHomeAccessRead} from './browser_readers.mjs';

// Own isolated headless browser, synthetic HTML and intercepted requests only.
// Never attaches to Chrome, uses work profiles or reaches a real service.
const {chromium} = createRequire(import.meta.url)('playwright');
const origin = 'https://fixture.example.test';
let browser, page;
test.before(async()=>{
  browser=await chromium.launch({headless:true,...(process.env.BROWSER_FIXTURE_EXECUTABLE?{executablePath:process.env.BROWSER_FIXTURE_EXECUTABLE}:{})});
  const context=await browser.newContext();
  await context.route('**/*',route=>route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Synthetic fixture</title><main></main>'}));
  page=await context.newPage();
});
test.after(async()=>{await browser?.close();});
async function fixture(path,html){await page.goto(origin+path);await page.setContent(html);}
const ticket = extra=>buildZendeskTicketRead({ticketId:42,expectedOrigin:origin,timeoutMs:300,...extra});
const home = extra=>buildHomeAccessRead({expectedPath:'/property/fixture-1',expectedAddress:'100 Fixture Way, Test City, CA 90000',expectedOrigin:origin,timeoutMs:300,...extra});
const identity='<h1>100 Fixture Way, Test City, CA 90000</h1>';

test('reads Zendesk comments with the observed test IDs, no role=log required',async()=>{
  await fixture('/agent/tickets/42','<a>Open Ticket #42</a><article data-test-id="omni-log-comment-item"><div data-test-id="omni-log-omni-to-ag-comment">Synthetic question</div></article><textarea id="composer">Unsent work</textarea>');
  const before=await page.content();
  const result=await page.evaluate(ticket({expectedText:'Synthetic question',includeStatus:true}));
  assert.equal(result.ready,true);assert.equal(result.ticket_status,'Open');assert.equal(result.comments[0].text,'Synthetic question');assert.equal(result.coverage.complete,true);
  assert.equal(await page.content(),before);assert.equal(await page.locator('#composer').inputValue(),'Unsent work');
});
test('waits in the same read for delayed comments rather than timing out on the wrong role',async()=>{
  await fixture('/agent/tickets/42','<a>Open Ticket #42</a><main id="feed"></main>');
  await page.evaluate(()=>setTimeout(()=>{document.querySelector('#feed').innerHTML='<article data-test-id="omni-log-comment-item">Delayed fixture text</article>';},40));
  const result=await page.evaluate(ticket({expectedText:'Delayed fixture text',timeoutMs:600}));
  assert.equal(result.status,'complete');assert.ok(result.waited_ms>=40);
});
test('a sign-in-related ticket subject is not an authentication blocker',async()=>{
  await fixture('/agent/tickets/42','<title>Ticket: Cannot sign in</title><a>Open Ticket #42</a><article data-test-id="omni-log-comment-item">Help signing in</article>');
  assert.equal((await page.evaluate(ticket())).status,'complete');
});
test('wrong ticket and hidden-only ticket markers cannot prove identity',async()=>{
  await fixture('/agent/tickets/43','<a>Open Ticket #42</a><article data-test-id="omni-log-comment-item">Other ticket</article>');
  assert.equal((await page.evaluate(ticket())).reason,'target_mismatch');
  await fixture('/agent/tickets/42','<a hidden>Open Ticket #42</a><article data-test-id="omni-log-comment-item">No visible identity</article>');
  assert.equal((await page.evaluate(ticket())).ready,false);
});
test('expected conversation excerpt blocks stale comments from a staged route',async()=>{
  await fixture('/agent/tickets/42','<a>Open Ticket #42</a><article data-test-id="omni-log-comment-item">Old route text</article>');
  const result=await page.evaluate(ticket({expectedText:'New route text',timeoutMs:120}));
  assert.equal(result.ready,false);assert.equal(result.reason,'conversation_not_ready');
});
test('bounded output reports omitted comments and text instead of claiming full coverage',async()=>{
  await fixture('/agent/tickets/42','<a>Open Ticket #42</a>'+[1,2,3].map(i=>`<article data-test-id="omni-log-comment-item">${i}: ${'x'.repeat(200)}</article>`).join(''));
  const result=await page.evaluate(ticket({maxComments:2,maxCommentChars:100}));
  assert.equal(result.status,'checkpointed');assert.equal(result.coverage.complete,false);assert.equal(result.coverage.rendered_comments,3);assert.equal(result.comments.length,2);assert.equal(result.comments[0].truncated,true);
});
test('literal Self-tourable badge is sufficient positive evidence without a Yes string',async()=>{
  await fixture('/property/fixture-1',identity+'<section><span data-slot="badge"><svg aria-hidden="true"></svg>Self-tourable</span><p>Other protected content is not returned</p></section>');
  const before=await page.content();const result=await page.evaluate(home());
  assert.equal(result.status,'complete');assert.equal(result.self_tourable,true);assert.equal(result.evidence[0].label,'Self-tourable');assert.equal(result.evidence[0].source,'semantic_badge');assert.equal(await page.content(),before);
  assert.equal(JSON.stringify(result).includes('protected content'),false);
});
test('explicit negative and labeled No are false, never silently converted to true',async()=>{
  for(const html of ['<span data-slot="badge">Not self-tourable</span>','<div data-field="self-tourable">Self-tourable: No</div>']){
    await fixture('/property/fixture-1',identity+html);assert.equal((await page.evaluate(home())).self_tourable,false);
  }
});
test('bare field labels and public tour buttons do not imply self-tourability',async()=>{
  await fixture('/property/fixture-1',identity+'<span>Self-tourable</span><button>Book a self tour</button>');
  const result=await page.evaluate(home({timeoutMs:120}));assert.equal(result.ready,false);assert.equal(result.reason,'self_tourability_not_readable');
});
test('conflicting labels and wrong property identity fail closed',async()=>{
  await fixture('/property/fixture-1',identity+'<span data-slot="badge">Self-tourable</span><div data-field="self-tourable">Self-tourable: No</div>');
  assert.equal((await page.evaluate(home())).reason,'conflicting_self_tourability');
  await fixture('/property/fixture-1','<h1>200 Other Fixture Way</h1><span data-slot="badge">Self-tourable</span>');
  assert.equal((await page.evaluate(home())).reason,'property_identity_mismatch');
});
test('authentication output excludes query strings and form values',async()=>{
  await fixture('/access/login?opaque=synthetic-secret','<title>Sign in</title><input value="synthetic-private-value">');
  const result=await page.evaluate(ticket());assert.equal(result.status,'needs_input');
  assert.equal(JSON.stringify(result).includes('synthetic-secret'),false);assert.equal(JSON.stringify(result).includes('synthetic-private-value'),false);
});
test('builders validate inputs and serialize customer text as data',async()=>{
  assert.throws(()=>ticket({ticketId:'42/43'}));assert.throws(()=>ticket({expectedOrigin:origin+'/path'}));assert.throws(()=>home({expectedPath:'/property/fixture-1?token=x'}));
  const hostile='\"; document.body.remove(); //';
  await fixture('/agent/tickets/42','<a>Open Ticket #42</a><article data-test-id="omni-log-comment-item"></article>');
  await page.locator('article').evaluate((element,value)=>element.textContent=value,hostile);
  assert.equal((await page.evaluate(ticket({expectedText:hostile}))).comments[0].text,hostile);
  assert.equal(await page.locator('article').count(),1);
});
