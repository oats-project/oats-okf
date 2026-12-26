// The knowledge of an organization's souls, where nobody set anything. The
// framework names the repository that keeps a soul's files in
// OATS_SOUL_REPOSITORY (aweb: only in an organization's directory; it sets the
// variable for every hook and command it runs, empty everywhere else). Without
// a `bindings-file`, the soul's knowledge is then one Git base there: the folder
// `knowledge` on the repository's default branch, in the subject layout, with a
// subject for each soul. What is not there yet, the base or the subject, is
// added in a commit of this computer's (startCommit): a reader reads it as
// empty, and the first proposal carries it into its pull request.
import { tmpdir } from 'node:os';
import { isAbsolute } from 'node:path';
import { fs, join, dirname, fail, exec, hash, identifier, readJSON, save, redactUrls } from './io.mjs';
import { gitEnv } from './stores.mjs';
import { SENTINEL, RESERVED_NODES, KINDS, bridged, generate, layoutOf, parseFrontmatter, readConcepts, staleViews, subjectFile, SUBJECT_REF } from './okf-reindex.mjs';

export const VARIABLE = 'OATS_SOUL_REPOSITORY';
const ALIAS = 'knowledge', KIND = 'workstream';
const HTTPS = /^https:\/\/[A-Za-z0-9.-]+\/[\w./-]+\.git$/, SCP = /^git@[A-Za-z0-9.-]+:[\w./-]+$/, SSH = /^ssh:\/\/(?:[A-Za-z0-9._-]+@)?[A-Za-z0-9.-]+(?::\d+)?\/[\w./-]+$/;
const GITHUB = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com(?::22)?\/)([\w.-]+\/[\w.-]+?)(?:\.git)?$/i;

/** The repository the framework names, or null; a value that is no address is refused, and not repeated. */
export function soulRepository(env = process.env) {
  const value = env[VARIABLE];
  if (value === undefined || value === '') return null;
  const local = isAbsolute(value) && !/[\r\n\0]/.test(value);
  if (!local && ![HTTPS, SCP, SSH].some(form => form.test(value))) fail('E_CONFIG', `${VARIABLE} is not a repository's address: the framework sets it, from the repositories: of the organization's file`);
  return value;
}
function soulOf(env) {
  if (!env.OATS_SOUL) fail('E_OATS_SOUL_MISSING', 'OATS_SOUL is not set; oats.okf commands run only under the OATS kernel');
  const { meta } = parseFrontmatter(`---\n${fs.readFileSync(join(env.OATS_SOUL, 'soul.yaml'), 'utf8')}\n---\n`);
  if (typeof meta?.name !== 'string' || !SUBJECT_REF.test(`${KIND}/${meta.name}`)) fail('E_CONFIG', 'the soul has no name that a subject can have (lowercase letters, digits, ".", "_" and "-")');
  return { name: meta.name, description: typeof meta.description === 'string' ? meta.description : '' };
}
/** The declaration of a soul without okf.json: the subject of its own name. */
export const organizationDeclaration = (env = process.env) => ({ version: 2, subjects: [`${KIND}/${soulOf(env).name}`], owns: [], reads: [] });

