import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  allSteps,
  buildChecklist,
  countProgress,
  freeStatusOnly,
  nextStep,
  stepDomId,
  stepStatus,
  TERRITORIES,
  toAnswers,
  type Answers,
  type StepStatus,
} from './src/model.ts';
import { parseProfile } from './src/storage.ts';

const root = dirname(fileURLToPath(import.meta.url));

function answers(overrides: Partial<Answers> = {}): Answers {
  return {
    nationality: 'Japão',
    visaType: 'VistoTesteXYZ',
    communityId: 'galicia',
    city: 'CidadeTesteXYZ',
    workPermitScope: 'both',
    ...overrides,
  };
}

const IRELAND_PATHS = [
  'https://www.ie-work-permits.com/eligibility',
  'https://www.ie-work-permits.com/visa-guide',
  'https://www.ie-work-permits.com/apply',
  'https://www.ie-work-permits.com/occupations',
  'https://www.ie-work-permits.com/companies',
  'https://www.ie-work-permits.com/sectors',
  'https://www.ie-work-permits.com/counties',
  'https://www.ie-work-permits.com/nationalities',
];

test('any nationality produces five tracks and three layers', () => {
  const japan = buildChecklist(answers({ nationality: 'Japão' }));
  const brazil = buildChecklist(answers({ nationality: 'Brasil' }));
  assert.deepEqual(japan.tracks.map(track => track.id), [
    'work-permit',
    'nie-tie',
    'empadronamiento',
    'bank',
    'social-security',
  ]);
  assert.deepEqual(
    japan.tracks.map(track => track.layers.map(layer => layer.id)),
    japan.tracks.map(() => ['national', 'community', 'city']),
  );
  assert.deepEqual(
    allSteps(japan).map(step => step.id),
    allSteps(brazil).map(step => step.id),
  );
  for (const step of allSteps(japan)) {
    assert.equal(step.phase, 'unconfirmed');
    assert.doesNotMatch(step.body, /\d/);
    assert.equal(step.body.includes('€'), false);
  }
});

test('national layer is free and territorial layers are paid confirm steps', () => {
  const checklist = buildChecklist(answers());
  for (const track of checklist.tracks) {
    assert.equal(track.layers[0].access, 'free');
    assert.equal(track.layers[1].access, 'paid');
    assert.equal(track.layers[2].access, 'paid');
    for (const step of [...track.layers[1].steps, ...track.layers[2].steps]) {
      assert.equal(step.access, 'paid');
      assert.equal(step.defaultStatus, 'confirm');
      assert.equal(step.reminder, true);
      assert.equal(step.href, undefined);
      assert.equal(stepStatus(step, { [step.id]: 'done' }), 'confirm');
    }
  }
});

test('Ireland steps hand off to the public pages and Spain stays in confirm', () => {
  const steps = allSteps(buildChecklist(answers()));
  const ireland = steps.filter(step => step.irelandHandoff);
  assert.deepEqual(ireland.map(step => step.href), IRELAND_PATHS);
  for (const step of ireland) {
    assert.equal(step.access, 'free');
    assert.equal(step.defaultStatus, 'todo');
    assert.equal(step.reminder, false);
    assert.equal(step.href?.includes('/api/'), false);
  }
  const spain = steps.find(step => step.id === 'work-permit:national:spain');
  assert.ok(spain);
  assert.equal(spain?.href, undefined);
  assert.equal(spain?.defaultStatus, 'confirm');
  assert.match(spain?.body ?? '', /VistoTesteXYZ/);
  assert.match(spain?.body ?? '', /confirmar/);
});

test('city and community names stay in their own layers', () => {
  const steps = allSteps(buildChecklist(answers()));
  for (const step of steps) {
    if (step.layer === 'city') assert.match(step.body, /CidadeTesteXYZ/);
    else assert.doesNotMatch(step.body, /CidadeTesteXYZ/);
    if (step.layer === 'community') assert.match(step.body, /Galicia/);
    else assert.doesNotMatch(step.body, /Galicia/);
  }
  const mentioned = steps.filter(step => step.body.includes('VistoTesteXYZ')).map(step => step.id).sort();
  assert.deepEqual(mentioned, ['nie-tie:national', 'work-permit:national:spain']);
});

