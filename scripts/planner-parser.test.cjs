const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function compile(relative, dependencies = {}) {
  const source = fs.readFileSync(path.join(__dirname, '..', relative), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', code)(id => {
    if (id === '../design-system/colors.generated') return compile('design-system/colors.generated.ts');
    if (!(id in dependencies)) throw new Error('Unexpected import: ' + id);
    return dependencies[id];
  }, mod, mod.exports);
  return mod.exports;
}
function loadParser() {
  const catalog = compile('constants/plannerServices.ts');
  return compile('services/aiParser.ts', { '../constants/plannerServices': catalog });
}
test('mobile prompt parser reads the total budget, not the first service price', () => {
  const { parseNaturalLanguagePrompt } = loadParser();
  for (const [note, budget] of [
    ['Photography 25k. Engagement in Patiala for 150 guests. Budget ₹4 lakh.', 400000],
    ['Photography budget 25k. Engagement in Patiala for 150 guests. Total budget ₹4L.', 400000],
    ['Birthday in Patiala for 50 guests, budget 1.5 lakh.', 150000],
    ['Reception for 1,000 guests. Budget INR 12,00,000.', 1200000],
  ]) {
    const result = parseNaturalLanguagePrompt(note, 'Patiala');
    assert.equal(result.totalBudget, budget);
  }
  assert.ok(parseNaturalLanguagePrompt('Plan a birthday', 'Patiala').missingInfo.some(s => s.includes('budget limit')));
  assert.deepEqual(
    parseNaturalLanguagePrompt('Jaipur engagement for 120 guests with catering and decor. Budget ₹6 lakh.', 'Patiala').selectedServiceKeys,
    ['catering', 'decor']
  );
});

test('offline planner builds an exact, service-aware budget allocation', () => {
  const catalog = compile('constants/plannerServices.ts');
  const { createLocalBudgetPlan } = compile('services/localBudgetPlanner.ts', {
    '../constants/plannerServices': catalog,
  });
  const result = createLocalBudgetPlan({
    totalBudget: 2500000,
    guestCount: 250,
    city: 'Jaipur',
    vibe: 'Royal Heritage',
    eventType: 'Wedding',
    services: ['venue', 'catering', 'decor', 'photography'],
    confirmedDetails: true,
  });
  assert.equal(result.categories.reduce((sum, item) => sum + item.amount, 0), 2500000);
  assert.deepEqual(result.interpretation.services, ['venue', 'catering', 'decor', 'photography']);
  assert.ok(result.categories.every(item => item.lowEstimate > 0 && item.highEstimate >= item.lowEstimate));
  assert.ok(result.categories.some(item => item.service === 'buffer'));
});

test('offline planner adjusts benchmark ranges by Indian city market', () => {
  const catalog = compile('constants/plannerServices.ts');
  const { createLocalBudgetPlan } = compile('services/localBudgetPlanner.ts', {
    '../constants/plannerServices': catalog,
  });
  const base = { totalBudget: 1200000, guestCount: 200, vibe: 'Elegant', eventType: 'Wedding', services: ['venue'] };
  const mumbai = createLocalBudgetPlan({ ...base, city: 'Mumbai' });
  const patiala = createLocalBudgetPlan({ ...base, city: 'Patiala' });
  assert.ok(mumbai.categories[0].highEstimate > patiala.categories[0].highEstimate);
});


test('starter template keeps supplied values and rejects incomplete or changed category', () => {
  const { parseStarterDraft, starterBudget } = compile('services/plannerStarter.ts');
  const partial=parseStarterDraft('Plan a Wedding in Patiala for [Guest count] guests on [Event date]. Budget: ₹[Your budget]. [Your venue decision].','Wedding');
  assert.equal(partial.city,'Patiala');assert.equal(partial.guestCount,0);assert.equal(partial.totalBudget,0);assert.equal(partial.date,'');assert.equal(partial.venueStatus,undefined);
  const complete=parseStarterDraft('Plan a Wedding in Patiala for 150 guests on 20/02/2027. Budget: ₹1.5 lakh. Venue already booked.','Wedding');
  assert.deepEqual(complete,{eventType:'Wedding',city:'Patiala',guestCount:150,totalBudget:150000,date:'2027-02-20',venueStatus:'booked'});
  assert.equal(parseStarterDraft('Plan a Corporate Event in Patiala for 150 guests on 20/02/2027. Budget: ₹1.5 lakh. Need a venue.','Wedding'),undefined);
  assert.equal(starterBudget('₹4,00,000'),400000);assert.equal(starterBudget('ABCD'),0);
  assert.equal(parseStarterDraft('Plan a Wedding in Patiala for 150 guests on 31/02/2027. Budget: ₹1.5 lakh. No venue needed.','Wedding').date,'');
});

