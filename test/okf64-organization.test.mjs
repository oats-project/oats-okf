import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fixture, ok, refused, CLAIM, CLI, FAKE_GH } from './fixtures/subjects-propose.mjs';
import { validate } from './fixtures/bridged-base.mjs';
import { isolatedGit } from './fixtures/isolated-git.mjs';
// An organization's soul (OATS_SOUL_REPOSITORY, set by the framework alone): its knowledge is in the folder
// knowledge of its own repository, with no bindings file, no state directory and no okf.json. Real Git, a local
// bare remote and the shipped publication helper; gh is a local adapter.

/** A soul's repository at a remote, without knowledge, and the soul's agent with nothing set. `github`: the
 *  address is GitHub's, which git reads from that remote. */
function organization(t, { github = true, files = {} } = {}) {
  const f = fixture(t), work = join(f.dir, 'souls-work'), origin = join(f.dir, 'souls.git'), soul = join(f.dir, 'deployment/agents/source/souls/abc');
  const put = (path, text) => { fs.mkdirSync(dirname(join(work, path)), { recursive: true }); fs.writeFileSync(join(work, path), text); };
  put('souls/source/soul.yaml', 'name: source\n');
  for (const [path, text] of Object.entries(files)) put(path, text);
  f.git(work, 'init', '-q', '-b', 'trunk'); f.git(work, 'add', '-A'); f.git(work, 'commit', '-qm', 'souls');
  f.git(f.dir, 'clone', '-q', '--bare', work, origin);
  fs.rmSync(join(soul, 'okf.json'));
  fs.writeFileSync(join(soul, 'soul.yaml'), 'schemaVersion: 2\nname: source\ndescription: "Works on the product: all of it."\n');
  const address = github ? 'https://github.com/acme/kb.git' : origin;
  const config = join(f.dir, 'gitconfig');
  fs.writeFileSync(config, github ? `[url "${origin}"]\n\tinsteadOf = ${address}\n` : '');
  isolatedGit(f.dir, config);
  // The repository's default branch is not called main.
  fs.writeFileSync(join(f.dir, 'ghbin', 'gh'), `#!${process.execPath}\n${FAKE_GH.replace("baseRefName: 'main'", "baseRefName: 'trunk'")}`, { mode: 0o755 });
  const call = (args, env = {}, { event } = {}) => {
    const e = { HOME: join(f.dir, 'user'), PATH: `${join(f.dir, 'bin')}:${join(f.dir, 'ghbin')}:${dirname(process.execPath)}:/usr/bin:/bin`, LANG: 'C',
      OATS_SOUL: soul, OATS_SETTINGS: '{}', OATS_TEAM_SCOPE: join(f.dir, 'deployment'), OATS_INSTANCE_HOME: f.home, OATS_INSTANCE: 'src', OATS_SOUL_REPOSITORY: address,
      FIXTURE_GH_STATE: join(f.dir, 'gh-state.json'), FIXTURE_REMOTE: origin, ...(event ? { OATS_EVENT: event } : {}), ...env };
    const r = spawnSync(process.execPath, [CLI, ...args, ...(event ? [] : ['--json'])], { cwd: f.home, env: e, encoding: 'utf8', timeout: 120000 });
    let out = null; try { out = JSON.parse(r.stdout); } catch { /* asserted */ }
    assert.ok(out, `JSON: ${r.stdout}${r.stderr}`);
    return { status: r.status, out, stderr: r.stderr };
  };
  const readiness = () => {
    const input = JSON.stringify({ schemaVersion: 1, phase: 'check', slot: 'knowledge', capability: 'oats.okf', input: { context: {}, action: { kind: 'hook', name: 'spawn' } }, settings: {} });
    const r = spawnSync(process.execPath, [join(dirname(CLI), 'oats-okf-binding.mjs'), 'check'], { cwd: f.home, input, encoding: 'utf8', timeout: 120000,
      env: { HOME: join(f.dir, 'user'), PATH: `${join(f.dir, 'bin')}:${dirname(process.execPath)}:/usr/bin:/bin`, OATS_SOUL: soul, OATS_TEAM_SCOPE: join(f.dir, 'deployment'), OATS_SOUL_REPOSITORY: address } });
    const out = JSON.parse(r.stdout || "{}"); assert.equal(out.ok, true, r.stdout + r.stderr); return out.result;
  };
  return { ...f, origin, soul, call, put, work, readiness };
}