/** The bindings of a soul in an organization, as validateBindings answers a document's; null without the variable. */
export function organizationBindings(env = process.env) {
  const repository = soulRepository(env);
  if (!repository) return null;
  if (!env.OATS_TEAM_SCOPE || !isAbsolute(env.OATS_TEAM_SCOPE)) fail('E_CONFIG', 'OATS_TEAM_SCOPE is not set; oats.okf commands run only under the OATS kernel');
  const stateDir = join(env.OATS_TEAM_SCOPE, '.oats-okf', hash({ repository }).slice(0, 16));
  const github = GITHUB.exec(repository)?.[1] ?? null;
  const base = { id: ALIAS, kind: 'git', repository, root: 'knowledge', acceptedBranch: defaultBranch(repository, stateDir), pr: github ? { repository: github } : null, start: soulOf(env) };
  return { file: VARIABLE, version: 1, stateDir, bases: { [identifier(ALIAS)]: base } };
}
const firstLine = said => said.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 2).join(' ');
/** The repository cannot be read now: a start goes on, and says so (`unread`). */
const unread = message => { throw Object.assign(new Error(message), { code: 'E_BASE_UNAVAILABLE', unread: true }); };
/** The repository's default branch, asked once on this computer. */
function defaultBranch(repository, stateDir) {
  const file = join(stateDir, 'branch.json');
  if (fs.existsSync(file)) { const known = readJSON(file); if (known?.repository === repository && typeof known.branch === 'string') return known.branch; }
  let said;
  try { said = exec('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'protocol.ext.allow=never', 'ls-remote', '--symref', '--', repository, 'HEAD'], { env: { ...gitEnv(), GIT_TERMINAL_PROMPT: '0' }, timeout: 20000 }); }
  catch (e) { unread(`the soul's repository could not be read: ${firstLine(redactUrls(e.message))}`); }
  const branch = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(said)?.[1];
  if (!branch) unread("the soul's repository has no default branch yet: push its first commit");
  fs.mkdirSync(stateDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(join(dirname(stateDir), '.gitignore'), '*\n'); // the organization's directory may be a repository itself
  save(file, { version: 1, repository, branch });
  return branch;
}

const text = lines => `${lines.join('\n')}\n`;
const quoted = value => `"${value.replace(/["\\]/g, "'").replace(/\s+/g, ' ').trim()}"`;
/** The files of a base in which nothing is recorded yet. */
const emptyBase = id => ({
  'okf-base.json': `${JSON.stringify({ version: 1, id, nodes: Object.fromEntries(RESERVED_NODES.map(n => [n, { path: n, owner: SENTINEL }])) }, null, 2)}\n`,
  'index.md': text(['# Knowledge', '', 'What this organization\'s agents have learned, and a person has accepted.', '', '* [claims](claims/index.md) - What was learned.', '* [verdicts](verdicts/index.md) - What was proposed and not accepted.']),
  'log.md': '# Log\n',
  'claims/index.md': text(['# claims', '', "Each subject's generated index lists the claims about it."]),
  ...Object.fromEntries(RESERVED_NODES.map(n => [`${n}/log.md`, `# ${n} log\n`])),
});
const IDENTITY = { GIT_AUTHOR_NAME: 'oats.okf', GIT_AUTHOR_EMAIL: 'oats.okf@localhost', GIT_AUTHOR_DATE: '2000-01-01T00:00:00Z', GIT_COMMITTER_NAME: 'oats.okf', GIT_COMMITTER_EMAIL: 'oats.okf@localhost', GIT_COMMITTER_DATE: '2000-01-01T00:00:00Z' };

/** `commit` of the repository at `repo` with the organization's base and this soul's subject in it: itself when both
 *  are there, or when the folder holds something else (the reader then says what). The same answer for the same
 *  commit and soul; kept under refs/okf/start, which nothing pushes. `again` works it out anew. */
export function startCommit(repo, commit, base, { again = false } = {}) {
  const git = (args, opts = {}) => exec('git', ['--no-replace-objects', '-c', 'core.hooksPath=/dev/null', '-c', 'protocol.ext.allow=never', '-C', repo, ...args], { ...opts, env: { ...gitEnv(), ...opts.env } });
  const optional = args => { try { return git(args); } catch { return null; } };
  const ref = `${KIND}/${base.start.name}`, kept = `refs/okf/start/${commit}/${base.start.name}`;
  const known = again ? null : optional(['rev-parse', '--verify', '--quiet', `${kept}^{commit}`]);
  if (known) return known;
  const entries = git(['ls-tree', '-r', '-z', commit, '--', `${base.root}/`], { trim: false }).split('\0').filter(Boolean).map(line => {
    const tab = line.indexOf('\t'), [mode, type, oid] = line.slice(0, tab).split(' ');
    return { path: line.slice(tab + 1 + base.root.length + 1), mode, type, oid };
  });
  const paths = new Set(entries.map(e => e.path));
  if (paths.has(subjectFile(ref)) || (entries.length && !paths.has('okf-base.json')) || entries.some(e => e.type !== 'blob' || !e.mode.startsWith('100'))) return commit;
  if (entries.length && !layoutOf(git(['cat-file', 'blob', entries.find(e => e.path === 'okf-base.json').oid]))) return commit;
  const scratch = fs.mkdtempSync(join(fs.realpathSync(tmpdir()), 'okf-start-'));
  try {
    const root = join(scratch, 'base'), env = { GIT_INDEX_FILE: join(scratch, 'index') }, written = [];
    const write = (path, body) => { const file = join(root, ...path.split('/')); fs.mkdirSync(dirname(file), { recursive: true }); fs.writeFileSync(file, body); };
    fs.mkdirSync(root);
    for (const e of entries) if (e.path.endsWith('.md') || e.path === 'okf-base.json') write(e.path, git(['cat-file', 'blob', e.oid], { trim: false }));
    const added = { ...(entries.length ? {} : emptyBase(base.id)),
      [subjectFile(ref)]: text(['---', `type: ${KINDS[KIND]}`, `title: ${quoted(base.start.name)}`, `description: ${quoted(base.start.description || `What the agents of the soul ${base.start.name} have learned.`)}`, 'status: active', '---', '', `# ${base.start.name}`]) };
    for (const [path, body] of Object.entries(added)) { write(path, body); written.push(path); }
    if (!bridged(root)) return commit;
    const concepts = readConcepts(root), generated = generate(concepts, fs.readFileSync(join(root, 'index.md'), 'utf8'));
    for (const { path, status } of staleViews(root, concepts)) if (status !== 'orphan') { write(path, generated.get(path)); written.push(path); }
    git(['read-tree', commit], { env });
    const rows = [...new Set(written)].map(path => `100644 ${git(['hash-object', '-w', '--no-filters', '--', join(root, ...path.split('/'))])}\t${base.root}/${path}`);
    git(['update-index', '-z', '--index-info'], { env, input: `${rows.join('\0')}\0` });
    const start = git(['commit-tree', git(['write-tree'], { env }), '-p', commit, '-m', `Knowledge starts for ${base.start.name}`], { env: IDENTITY });
    git(['update-ref', kept, start]);
    return start;
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

/** What a start says when an organization's agent can read its knowledge and not propose any. Reading needs only Git. */
export function spawnWarnings(bindings) {
  const base = Object.values(bindings.bases).find(b => b.start);
  if (!base) return [];
  if (!base.pr) return ["this soul's repository is not on GitHub, so its agents read knowledge there and cannot propose any"];
  try { exec('gh', ['auth', 'token', '--hostname', 'github.com'], { timeout: 10000 }); return []; }
  catch (e) { return [/ENOENT/.test(e.message) ? "agents read knowledge, and cannot propose what they learn: GitHub's command gh is not installed (https://cli.github.com)" : 'agents read knowledge, and cannot propose what they learn: sign in to GitHub once with gh auth login']; }
}