test('optional celebration traditions keep general events and filter only catalogue-tagged events', () => {
  const {catalogueTraditions,filterCelebrations}=compile('services/celebrationTraditions.ts',{react:{useSyncExternalStore:()=>''}});
  const hindu={id:'hindu',name:'Hindu'},sikh={id:'sikh',name:'Sikh'},muslim={id:'muslim',name:'Muslim'},christian={id:'christian',name:'Christian'};
  const rows=[{id:'corporate',traditions:[]},{id:'birthday',traditions:[]},{id:'havan',traditions:[hindu]},{id:'haldi',traditions:[hindu,sikh,muslim]},{id:'akhand-path',traditions:[sikh]},{id:'nikah',traditions:[muslim]},{id:'baptism',traditions:[christian]},{id:'unmigrated'}];
  assert.deepEqual(catalogueTraditions(rows).map(x=>x.id),['christian','hindu','muslim','sikh']);
  assert.equal(filterCelebrations(rows,'').length,rows.length);
  assert.deepEqual(filterCelebrations(rows,'hindu').map(x=>x.id),['corporate','birthday','havan','haldi']);
  assert.deepEqual(filterCelebrations(rows,'sikh').map(x=>x.id),['corporate','birthday','haldi','akhand-path']);
  assert.deepEqual(filterCelebrations(rows,'muslim').map(x=>x.id),['corporate','birthday','haldi','nikah']);
  assert.deepEqual(filterCelebrations(rows,'christian').map(x=>x.id),['corporate','birthday','baptism']);
});

test('celebration hierarchy places faith subgroups under the same Religious & Spiritual root',()=>{
 const {groupCelebrations}=compile('services/celebrationTraditions.ts',{react:{useSyncExternalStore:()=>''}});
 const list=[{id:'wedding',group:'Weddings'},{id:'havan',group:'Religious / Hindu'},{id:'birthday',group:'Milestones'},{id:'sikh-kirtan',group:'Religious / Sikh'}];
 const groups=groupCelebrations(list);
 assert.deepEqual(groups.map(g=>g.title),['Weddings','Religious & Spiritual','Milestones']);
 assert.deepEqual(groups[1].children.map(g=>g.title),['Hindu','Sikh']);
 assert.deepEqual(groups[1].children[1].items.map(i=>i.id),['sikh-kirtan']);
});

test('multi-event category and faith changes never retain incompatible previous celebrations',()=>{
 const {retainMatchingDrafts,matchingCelebrations}=compile('services/celebrationTraditions.ts',{react:{useSyncExternalStore:()=>''}});
 const hindu={id:'hindu',name:'Hindu'},sikh={id:'sikh',name:'Sikh'};
 const items=[{id:'wedding',group:'Weddings',traditions:[]},{id:'havan',group:'Religious / Hindu',traditions:[hindu]},{id:'sikh-kirtan',group:'Religious / Sikh',traditions:[sikh]}];
 assert.deepEqual(retainMatchingDrafts([{id:'wedding'}],items,'Religious',''),[]);
 assert.deepEqual(retainMatchingDrafts([{id:'havan'},{id:'sikh-kirtan'}],items,'Religious','sikh'),[{id:'sikh-kirtan'}]);
 assert.deepEqual(matchingCelebrations(items,'Religious','hindu').map(item=>item.id),['havan']);
 assert.deepEqual(retainMatchingDrafts([],items,'Weddings',''),[]);
});
