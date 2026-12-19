import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildZendeskTicketRead,buildHomeAccessRead,buildRecordRead} from './browser_readers.mjs';
import {compactSession} from './gumloop_coordinator.mjs';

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

const ops='https://opshub.apps.opendoor.com';
const record=(surface,path,site=ops)=>buildRecordRead({url:new URL(site+path),
  binding:{address_id:'fixture-1',flip_token:'abc',customer_id:'fixture-2'},
  options:{surface,expectedAddress:'100 Fixture Way, Test City, CA 90000',expectedName:'Test Requester',listingId:'MLS42',timeoutMs:350}});
async function mockRecord(path,html,site=ops){
  // The context intercepts every request, including these route-shaped fixtures.
  await page.goto(site+path);await page.setContent(html);
}
test('qualification is scoped to the correct rendered section and matching property links only',async()=>{
  const path='/property/fixture-1/flips',read=record('qualified_flips',path);
  await mockRecord(path,identity+'<section><h2>Unqualified flips</h2>Declined</section>');
  assert.equal((await page.evaluate(read)).ready,false);
  await page.evaluate(()=>setTimeout(()=>document.body.insertAdjacentHTML('beforeend',
    '<section><h2>Qualified flips</h2><a href="/property/fixture-1/flip/abc/resale">Listed</a></section>'),25));
  const result=await page.evaluate(read);
  assert.deepEqual(result.links,[{label:'Listed',flip_token:'abc'}]);assert.equal(result.text,'Listed');
  await mockRecord(path,identity+'<section><h2>Qualified flips</h2>Listed<h2>Unqualified flips</h2>Denied</section>');
  assert.equal((await page.evaluate(read)).status,'needs_review');
});
test('same-home overview redirect exposes only the qualified group, never its landing flip status',async()=>{
  const base='/property/fixture-1', landing=base+'/flip/abc';
  const header='<header><span>100 Fixture Way, Test City, CA 90000</span><span>Offered</span><button>Switch flip</button></header>';
  const menu='<div role="menu"><div role="group"><div>Qualified flips</div><a href="'+landing+'/acquisition">Current row</a></div><div role="group">Unqualified flips: Declined</div></div>';
  await mockRecord(base,header);
  await page.evaluate(({landing,menu})=>setTimeout(()=>{
    history.replaceState({},'',landing);
    document.body.insertAdjacentHTML('beforeend',menu);
  },40),{landing,menu});
  for(const start of [base,base+'/flips']){
    const result=await page.evaluate(record('qualified_flips',start));
    assert.equal(result.path,landing);
    assert.equal(result.text,'Current row');
    assert.equal(result.links[0].flip_token,'abc');
  }
  for(const path of [landing+'/acquisition',base+'/flip/other',landing+'?other=1',landing+'#tab',landing.replace('fixture-1','fixture-2')]){
    await mockRecord(path,header+menu);
    assert.equal((await page.evaluate(record('qualified_flips',base))).reason,'target_mismatch');
  }
  for(const html of [header,header.replace('100 Fixture','101 Fixture')+menu,header+menu.replace('Qualified flips','Unqualified flips')]){
    await mockRecord(landing,html);
    assert.equal((await page.evaluate(record('qualified_flips',base))).ready,false);
  }
});
test('Switch flip modal keeps only explicit Yes rows from the same visible property',async()=>{
  const path='/property/fixture-1/flip/abc',read=record('qualified_flips','/property/fixture-1/flips');
  const head='<h1>Operations</h1><div role="toolbar"><nav>Overview</nav><div><span>100 Fixture Way</span><br>Test City, CA 90000</div><button aria-label="Switch flip"></button></div>';
  const table='<div role="dialog"><h2>Switch flip</h2><table><tr><th>Flip token</th><th>Qualified</th><th>Status</th><th>Created</th></tr>'+
    '<tr><td><a href="'+path+'">abc</a></td><td><a href="'+path+'">Yes</a></td><td>Closed</td><td>Dec 1</td></tr>'+
    '<tr><td><a href="/property/fixture-1/flip/zzz">zzz</a></td><td>No</td><td>Denied</td><td>Dec 2</td></tr></table></div>';
  await mockRecord(path,head);
  const before=await page.evaluate(read);
  assert.equal(before.reason,'switch_flip_required');
  await page.evaluate(html=>{
    document.querySelector('[role=toolbar]').setAttribute('aria-hidden','true');
    document.body.insertAdjacentHTML('beforeend',html);
  },table);
  const after=await page.evaluate(read);
  assert.equal(after.reason,'prior_identity_required');
  assert.equal(after.ready,false);
  const packet=compactSession({id:'s',state:'completed',messages:[{parts:[before,after].map(e=>({
    type:'tool_invocation',toolName:'browser',result:{result:{stdout:'BROWSER_EVIDENCE:'+JSON.stringify(e)}}}))}]});
  assert.equal(packet.native_evidence.ready,true);
  assert.equal(packet.native_evidence.text,'abc | Yes | Closed | Dec 1');
  assert.equal(packet.native_evidence.links.length,1);
  for(const invalid of [table.replace('Yes','No'),table.replace('Yes','Maybe'),table.replace('Qualified','Primary'),
      table.replace('fixture-1','fixture-2'),table.replace('>abc<','>zzz<'),table.replace('Switch flip','Activity'),
      table.replace('<table>','<address>101 Fixture Way</address><table>')]){
    await mockRecord(path,identity+invalid);
    const result=await page.evaluate(read);
    assert.equal(result.ready,false);
    assert.equal(result.links,undefined);
  }
});