test('next step skips Ireland links when the scope is Spain only', () => {
  const spain = answers({ workPermitScope: 'spain' });
  const checklist = buildChecklist(spain);
  assert.equal(nextStep(checklist, spain, {})?.id, 'work-permit:national:spain');
  assert.ok(allSteps(checklist).some(step => step.href === 'https://www.ie-work-permits.com/eligibility'));

  const both = answers({ workPermitScope: 'both' });
  const bothList = buildChecklist(both);
  assert.equal(nextStep(bothList, both, {})?.id, 'work-permit:national:eligibility');
  assert.equal(
    nextStep(bothList, both, { 'work-permit:national:eligibility': 'done' })?.id,
    'work-permit:national:visa-guide',
  );
});

test('after the free steps, the next step is the paid community layer', () => {
  const profile = answers();
  const checklist = buildChecklist(profile);
  const saved: Record<string, StepStatus> = {};
  for (const step of allSteps(checklist)) {
    if (step.access === 'free') saved[step.id] = 'done';
  }
  const next = nextStep(checklist, profile, saved);
  assert.equal(next?.id, 'work-permit:community');
  assert.equal(next?.access, 'paid');
  assert.deepEqual(countProgress(allSteps(checklist), saved), {
    done: allSteps(checklist).filter(step => step.access === 'free').length,
    total: allSteps(checklist).length,
  });
});

test('answers accept any nationality and reject an unknown community', () => {
  assert.equal(toAnswers({
    nationality: '  Nárnia  ',
    visaType: 'visto de empreendedor',
    communityId: 'ceuta',
    city: ' Ceuta ',
    workPermitScope: 'ireland',
  })?.nationality, 'Nárnia');
  assert.equal(toAnswers({
    nationality: 'Brasil',
    visaType: 'trabalho',
    communityId: 'atlantis',
    city: 'Lisboa',
    workPermitScope: 'spain',
  }), null);
  assert.throws(() => buildChecklist(answers({ communityId: 'atlantis' })));
  assert.equal(TERRITORIES.length, 19);
  assert.deepEqual(
    TERRITORIES.filter(territory => territory.kind === 'city').map(territory => territory.id),
    ['ceuta', 'melilla'],
  );
});

test('stored profile keeps national state and drops paid layers', () => {
  const parsed = parseProfile({
    version: 1,
    answers: answers(),
    updatedAt: '2026-12-14T12:00:00.000Z',
    status: {
      'work-permit:national:eligibility': 'done',
      'work-permit:community': 'done',
      'bank:city': 'done',
      'nie-tie:national': 'nope',
    },
  });
  assert.deepEqual(parsed?.status, { 'work-permit:national:eligibility': 'done' });
  assert.equal(parsed?.answers.nationality, 'Japão');
  assert.equal(parseProfile({ version: 2 }), null);
  assert.deepEqual(freeStatusOnly({
    'bank:national': 'confirm',
    'bank:city': 'done',
  }), { 'bank:national': 'confirm' });
  assert.equal(stepDomId('work-permit:national:eligibility'), 'passo-work-permit-national-eligibility');
});

test('the module does not invent a euro price, an API, or a checkout', () => {
  const sources = [
    'src/model.ts',
    'src/storage.ts',
    'src/Shell.tsx',
    'src/pages/Home.tsx',
    'src/pages/About.tsx',
    'src/pages/Checklist.tsx',
  ].map(path => readFileSync(join(root, path), 'utf8')).join('\n');

  assert.match(sources, /preço em euros fica por fixar/);
  assert.match(sources, /não é aconselhamento jurídico/i);
  assert.doesNotMatch(sources, /€\s*\d|\d[\d.,]*\s*€/);
  assert.doesNotMatch(sources, /\d[\d.,]*\s*euros?|euros?\s*\d/i);
  assert.doesNotMatch(sources, /\/api\//);
  assert.doesNotMatch(sources, /stripe/i);
  assert.doesNotMatch(sources, /\bprazo de \d/i);
  assert.doesNotMatch(sources, /\b\d+\s+dias\b/i);
});