test('with nothing set, a repository without knowledge is an empty base: the agent starts, and reading says that there is nothing yet', t => {
  const f = organization(t), before = f.git(f.origin, 'for-each-ref');
  const spawned = f.call([], {}, { event: 'spawn' });
  assert.equal(spawned.status, 0, JSON.stringify(spawned.out));
  assert.match(spawned.out.brief, /- workstream\/source — Works on the product: all of it\. \(no claims yet\)/);
  assert.match(ok(f.call(['index'])).indexes[0].text, /No claims are about this subject yet\./);
  const [base] = ok(f.call(['bases'])).bases;
  assert.deepEqual([base.alias, base.root, base.acceptedBranch, base.layout, base.commit], ['knowledge', 'knowledge', 'trunk', 'subjects', f.git(f.origin, 'rev-parse', 'trunk')], 'the receipt names the accepted commit');
  assert.equal(f.git(f.origin, 'for-each-ref'), before, 'reading writes nothing to the repository');
});

test('the first proposal carries the base and the lesson in one commit on the accepted one; the next agent of the soul reads it once it is merged', t => {
  const f = organization(t), plan = ok(f.call(['propose', '--plan', '--slug', 'pin'])), head = f.git(f.origin, 'rev-parse', 'trunk');
  assert.equal(plan.bases[0].accepted, head);
  fs.mkdirSync(join(plan.bases[0].clone, 'knowledge/claims/decisions'), { recursive: true });
  fs.writeFileSync(join(plan.bases[0].clone, 'knowledge/claims/decisions/pin.md'), CLAIM('\nabout: [workstream/source]'));
  const checked = ok(f.call(['propose', '--check', '--slug', 'pin']));
  assert.deepEqual(checked.bases[0].changed, ['claims/decisions/pin.md', 'claims/index.md', 'claims/log.md', 'index.md', 'log.md', 'okf-base.json', 'subjects/index.md', 'subjects/log.md', 'subjects/workstream/source.md', 'subjects/workstream/source/index.md', 'verdicts/index.md', 'verdicts/log.md'].map(p => `A knowledge/${p}`));
  const [pr] = ok(f.call(['propose', '--apply', '--slug', 'pin', '--digest', checked.digest])).prs;
  assert.equal(f.git(f.origin, 'rev-parse', `${pr.head}^`), head, 'one commit');
  const out = join(f.dir, 'published');
  f.git(f.dir, 'clone', '-q', '--branch', pr.branch, f.origin, out);
  const judged = validate(join(out, 'knowledge'), { strict: false });
  assert.deepEqual(judged.out.errors, ["claims/decisions/pin.md: missing 'id' (stamped by the maintainer at acceptance)"], judged.text);
  f.git(f.origin, 'update-ref', 'refs/heads/trunk', pr.head);
  assert.match(ok(f.call(['index', '--fresh'])).indexes[0].text, /Pin owners before the first read/);
  // Then nothing is added any more, and another soul of the repository gets its own subject.
  fs.writeFileSync(join(f.soul, 'soul.yaml'), 'schemaVersion: 2\nname: other\n');
  assert.match(ok(f.call(['index'])).indexes[0].text, /# other[\s\S]*No claims are about this subject yet\./);
  assert.match(ok(f.call(['index', 'workstream/source'])).indexes[0].text, /Pin owners before the first read/);
});

test("the plan's start is worked out anew: a changed one is refused", t => {
  const f = organization(t), plan = ok(f.call(['propose', '--plan', '--slug', 'pin'])), file = join(plan.proposal, 'plan.json');
  const recorded = JSON.parse(fs.readFileSync(file, 'utf8'));
  recorded.bases[0].start = recorded.bases[0].accepted;
  fs.writeFileSync(file, JSON.stringify(recorded));
  refused(f.call(['propose', '--check', '--slug', 'pin']), 'E_PROPOSAL_FORMAT', /plan a new proposal/);
});

test('what stands in the way of proposing is a warning of the start, and never stops it', t => {
  const f = organization(t);
  fs.writeFileSync(join(f.dir, 'ghbin', 'gh'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  assert.match(f.call([], {}, { event: 'spawn' }).out.warning, /gh auth login/);
  const local = organization(t, { github: false }), spawned = local.call([], {}, { event: 'spawn' });
  assert.equal(spawned.status, 0);
  assert.match(spawned.out.warning, /not on GitHub/);
  refused(local.call(['propose', '--plan', '--slug', 'x']), 'E_UNSUPPORTED', /not on GitHub/);
});

test('readiness and setup --check know an organization: ready with nothing set, and a repository that is away is unavailable, not a wrong setting', async t => {
  const f = organization(t);
  const checked = f.call(['setup', '--check', '--soul', f.soul]).out;
  const rows = (checked.result ?? checked.error?.result)?.checks;
  assert.ok(rows, JSON.stringify(checked));
  assert.deepEqual(rows.filter(r => /^(settings|bindings|state|state-dir|declaration|base:knowledge)$/.test(r.id)).map(r => [r.id, r.status]), [['settings', 'ok'], ['bindings', 'ok'], ['state', 'ok'], ['base:knowledge', 'ok'], ['declaration', 'ok']], JSON.stringify(rows));
  assert.equal(f.readiness().status, 'ready', JSON.stringify(f.readiness()));
  fs.rmSync(join(f.dir, 'deployment/.oats-okf'), { recursive: true });
  fs.renameSync(f.origin, `${f.origin}.away`);
  const away = f.readiness();
  assert.deepEqual([away.status, away.problems.map(p => p.code)], ['unavailable', ['provider-unavailable']], JSON.stringify(away));
});

test('a repository that cannot be read now does not stop the start, which says so', t => {
  const f = organization(t);
  fs.renameSync(f.origin, `${f.origin}.away`);
  const spawned = f.call([], {}, { event: 'spawn' });
  assert.equal(spawned.status, 0, JSON.stringify(spawned.out));
  assert.match(spawned.out.warning, /the soul's repository could not be read/);
  assert.ok(fs.existsSync(join(f.home, 'okf-harvest-policy.json')));
  refused(f.call(['index']), 'E_BASE_UNAVAILABLE');
  fs.renameSync(`${f.origin}.away`, f.origin);
  ok(f.call(['index']));
});

test('a value that is no address is refused by the name of the variable, and is not repeated; a folder that is no base is refused as before', t => {
  const f = organization(t, { files: { 'knowledge/readme.md': '# Ours\n' } });
  for (const value of ['acme/kb', 'https://user:SECRET@github.com/acme/kb.git', '--upload-pack=SECRET', 'ext::sh -c SECRET']) {
    const r = f.call(['index'], { OATS_SOUL_REPOSITORY: value });
    refused(r, 'E_CONFIG', /OATS_SOUL_REPOSITORY is not a repository's address/);
    assert.doesNotMatch(JSON.stringify(r.out) + r.stderr, /SECRET/);
  }
  refused(f.call(['index']), 'E_USAGE', /base knowledge has no subject layout/);
});

test('outside an organization nothing changes: without the variable, or with a bindings file, every answer is what it was', t => {
  const f = organization(t);
  for (const env of [{ OATS_SOUL_REPOSITORY: '' }, { OATS_SOUL_REPOSITORY: undefined }]) {
    refused(f.call(['index'], env), 'E_CONFIG', /^soul has no okf\.json: this soul reads\/owns no knowledge yet\./);
    const spawned = f.call([], env, { event: 'spawn' });
    assert.equal(spawned.status, 1);
    assert.match(spawned.out.warning, /E_CONFIG: soul has no okf\.json/);
  }
  const settings = { OATS_SETTINGS: JSON.stringify({ 'bindings-file': join(f.dir, 'deployment/okf-bindings.json') }) };
  refused(f.call(['index'], settings), 'E_CONFIG', /^soul has no okf\.json/);
  fs.writeFileSync(join(f.soul, 'okf.json'), JSON.stringify({ version: 2, subjects: ['system/okf'] }));
  assert.equal(ok(f.call(['bases'], settings)).bases[0].alias, 'kb');
  refused(f.call(['index'], { OATS_SOUL_REPOSITORY: '' }), 'E_CONFIG', /set one absolute bindings-file/);
});