test('exact split property headers work alongside unrelated titles; wrong units and stale labels stay blocked',async()=>{
  const path='/property/fixture-1/flip/abc/acquisition',read=record('transaction',path);
  const html='<h1>OpsHub</h1><header><h2>100 Fixture Way<br>Test City, CA 90000</h2>'+
    '<div>Acquisition</div><span>Sent</span><span>Final</span><span>Selected: Product</span></header>';
  await mockRecord(path,html);
  assert.equal((await page.evaluate(read)).text,'Sent\nFinal');
  for(const bad of [html.replace('Way','Way Unit B'),html.replace('<header>','<header hidden>'),
      html+'<div data-testid="property-address">101 Fixture Way</div>']){
    await mockRecord(path,bad);
    assert.equal((await page.evaluate(read)).ready,false);
  }
});

test('bound Acquisition waits past product selection for the actual header badge',async()=>{
  const path='/property/fixture-1/flip/abc/acquisition', read=record('transaction',path);
  const header='<header><span>100 Fixture Way, Test City, CA 90000</span><span>Acquisition</span><span id="badge"></span><span>Selected: CNML</span><button>Switch flip</button></header>';
  await mockRecord(path,header+'<aside>In Contract</aside>');
  assert.equal((await page.evaluate(read)).ready,false);
  await page.evaluate(()=>setTimeout(()=>document.querySelector('#badge').textContent='In Contract',140));
  const result=await page.evaluate(read);
  assert.equal(result.section,'Acquisition');
  assert.equal(result.text,'In Contract');
  await mockRecord(path,header.replace('Acquisition','Resale').replace('id="badge">','id="badge">Sold'));
  assert.equal((await page.evaluate(read)).ready,false);
});
test('plain Switch flip toolbar preserves paired status and does not borrow another unit',async()=>{
  const path='/property/fixture-1/flip/abc/acquisition',read=record('transaction',path);
  const html='<div><a>100 Fixture Way, Test City, CA 90000</a><div><strong>Acquisition</strong></div>'+
    '<span>Sent</span><span>Finalizing</span><span>Selected: CNML</span><div><button>Switch flip</button></div></div>';
  await mockRecord(path,html);
  assert.equal((await page.evaluate(read)).text,'Sent\nFinalizing');
  await mockRecord(path,html.replace('Way,','Way Unit B,')+'<aside>100 Fixture Way, Test City, CA 90000</aside>');
  assert.equal((await page.evaluate(read)).ready,false);
});
test('each panel is bound to identity and path, not another transaction or hidden content',async()=>{
  const path='/property/fixture-1/flip/abc/resale';
  for(const [surface,label] of [['transaction','Resale'],['participants','Participants'],['assessments','Assessments & Inspections']]){
    const read=record(surface,path);
    await mockRecord(path,identity+'<section><h2>'+label+'</h2>Visible<span hidden>Secret</span></section><article>Unrelated</article>');
    assert.equal((await page.evaluate(read)).text,'Visible');
    await mockRecord(path.replace('abc','other'),identity);
    assert.equal((await page.evaluate(read)).reason,'target_mismatch');
  }
  await mockRecord(path,'<h1>Another property</h1><section><h2>Resale</h2>Listed</section>');
  assert.equal((await page.evaluate(record('transaction',path))).ready,false);
});
test('visible activity never certifies full history',async()=>{
  const path='/customers/fixture-2';
  await mockRecord(path,'<h1>Test Requester</h1><section><h2>Notes</h2>One note</section>');
  const result=await page.evaluate(record('activity',path));
  assert.equal(result.coverage.complete,false);assert.equal(result.text,'One note');
});
test('exact MLS record distinguishes explicit unknown from missing; no other listing evidence',async()=>{
  const path='/properties/fixture-1',site='https://investments.apps.opendoor.com',read=record('mls',path,site);
  await mockRecord(path,identity+'<section><h2>MLS420</h2>Builder: Other</section><section><h2>MLS42</h2>Builder: Unknown</section>',site);
  assert.equal((await page.evaluate(read)).text,'Builder: Unknown');
  await mockRecord(path,identity+'<section><h2>MLS42</h2>Year built: 2016<h2>MLS88</h2>Builder: Other</section>',site);
  assert.equal((await page.evaluate(read)).reason,'mixed_listing_sections');
  await mockRecord(path,identity+'<section><h2>MLS42</h2>Year built: 2016</section>',site);
  assert.doesNotMatch((await page.evaluate(read)).text,/builder|unknown/i);
  const publicPath='/properties/aid_fixture-1',publicSite='https://www.opendoor.com';
  await mockRecord(publicPath,identity+'<section><h2>Home facts</h2>Year built: 2016</section>',publicSite);
  assert.equal((await page.evaluate(record('public_listing',publicPath,publicSite))).text,'Year built: 2016');
});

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
