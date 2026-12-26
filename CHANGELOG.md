# Changelog

## Unreleased

Requires OATS >=0.69.2, unchanged. **What a deployment must change:** nothing.
Without `OATS_SOUL_REPOSITORY`, or with a `bindings-file`, every answer is what
it was.

### Added

- **Knowledge in an organization, with nothing to set.** Where the framework
  names a soul's repository in `OATS_SOUL_REPOSITORY`, and there is no
  `bindings-file`, the soul's knowledge is the folder `knowledge` on that
  repository's default branch, in the subject layout. A soul without an
  `okf.json` has the subject `workstream/<soul name>`. The base and the
  subject read as empty until the soul's first proposal adds them. See
  [In an organization: nothing to set](README.md#in-an-organization-nothing-to-set).
- The manifest declares `requiresRepository: true`: an organization leaves this
  capability out, with a warning, for a soul that has no repository.

## 6.3.0 — 2026-11-20

Requires OATS >=0.69.2, unchanged. Lighter knowledge proposals (oats-project/oats-okf#164, decided by both
sides on cut list r1). `oats okf propose` refuses only what protects against
real harm: secrets and personal data leaving the host, a base that would be
invalid, forged provenance, file safety, the soul's consent, credentials and
one-attempt publication. What the knowledge maintainer judges at review
anyway becomes a warning, which the maintainer resolves before merging.
**What a deployment must change:** nothing. A knowledge maintainer now
resolves every `## Check warnings` row before it merges a proposal. **Every old invocation still
works, with the same result:** `--plan --slug`, a filled `proposal.md`,
`--check`, then `--apply --slug --digest`.

### Changed

- **Mechanical refusals are warnings.** Each moved rule answers one `W_*`
  string in `warnings[]` of the `--check` and `--apply` answers, naming the
  rule it replaces (`W_SCOPE [was E_OWNER]: …`), and one row of a new
  `## Check warnings` section in the PR body, after the proposer's text and
  before the verdict candidates (left out when empty; `E_NOTE`,
  `W_ID_MISSING` and `W_ATTRIBUTION` are never in it). A warning is exit 0.
  The codes no longer raised in these cases:
  - `E_OWNER` at `--check` → `W_SCOPE`: a version-1 path in a node the soul
    does not own (cut-list item 1). `E_OWNER` at `--plan` (okf.json and the
    base disagree) is unchanged.
  - `E_SCOPE` → `W_SCOPE`: a version-1 path outside the owned nodes, the
    base root `log.md` included (item 1); a version-2 change to `verdicts/`,
    `subjects/workstream/`, an existing system or project subject, a
    reserved name under `subjects/`, a delete, a supersession no claim of
    the proposal makes, the root `index.md` by hand, or an old-node file
    (item 2). Still `E_SCOPE`: `okf-base.json` (item 3); a non-Markdown file
    (version 1 anywhere, version 2 under `claims/` or `subjects/`), a
    hidden, executable, symlinked or out-of-root path (item 4); a generated
    index that is not the regenerator's output.
  - `E_SUBJECT` → `W_SUBJECT`: a version-1 claim no subject's
    `legacy-nodes` absorbs, or a non-list `about:`, left as written (item 6).
  - `E_VALIDATION` → `W_SUBJECT`: the validator's `about:` errors on the
    proposal's own added or changed files (item 6). → `W_LINT`: every
    `--strict` warning: a broken link, a link missing `.md`, an unreachable
    concept, a missing title or description, a list where a title or
    description belongs (item 7), on plain bases too. Validator errors still
    refuse `E_VALIDATION` (item 5).
  - `E_VERDICT` → `W_VERDICT`: a claim carrying a rejected id without
    `reconsiders:` (item 8); it is still listed in the PR body's verdict
    candidates. `oats okf verdicts --check` still refuses `E_VERDICT`.
  - `E_PROPOSAL_FORMAT` → `W_PROPOSAL`: `proposal.md` missing or left as the
    skeleton, without a title, with a missing, empty or repeated `## What`,
    `## Why` or `## Evidence`, or a title over 200 characters (cut) (item 9);
    an unrecognized or unsafe backing-note reference, dropped from the
    evidence and never in the provenance block, and more than 100 notes,
    the first 100 kept (item 11). Still `E_PROPOSAL_FORMAT`: a provenance
    fence in `proposal.md` (item 10), an unreadable, symlinked or non-UTF-8
    `proposal.md`, notes over 16 MiB, `plan.json` and the clone checks.
  Items 15–18 (the content screen, the opt-out and home integrity,
  credentials, one attempt per proposal) are unchanged.
- **The PR text is built from the claims** when `proposal.md` is missing or
  the skeleton: the title is the first changed concept's `title` (by path,
  with ` (and N more)`, cut to 200; `knowledge proposal` when none has one),
  and `## What` has one `- <path>: <title> — <description>` line per added
  or changed concept. Without a title, only the title is built and the
  proposer's sections are kept; a missing What gets the built list. The
  commit subject and the digest use the resulting claim line; the digest
  (version 2, unchanged) still binds the proposal bytes and the generated
  body. The rows, the built title and the What list show a control,
  line-separator or bidirectional character as a `\uXXXX` escape.
- **`--slug` is optional** (item 13). `--plan` without it makes
  `p-<HHMMSS UTC>-<4 hex>`; `--check` and `--apply` without it use the one
  proposal directory that has no `publish/` (`E_USAGE` when there is none,
  or more than one, naming their slugs). A given `--slug` behaves exactly as
  before.
- **`--digest` is optional** (item 14, Pepe's side's version). `--check`
  records the digest it printed in `checked.json` in the proposal directory
  (atomic, mode 0600, never read through a symlink). A bare `--apply` with no
  record runs the check, prints it, records it and stops; with a record
  matching the freshly computed digest it publishes; with a stale one it
  refuses `E_DIGEST` ("run --check again and read its diff, then --apply")
  and leaves the record as it is. `checked.json` records
  that a check printed this digest; it is not authentication against other
  processes of the same user, any more than the digest is. `--apply
  --digest` behaves exactly as before; a malformed `--digest` is `E_USAGE`.
- **Additive JSON:** `--plan` answers `slug`; `--apply` answers
  `published` (`false` for a bare `--apply` that only checked, `true` for a
  publication); `warnings[]` carries the `W_*` rows. Every other field is
  unchanged. The provenance block (v3) is unchanged, and so is the
  maintenance parser.
- **Skills:** `okf-propose` teaches plan, write, `--apply`, read the diff,
  `--apply`, with the slug and `proposal.md` optional and "when in doubt,
  propose: the maintainer judges"; it lists the `W_*` codes. `okf-authoring`
  (both copies) makes the index and log entries, the links and the title and
  description good practice the maintainer completes, and drops the
  per-concept `Evidence:` line (item 12); `knowledge-theory` (both copies)
  and `okf-instance-knowledge` follow. The oats.okf inject says the new flow,
  with no `--digest`. `knowledge-review` (item 20, with Juan's side's
  conditions) resolves every `## Check warnings` row before merging (fixed,
  moved, or accepted with a reason, recorded in the verdict's
  `"warnings": [{"row", "resolution", "reason"}]` and its prose), never
  merges a proposal's file under `verdicts/` or a `subjects/workstream/`
  change without a person's cited acceptance, needs a stated reason for a
  delete or a supersession, and defaults to amend+merge for tolerated
  items.

## 6.2.0 — 2026-11-16

Requires OATS >=0.69.2, unchanged. Knowledge writes from a container: an
optional, host-only setting `github-token-file` gives every remote `git` and
`gh` call of oats.okf the token in that file, and no other login (#149). New
`oats okf setup --check --soul <soul>` says whether a deployment is
provisioned for knowledge and names each fix (#150). With the setting, a
publication refuses `E_HOST_CREDENTIAL` while the host can answer GitHub in
the token's place (a netrc entry, an `http.extraHeader` or a rewrite of
`https://github.com/` URLs). **What a deployment must change:** nothing.
Without `github-token-file`, everything behaves as in 6.1.0. **Not yet proven
in a live run:** a proposal opened through `github-token-file` on a real
private repository; GitHub refusing the write-role-only credential a direct
push and a merge under the example ruleset; and what GitHub reports for such
a token, which `setup --check` reads (the entries below).

### Added

- **With `github-token-file`, a publication refuses when the host can answer
  GitHub in the token's place** (follow-up to oats-project/oats-okf#149,
  asked by the deployment side's review of #153 and #155). The publish
  check judged the file's token, but Git's push could still be answered by
  a netrc entry for github.com, an authorization header or a rewrite of
  `https://github.com/` URLs on the host; until now only `setup --check`
  reported them. Now `propose --apply` (before anything is pushed and before
  the proposal is marked as attempted; the same `--apply` works once the
  host is fixed), `oats okf migrate --deliver` to a Git base (before it
  fetches, records a push intent or pushes) and every publishing command of
  the maintainer's helper run with `--token-file` look at the host first and refuse with the new
  `E_HOST_CREDENTIAL`, naming each kind found (never a value) and the whole
  fix. The package also resets `http.extraHeader` for its own Git calls in
  this mode, unscoped and for `https://github.com/`: a host header no longer
  travels with them (this drops any other header a host set that way too),
  and a header scoped more narrowly is what the refusal catches. Not
  refused: reads (a consult fetch).
  **Without `github-token-file`, nothing changes.**
  - **Still not proven in a live run** (as for #149 and #150 below): a
    proposal opened through `github-token-file` on a real private
    repository; GitHub refusing the write-role-only credential a direct
    push and a merge under the example ruleset; and what GitHub reports for
    such a token (role, permissions, protection, label write), which
    `setup --check` reads. This change's tests use the real `git` for the
    host scan and for the header reset against a local server, and a fake
    `gh`.

- **A checked bring-up path for a deployment's knowledge store**
  (oats-project/oats-okf#150). Nothing said what a deployment must provision
  for knowledge to work, and nothing checked it. New: `oats okf setup --check
  --soul <soul> [--json]`, read-only towards GitHub and unattended: it checks
  the settings, the bindings and the state directory, `git` and `gh`, that
  each base is reachable and valid, that the soul's declaration resolves, and
  per Git base the credential (that it can publish, by the one check
  `propose --apply` runs before its push; its identity's role), the accepted
  branch's protection and the `okf-proposal` label. Every problem names its
  whole fix; exit 1 when anything is missing. With `github-token-file` set,
  an identity with the maintain or admin role and a protection that does not
  read `enforced` are problems, and so is anything on the host that answers
  GitHub before the token does (a netrc entry for github.com, an
  authorization header or a rewrite of `https://github.com/` URLs in the
  system or user Git configuration, included files followed, a
  conditional include's file read as if its condition held; named by kind, never by
  value). Without
  the setting the first two are warnings, with one more that says what a
  shared login means, so no existing deployment starts failing. A credential
  GitHub states no role for (a GitHub App installation token) is a warning
  in both modes. The README's new "Bringing up a deployment's knowledge
  store" lists what to provision, in order, and who does it where;
  `examples/knowledge-store/` has the accepted branch's ruleset.
  - **Not proven in a live run.** No rehearsal against GitHub was made, and
    no test claims these: (1) a proposal opened through `github-token-file`
    on a real private repository; (2) GitHub refusing a write-role-only
    credential a direct push to the accepted branch and a merge, under the
    example ruleset (which has not been applied to a real repository); (3)
    what GitHub reports for such a token (its role, its permissions, the
    branch's protection), which this check reads, and whether a token with
    contents and pull-requests write may write the label every proposal
    creates or updates. The tests replace what
    GitHub answers: they prove the table of findings and fixes.

- **A proposer credential separate from the maintainer's**
  (oats-project/oats-okf#149). In a container every agent reads every
  credential, and knowledge writes used whatever `git` and `gh` found, which
  could be the maintainer's own login. New host-only setting
  `github-token-file` (`settings.oats.okf` in `oats-local.yaml` only; the
  manifest declares it `hostOnly`, and a value from a soul, a workspace or a
  spawn flag refuses with `E_CONFIG`, naming the layer and the move): the
  absolute path of a file holding one GitHub token. When set, every remote
  `git` call and every `gh` call of the package is given that token
  (credential helpers cleared, `gh`'s login and inherited token variables
  not consulted, the host's askpass switched off, SSH, `git://` and plain
  HTTP refused), read at each use;
  every Git base must be bound by its `https://github.com/` URL; a missing,
  unreadable, empty or malformed file, or another locator, refuses with the
  new `E_CREDENTIAL`, naming the whole fix. `propose --apply`'s check before
  the push judges that file's token, on both of its routes, and its
  `E_GH_UNAVAILABLE` fixes then name the token and its identity
  (`result.credential` `file`). The publication helper takes the same file
  as `--token-file`, on `preflight` too. The README's new "The proposer
  credential" states what the package guarantees inside one trust group and
  what a deployment provisions on GitHub for a real gate. **Not set, nothing
  changes:** the user's own `git` and `gh` login, as before.
  - **A stated limit:** the package does not isolate Git from the host's own
    configuration. A netrc entry for github.com, an authorization header
    (`http.extraHeader`) or a URL rewrite (`insteadOf`, `pushInsteadOf`) in
    the system or user Git configuration answers before the package's
    credential helper is asked. A deployment that sets `github-token-file`
    keeps none of them for github.com in the agents' container.
  - **Not proven in a live run.** No rehearsal against GitHub was made for
    this change, and no test claims these: (1) a proposal opened through
    `github-token-file` on a real private repository (the token carrying the
    clone, the push and the pull request); (2) GitHub refusing that
    write-role-only credential a direct push to the accepted branch and a
    merge, under the documented ruleset; (3) what GitHub reports for such a
    token (its role, its permissions, the branch's protection), which the
    bring-up check reads. The tests prove what the package hands `git` (the
    real `git credential fill`) and `gh` (a fake), and nothing about
    GitHub's answers.

### Changed

- **A repository GitHub does not show an installation reads as a refusal,
  with the fix that names access** (follow-up to #157). In the publish
  check's installation route, a 404 for the push advertisement was "could
  not check", whose fix names the network. It is now
  `installation-cannot-push`: give the installation access to the
  repository.

## 6.1.0 — 2026-11-13

Requires OATS >=0.69.2, unchanged. A knowledge change names the agent that
proposed it, in Git trailers on its commit (#151). `oats okf propose --apply`
checks `gh` before it pushes anything, and refuses `E_GH_UNAVAILABLE` with
the fix when gh is absent, signed out or can't write (#148). A GitHub App
installation token is checked by asking GitHub for the repository's push
advertisement (#157). A publication that stops after its push says what it
published. The captured-binding variables are ignored, with one warning each
(awebai/oats-aweb#242). **What a deployment must change:** a host that
publishes knowledge needs `gh` installed and signed in, with write on the
knowledge repository. It already needed that to open the PR; now it is
checked first. A host that reaches github.com only through a proxy can't
check an installation token.

### Added

- **A knowledge change names the agent that proposed it**
  (oats-project/oats-okf#151). Every proposal commit had the same fixed
  author, the pull request was opened by the deployment's shared account, and
  after the squash merge the accepted history named neither the agent nor
  the pull request. Now the proposal's commit text ends in Git trailers:
  `Proposed-by: <instance> (soul <soul>)` always; `Proposer-identity:` when
  the home records a messaging identity (its address, else its alias);
  `Attributed-human:` when that identity is attributed to a human, read as
  OATS reads `attributedHuman` (by the messaging slot, mode `human` only, a
  one-line label; absent or malformed is absent and never refuses);
  `Published-by:` in the operator form. `--check` prints them and the digest
  covers them. A value the content screen refuses is left out with a
  `W_ATTRIBUTION` warning. The maintainer's merge writes them, and
  `Proposal: <PR URL>`, into the squash commit after `Reviewed OKF head:`.
  They are the proposer's own statement, not proof, and the README says so
  ("Who proposed a change"). The commit's author and committer, the `Source:`
  line and the version 3 provenance block are unchanged. Nothing a deployment
  must change: a 6.0.x maintainer merges such a proposal as before (without
  the trailers), and a proposal made by 6.0.x merges with `Proposal:` alone.

### Fixed

- **`oats okf propose --apply` pushed before its first `gh` call, so a host
  without `gh` half-published** (oats-project/oats-okf#148): a pushed branch
  with no PR, and a proposal that could not be applied again. Now `--apply`
  makes read-only `gh` calls per changed base (first `gh api --hostname
  github.com repos/<repo> --jq .permissions.push`) before it pushes anything and before it marks the
  proposal as attempted. New refusal `E_GH_UNAVAILABLE`, with `result.reason`
  `gh-absent`, `gh-failed` (not signed in, the repository is not visible, or
  GitHub does not state the credential's permission) or `no-write-permission`
  (GitHub says it may not push), and the fix in the
  message. Nothing is pushed and the proposal is unchanged: once the host is
  fixed, the same `--apply --digest` publishes. With several bases, every
  base is checked before the first push. The check is bounded: it cannot
  tell whether a narrowly scoped token may open a PR.
  **A GitHub App installation token has its own route in the same check.**
  For one, GitHub reports the repository's `permissions` all false, or
  leaves them out, whatever the installation was granted, so the answer
  above would refuse an installation that can push. When that answer is not
  `true`, the check asks GitHub whether the credential is an installation
  (`gh api installation/repositories`, which only an installation token may
  call); if it is, it asks GitHub the write question itself: with gh's token
  for github.com it requests the repository's push advertisement, the
  authenticated request every HTTPS push starts with and where GitHub
  authorizes it. Nothing is sent. Git takes no part, so nothing on the host
  (Git configuration, a URL rewrite, a netrc, an SSH key, another login)
  can answer for the installation: the token goes from gh to a child with
  an empty environment over a pipe, never as an argument. The advertisement
  passes. A 401 or 403 is `E_GH_UNAVAILABLE` with reason
  `installation-cannot-push`; a timeout, an unreachable github.com, a
  redirect, no token from gh or any other answer is
  `installation-check-failed`, never a pass. The request uses no proxy, so
  a host that reaches github.com only through one gets
  `installation-check-failed`. Every other credential is judged exactly as
  above. Every call of the check names github.com, so `GH_HOST` or a gh
  whose default host is another one cannot answer for a different
  credential. On both routes the check judges gh's credential, not the one
  Git uses for the base's remote. For an installation it proves contents
  write only: one without pull-requests and issues write passes and fails
  at the label or the PR, after the push. **Limit: the installation route has not yet
  been run against a real GitHub App installation.** It rests on reports of
  how GitHub answers one and on the push advertisement being where GitHub
  authorizes a push (run here with a user's login: 200 where it may push,
  403 where it may not, 401 without a credential).
- **A publication that stops after its push says what it published.** An
  `E_GH` or `E_PR_UNCERTAIN` after a confirmed push now carries `published:
  { branch, head }` (in `result.failed`, in `publish/<alias>-result.json` and
  in the helper's JSON), and the message names the branch, the command that
  shows whether a PR exists, the one that opens it from the retained PR body
  and the one that removes the branch. `E_PUSH_UNCERTAIN` names the `git
  ls-remote` that shows whether the branch exists. The commands' arguments
  are shell-quoted. The agent's rule is unchanged: report it, never retry,
  never clean up.
- A push that ran and whose readback could not be made (the remote became
  unreachable in between) answered a bare `E_GIT` that named no branch. It is
  now `E_PUSH_UNCERTAIN` with diagnostic phase `readback-failed`, and
  `close-unsafe`'s delete answers `E_DELETE_UNCERTAIN` the same way.
- `E_GH_UNAVAILABLE` is only ever the refusal before the attempt. If `gh`
  passes that check and then fails the helper's own check before its push,
  the proposal is already marked as attempted: that is `E_GH`, and its
  message says nothing was pushed for that base.
- A receipt that cannot be written after a PR is confirmed
  (`publish/<alias>-result.json`, `published.json`) no longer turns a
  successful publication into an error that names no PR: the PR is reported,
  with a `W_RECEIPT` warning.
- The publication helper (both copies) has a read-only `preflight --github
  OWNER/REPO` command, and its `create` makes the same check before its push.

### Removed

- **The optional captured-binding snapshot is removed** (awebai/oats-aweb#242).
  oats.okf no longer reads `OATS_BINDING_FILE`, the private ProviderBinding1
  snapshot a command could be given; no OATS kernel sets it. A deployment
  that sets it now gets the command run as without it, from the soul's
  `okf.json` and the bindings file, and one warning on stderr:
  `OATS_BINDING_FILE is ignored: captured bindings are not supported since
  oats.okf 6.1.0; readiness takes a workspace context (oats readiness)`.
  Captured `setup`, `init`, `migrate` and `unlock` no longer refuse
  (`E_MIGRATION`), and a defective snapshot no longer fails (`E_BINDING`).
  `OATS_SOURCE_RECEIPT_FILE` and `OATS_INVOCATION_CONTEXT_FILE`, which
  answered `E_REMOVED` since 5.0, are ignored the same way, with the same
  warning naming them. The warning names the variable, never its value; a
  hook also carries it in its answer's `warning`. To silence it, unset the
  variable.
- `binding.check` no longer checks a ProviderBinding1 passed as its settings:
  it answers `needs-configuration` with `captured bindings are not supported
  since oats.okf 6.1.0; readiness takes a workspace context (oats
  readiness)`. That reason replaces two in `binding.reasons` (now 23): `OKF
  binding missing or invalid: …` and the payloadVersion 1 `E_REMOVED`
  sentence. The kernel passes only the capability's settings, so `oats
  readiness` answers as before.

## 6.0.3 — 2026-11-12

Requires OATS >=0.69.2, unchanged. A lock a recreated container left can be
released by hand with `oats okf unlock … --host-gone HOST` (#142, #143); a
concept merged without its id under an old node no longer refuses every
proposal, and the subject verbs warn `W_BASE_INVALID` on a base that fails
validation (#140, #144). Nothing a deployment must change.

### Fixed

- **A lock left by a recreated container could not be released**
  (oats-project/oats-okf#142). A lock records its owner's hostname, and a
  recreated container has a new one: `oats okf unlock` refused every lock
  whose owner was another host (`explicit matching local lock token
  required`), and a taker's refusal only said to inspect `owner.json`. New:
  `oats okf unlock --lock PATH --token TOKEN --host-gone HOST` releases a
  lock owned by another host when `HOST` equals the `host` in its
  `owner.json`, the operator's statement that the host is gone for good; the
  owner's process, which belongs to that host, is not probed. Nothing
  releases such a lock automatically or by age. A taker's `E_LOCKED` and the
  plain `unlock`'s now name the owner's process and host and the full
  command. `--host-gone` is refused for a lock this host owns (the process
  check applies) and for a host other than the owner's. A lock with no
  readable `owner.json` is refused with `E_LOCKED` and its fix instead of a
  raw read error, a path that is not a lock directory with `E_USAGE`, and a
  missing one with `E_NOT_FOUND`. A consult read whose host cache lock is
  held by another host still serves the last fetched commit, and its `STALE`
  reason now carries that refusal and command. The error code, the lock's format and the `{unlocked}`
  result are unchanged.
- **An old-node concept merged without its id refused every proposal on the
  base** (oats-project/oats-okf#140). 6.0.2 let `propose --check` report an
  accepted `claims/` concept without `id` as `W_ID_MISSING`; a concept under
  an old node merged the same way (a version-1 soul's proposal merged without
  the maintainer's amend-and-merge) still refused with `E_VALIDATION` for
  every proposer. `propose --check` and `--apply` now count it in the same
  `W_ID_MISSING` warning when the proposal leaves it untouched.
  `okf-validate.mjs --strict` still reports it, and the readers' count is
  unchanged (`claims/` only).
- **The subject verbs said nothing on a base that fails validation**
  (oats-project/oats-okf#140). When a base has a finding no reader
  tolerates, the spawn refuses and `oats okf bases` reads `INVALID`, but
  `subjects`, `subject`, `claims`, `index` of a subject and
  `verdicts --check` in a running home answered from the committed indexes
  with no warning. They still answer, as `cat`, `ls` and `search` do, and now
  warn on stderr and in `warnings` in `--json`: ``W_BASE_INVALID:
  <alias@commit> fails validation: <first finding> (and N more); answers come
  from the committed indexes as they are; the maintainer repairs the base
  (`oats okf bases`)``. The spawn, every writer and `bases` are unchanged;
  `bases --json` carries the same `validated.error` as before.
- **Skills:** okf-consultation says what `W_BASE_INVALID` means for a
  reader; knowledge-review names it and the old-node case.

## 6.0.2 — 2026-11-11

Requires OATS >=0.69.2, unchanged. A claim merged without the maintainer's
id stamp no longer takes version-2 spawns down (oats-project/oats-okf#138,
#139): readers warn `W_ID_MISSING`; writers and strict checks still refuse.
Nothing a deployment must change.

### Fixed

- **A claim merged without the maintainer's id stamp took every version-2
  soul off the air** (oats-project/oats-okf#138). On an unprotected accepted
  branch a proposal can be merged directly, leaving a `claims/` concept
  without `id`: every spawn on the base refused `E_VALIDATION`, `oats okf
  bases` said `INVALID`, and running homes read on with no warning. Readers
  now tolerate it as they tolerate a stale generated index: the spawn (brief
  line and hook warning) and the subject verbs (`subjects`, `subject`,
  `claims`, `index` for a version-2 soul, `verdicts --check`; stderr and
  `warnings` in `--json`) read the base and warn `W_ID_MISSING: N claims lack
  an id at <alias@commit>; the maintainer stamps them (knowledge-review)`.
  `propose --check` reports such an accepted claim in its `warnings` instead
  of refusing the proposal. Every other finding still refuses the spawn
  (the subject verbs stay best-effort, as before);
  `okf-validate.mjs --strict`, `okf-reindex.mjs --check`, migration and
  publication are unchanged. Cached validations move to version 4 (they
  carry the count), so a 6.0.0/6.0.1 verdict that cached such a commit as
  invalid is judged again once.
- **`oats okf bases` agrees with the readers.** A base whose only findings
  are the kinds readers tolerate reads `valid`, with the readers' warning
  lines (`W_INDEX_STALE`, `W_ID_MISSING`) under it and in `warnings` (on the
  row and the answer) in `--json`; before, `W_ID_MISSING`'s case read
  `INVALID` and `W_INDEX_STALE` was not shown.
- **The knowledge-review skill** says how the maintainer stamps a claim
  merged without its id (a reviewed PR adding `id:` computed as at
  acceptance, regenerated and merged through the gate), and that readers
  warn `W_ID_MISSING` meanwhile.
- **README: `protection` on a private plan.** On a private repository whose
  GitHub plan refuses the rulesets read (403 "Upgrade to GitHub Pro or make
  this repository public"), the field reads `unknown`, not `none`.

## 6.0.1 — 2026-11-11

Requires OATS >=0.69.2, unchanged. Fixes the four follow-ups from the release
lane's sign-off on #132 (oats-project/oats-okf#136), the 6.0.0 known limit among
them. Nothing a deployment must change.

### Fixed (6.0 follow-ups from the release lane's sign-off on #132)

- **`W_INDEX_STALE` on a moved commit** (6.0.0's known limit). The subject
  verbs (`subjects`, `subject`, `claims`, `index` for a version-2 soul,
  `verdicts --check`) warned only from the validation a spawn or `bases` had cached for the
  commit they read, so after `--fresh`, or a fetch that moved the accepted
  branch, a stale base read silently until the next spawn or `bases`. A
  verb that finds no cached validation for its commit now validates it and
  caches it, as spawn does, and the first read of the new commit warns. The
  spawn brief still never fetches for it; a validation that cannot run
  (the base unavailable) warns nothing and is tried again on the next read.
- **The version-2 write surface under `subjects/`.** `propose --check`
  accepted any added file under `subjects/system/**` and
  `subjects/project/**`. It now refuses, with `E_SCOPE` as `claims/` does, a
  non-Markdown file and a reserved name (`index.md`, `log.md`, at any depth;
  the generated subject views are still checked against the regenerator).
- **`migrate --cutover` for a version-2 soul** answered `E_OWNER` ("existing
  soul declaration owner differs"). It now refuses `E_MIGRATION`, naming the
  version (a version-2 `okf.json` has no owner, owns or reads to add the
  node to) and the fix, and changes nothing. A version-1 owner mismatch is
  still `E_OWNER`.
- **A plain base's `okf-base.json` above 16 MiB** is served as 5.8 served it.
  The 16 MiB metadata bound applies only to metadata that declares the
  subject layout: every reader (validator, regenerator, `propose`, the
  subject verbs) reads `okf-base.json` whole and classifies it by content, so
  no reader sees a layout another does not; such a plain base validates,
  spawns and answers the subject verbs `E_USAGE` (no subject layout).

## 6.0.0 — 2026-11-11

Requires OATS >=0.69.2, unchanged. A major release in two parts, below: the
knowledge harvester is removed (oats-project/oats-okf#131), and a bridged base is
read by subject (oats-project/oats-okf#132). A deployment changes nothing for
the subject layout until its base is bridged; the harvester's removal is
what the first part's upgrade steps cover. Existing homes keep their composed
version until they are respawned or upgraded.

### 6.0: no harvesters — the instance proposes its knowledge by PR, the maintainer gates

Requires OATS >=0.69.2, unchanged. A major release: it removes the knowledge
harvester (`oats.okf-harvest` and `oats.okf/knowledge-harvester` stay as a
refusing stub until 7.0). The
build record is `docs/design/2026-11-10-no-harvesters-propose-by-pr.md`; the
rationale is the knowledge-base-by-subject design's §5. The version number is
the release lane's.

#### Added

- **`oats okf propose`** (`--plan | --check | --apply --slug <slug>
  [--digest <digest>]`, from the instance home). `--plan` clones every owned
  Git base at its accepted branch into `proposals/<date>-<slug>/work/<alias>`,
  writes the `proposal.md` skeleton and prints the write surface (the owned
  nodes and the base root `index.md`) and the open `okf-proposal`/
  `okf-harvest` PRs. `--check` validates the proposed tree
  (`okf-validate --strict`, on the tree's stored bytes, never a filtered
  checkout), checks every changed path against the surface
  (`E_SCOPE`, `E_OWNER`), reads `proposal.md` (`E_PROPOSAL_FORMAT`, the 5.8
  note-locator rules), hashes the named notes (a missing one is dropped with
  an `E_NOTE` warning), runs the content screen over the full outgoing
  content and prints the complete outgoing diff (raw text: `--text
  --no-textconv`), the commit text, the PR body and a digest that binds the
  tree, `proposal.md`, the note hashes and the generated commit text and PR
  body (payload version 2). `--apply` refuses `E_DIGEST` if anything changed, commits,
  pushes create-only to `okf-proposal/<UTC date>-<uuid>` through the
  publication helper's `create` (which recovers a pre-push base move, #130,
  unless the base's `okf-base.json` changed: `--guard-file`, below),
  labels `okf-proposal` and opens one PR per changed base with a version 3
  provenance block (`tasks.refs` always `[]`). One attempt per proposal: a
  second `--apply` refuses `E_PROPOSAL_EXISTS`; a publication error retains
  the clone and artefacts and is never retried. Refusals: `E_USAGE`
  (including "nothing to propose"), `E_CONFIG`, `E_SOURCE`, `E_OPTED_OUT`,
  `E_PROPOSAL_EXISTS`, `E_SCOPE`, `E_OWNER` (also a path inside another
  soul's node), `E_VALIDATION`, `E_DIGEST`, `E_GIT` (a Git command on the
  clone failed; its output withheld), `E_CONTENT_REFUSED`/`E_CONTENT_INPUT`,
  `E_PROPOSAL_FORMAT`, `E_UNSUPPORTED` (directory bases), and the helper's
  `E_BASE_MOVED`, `E_PUSH_UNCERTAIN`, `E_GH`, `E_PR_UNCERTAIN` unchanged.
- **The operator form:** `oats okf propose --home <instance home | retirement
  recovery directory> --soul <soul> ...` from the deployment, for a source
  that retired without proposing. The proposal directory is made in the
  recovery's copied home; the provenance names the form, and
  `proposer.instance` is the caller's instance or `null` from the deployment.
- **Provenance version 3** (fence `okf-proposal`): the source's incarnation
  and the proposer (`live` or `recovery`), no harvester. The maintainer's
  parser reads it beside versions 1 and 2 (fence `okf-harvest`), strictly;
  the fence must match the version. `review-context` lists the evidence notes
  and the proposer. Evidence note paths follow 5.8's note rules in the
  proposer and the parser alike (any filename under `notes/` ending `.md`, a
  space or parentheses included; no empty, `.`, `..` or hidden segment, no
  backslash or control character); the parser previously refused a space.
  Node references (`<base>/<node>`) and, in version 3, base aliases follow the
  bindings' identifier grammar (letters of either case, digits, `.`, `_`, `-`;
  up to 96 characters); the parser previously refused uppercase.
- **The publication helper** accepts an `okf-proposal/` branch with a v3 body
  under the `okf-proposal` label beside `okf-harvest/` with v2 (both through
  6.x); `rewrite`, `merge` and `close` accept a v3 PR. `create` takes an
  optional `--guard-file <repository path>`: its base-move recovery refuses
  `E_BASE_MOVED` (reason `guarded-file-changed`) instead of replaying the
  delta when that file differs on the moved accepted tip.
- **Setting `screen-terms-file`** (optional host setting): one term per line;
  the content screen refuses any outgoing content containing a term,
  case-insensitively, as rule `host-term`, location only. It only adds
  refusals.
- **`oats okf bases` reports `protection: enforced | none | unknown`** per
  Git base, answering "can anyone but a reviewer land a change on the
  accepted branch?" (printed with it, `protectionMeaning` in `--json`), from the rulesets read (`gh api
  repos/<owner>/<repo>/rules/branches/<branch>`) and the classic read (`gh api
  repos/<owner>/<repo>/branches/<branch>/protection`): `enforced` when a
  readable ruleset or classic protection requires a pull request or restricts
  pushers; `none` only when both reads succeed and neither does
  (status-check-only classic protection included); `unknown` when neither
  shows such a rule and either cannot be read (a caller without admin read
  gets 404 `Not Found` or 403). It does not check approval counts, bypass
  lists or the maintainer's identity. Read-only, best-effort, bounded by
  `git-timeout`, never a refusal.
- **Trigger template `proposal-review`** (id `okf-proposal-review`, label
  `okf-proposal`). `harvest-review` (id `okf-harvest-review`) stays through
  6.x for 5.x `okf-harvest` PRs only: the kernel ANDs a trigger's labels, so
  one template cannot watch both.
- The soul opt-out gains the spelling `knowledge: { publish: off }`;
  `oats okf status` adds `publish` with the same value as `harvest`.

#### Changed

- `okf-propose`, the inject and `okf-instance-knowledge` teach the three
  steps; the instance judges by `knowledge-theory`, reads its outgoing diff
  once as a reviewer would, records the PR and goes back to work.
  `okf-authoring` moves into `oats.okf` as the proposer's copy (byte-identical
  to the maintainer's).
- `knowledge-review`, the maintainer inject and soul: the maintainer's main
  job is knowledge theory (verify each claim against its cited source, judge
  whether it is worth keeping long term); it is also the second reader for
  personal or private data; it gates every merge and never parks.
- `okf-trigger-setup` gains "Protect the accepted branch": every Git base's
  accepted branch takes changes by PR only, merged by the knowledge
  maintainer's account (a branch ruleset, or the classic equivalent).
- A soul `knowledge.propose` key refuses at spawn: `E_CONFIG:
  knowledge.propose is not a setting; instances propose directly in oats.okf
  6; use harvest: off to opt out`. A host or spawn `publish`, or a soul
  `publish` other than `off`, refuses `E_CONFIG`.

#### Removed

- The knowledge harvester: `oats.okf-harvest` loses its skills, scripts,
  inject and source capture, and with `oats.okf/knowledge-harvester` becomes
  a stub until 7.0 whose required spawn hook always refuses, before any home
  is kept, with the `E_REMOVED` text below. `oats okf harvest`,
  `oats okf-harvest complete|harvest-status` and
  `oats okf-maintenance notify-harvester` answer `E_REMOVED` ("there is no
  harvester; the proposer reads the PR" for the last).
  A stub command answers only where it is composed: a home that does not
  compose `oats.okf-harvest` (every working home) gets the kernel's own
  `E_UNKNOWN_COMMAND` for `oats okf-harvest …`; the stub soul's spawn refusal
  and `oats okf harvest` are what reach every caller.

#### Upgrading to 6.0

- New spawns get `oats okf propose`; harvester spawns stop.
- Harvesters already running keep their 5.x modules and finish, or a person
  retires them; a retained one is retired and its claims re-proposed by the
  source with `oats okf propose`, or by the operator form on its retirement
  recovery.
- A recovery copy without the 5.2 spawn policy (a retired 4.x or 5.0/5.1
  seat) is decided in the operator form as 5.8's harvest spawn hook decided
  it: the #125 admission below survives the harvester's removal. A live home
  without the policy stays `E_SOURCE` (respawn it).
- Add `proposal-review`; keep `harvest-review` beside it only while 5.x
  `okf-harvest` PRs may still open (step 4 below).
- Protect every Git base's accepted branch; give proposing hosts
  branch-create access on the knowledge repository (same-repository branches
  only: a fork PR is refused by the maintainer's helper); optionally set
  `screen-terms-file`.
- No change to bindings, `okf.json`, `okf-base.json` or any handled error
  code. Open `okf-harvest` PRs stay reviewable.

#### What to delete, and what replaces the harvest

A spawn of `oats.okf/knowledge-harvester` is refused by the stub soul's
required spawn hook, before any home is kept:

```text
oats-okf-harvest E_REMOVED: oats.okf 6.0 removed the knowledge harvester. The instance proposes its knowledge itself: run `oats okf propose --plan` from its home (or `oats okf propose --home <retirement recovery> --soul <soul>` from the deployment for a retired source). Delete any souls.launch key for oats.okf/knowledge-harvester and any --provider oats.okf harvest=... spawn flag; add the trigger template oats.okf:proposal-review beside oats.okf:harvest-review, and remove the old one once no 5.x harvester can open an okf-harvest PR. See the 6.0 release note.
```

The hand steps, from the deployment directory:

1. **What replaces the harvest:** at a checkpoint the instance runs, from its
   home, `oats okf propose --plan --slug <slug>`, writes the knowledge in the
   clone and fills `proposal.md`, then `oats okf propose --check --slug <slug>`
   and `oats okf propose --apply --slug <slug> --digest <digest>`. For a
   retired source, the operator runs
   `oats okf propose --home <retirement recovery directory> --soul <soul> --plan --slug <slug>`
   (then `--check` and `--apply` with the same `--home` and `--soul`).
2. **Delete the harvester's launch preference**, if any, with the kernel's
   own writer (it keeps every other entry and its comments):
   `oats soul launch remove oats.okf/knowledge-harvester --plan`, then
   without `--plan`. A key stored in another spelling is removed by its
   exact text (`grep -n "knowledge-harvester" oats-local.yaml` shows it):
   `oats soul launch remove '<exact key>'`. No such entry answers
   `E_LAUNCH_PREFERENCE_UNKNOWN`: nothing to delete.
3. **Delete every `--provider oats.okf harvest=…` spawn flag** from the
   scripts and briefs that spawn instances:
   `grep -rn -- "--provider oats.okf harvest" <your scripts>`. A leftover host
   `harvest` key is removed with
   `oats okf setup --remove-legacy-settings --soul <soul>` (`--plan` first).
4. **Add the `proposal-review` trigger beside `harvest-review`, then
   retire the old one.** The kernel requires *every* label of a trigger
   (`on.labels` is AND), so each template watches one label:
   `proposal-review` the 6.0 `okf-proposal` PRs, `harvest-review` the 5.x
   `okf-harvest` PRs only (as in 5.8). Without `proposal-review` no new
   proposal is reviewed automatically. Keep `harvest-review` while a 5.x
   harvester may still open an `okf-harvest` PR, then remove it (the removal
   error says the same).
   - **A workspace automation file** (in a member repository) is
     re-instantiated from the package template at the pinned commit, so the
     old file keeps working for `okf-harvest` PRs. Copy it under the new
     template and a new id (`oats trigger add --workspace` writes an explicit
     `id:` line; two files with one id are `E_AUTOMATION_DUPLICATE`), keeping
     its `set:`, `runsOn` and `owner`:
     `sed -e 's/oats.okf:harvest-review/oats.okf:proposal-review/' -e 's/^id: okf-harvest-review$/id: okf-proposal-review/' oats-triggers/okf-harvest-review.yaml > oats-triggers/okf-proposal-review.yaml`,
     then commit and merge it. On the review host, if `oats-local.yaml` lists
     named `automations: trust:` entries (not `"*"`), add the new one beside
     the old: `- <member>/okf-proposal-review`. A new id is untrusted until
     then and never runs. Run `oats automations refresh` and check that
     `oats trigger show <member>/okf-proposal-review --json` answers
     `result.trigger.runsHere: true` (not `reason: "untrusted"`). Later, `git rm oats-triggers/okf-harvest-review.yaml`
     and drop its trust line.
   - **A local trigger** (`oats trigger add`) stores the definition it was
     given and is never re-instantiated: read its values first,
     `oats trigger show okf-harvest-review --json` (`result.trigger.on.repo`,
     `on.base`, `spawn.harness`, `spawn.model`), then add the new one with
     the same values,
     `oats trigger add --from oats.okf:proposal-review --set repo=<on.repo> --set base=<on.base> --set harness=<spawn.harness> --set model=<spawn.model>`
     (the template's defaults, `main`, `claude` and `opus`, would replace
     yours); later `oats trigger remove okf-harvest-review`.
5. **Retire harvesters still listed** once they have handed over:
   `oats status`, then `oats retire <harvester instance>`; re-propose a
   retained one's claims by step 1 (the source, or the operator form on the
   harvester's source's recovery).

### 6.0: the subject layout (spec `docs/design/2026-11-10-subject-layer-in-oats-okf.md`)

Nothing a deployment must change for the layout: a base is read by subject
only once it is bridged, and a soul moves to `okf.json` version 2 when its
base is.

- **Bridged bases.** A version-1 `okf-base.json` that lists the reserved
  nodes `claims`, `subjects` and `verdicts` (each at its own path, owner the
  sentinel `00000000-0000-0000-0000-000000000000`) is read as the subject
  layout: subject files `subjects/<kind>/<slug>.md`, `about:` on every claim,
  stable `id`s, the verdict record under `verdicts/`, and generated indexes.
  Any other base is a plain version-1 base, served as before. The unchanged
  5.8.0 validator accepts a bridged base (the suite proves it on its
  fixture).
- **Validator v2** (`okf-validate.mjs`, every shipped copy identical): flow
  lists, and on a bridged base the `about`, subject, verdict and `id` checks
  and, with `--strict`, generated-index freshness. A plain base gets exactly
  5.8's findings. Readers (spawn, `bases`, the subject verbs) tolerate a stale
  generated index and an old-node claim without `id` on a bridged base;
  spawn and the subject verbs warn `W_INDEX_STALE`, and `bases` reports the
  layout without that warning; `propose --check` and the maintainer's `--strict`
  gate still refuse them. The 6.0 view format is final.
- **The regenerator** `okf-reindex.mjs` (new, no dependencies, shipped beside
  the validator; refuses a base holding a symlink, a non-regular or a
  multiply-linked file, and writes through temporary files renamed in place): writes each subject's index, `subjects/index.md`,
  `verdicts/index.md` and the root index's `## Subjects` section
  deterministically, reading legacy types as claim types (Lesson,
  Conclusion, Limitation → Insight; Roadmap → Decision) without rewriting a
  file; `--check` exits 1 on a difference.
- **`okf.json` version 2**, `{"version":2,"subjects":[...]}`: reading
  defaults with no owner, owns or reads, resolved at spawn and readiness
  (`E_CONFIG: unresolved subject: <ref>`; `E_CONFIG: base <alias> has no
  subject layout; ...` on a plain base). Version 1 keeps working on a
  bridged base. The portable binding stays version 1 and refuses a subjects
  payload with `E_CONFIG` naming the limit.
- **The write surface in `oats okf propose --check`** on a bridged base: a
  version-1 soul's new claims get `about:` from `legacy-nodes`
  (`E_SUBJECT` when none names the node); the generated indexes are
  regenerated in the clone; a version-2 soul may write `claims/**`, new
  `subjects/system/**` and `subjects/project/**` files and `status:
  superseded` on a concept one of its claims supersedes (`E_SCOPE` otherwise, every path and rule named; advisory, the
  maintainer's review is the gate); a proposed claim may lack `id`; verdict
  lanes 1 and 2 (`E_VERDICT`, PR-body candidates). A version-2 soul proposes
  to the bound Git bases with the layout, its provenance carrying
  `source.subjects`.
- **The spawn brief** of a version-2 soul lists one line per subject (at
  most eight) with claim counts from its generated index.
- **Subject verbs**, each reading committed indexes with the usual receipt:
  `oats okf subjects [--kind K]`, `oats okf subject KIND/SLUG`,
  `oats okf claims --about KIND/SLUG [--type T] [--kind K]`,
  `oats okf index [KIND/SLUG]` (a version-2 soul's subjects with no argument),
  and `oats okf verdicts --check CLAIM-FILE` (identity: a rejected id without
  `reconsiders:` refuses `E_VERDICT` with the reason; exact title hash:
  candidates). On a plain base they answer `E_USAGE: base <alias> has no
  subject layout`. `bases` and `inspect` report the layout and subjects.
- **Skills**: `okf-propose` (proposing on a bridged base), `okf-consultation` (the version-2 walk: index of subjects →
  subject pages → claims → bodies), `okf-authoring` (writing on a bridged
  base, the regenerator) and `knowledge-review` (the write-surface checklist
  item, stamping ids, regenerating before merge, recording verdicts).
- This repository's soul keeps `okf.json` version 1 until the bridge PR on
  its base is accepted; `souls/oats-okf-expert/okf.json.v2` waits beside it.
- Verdict validation caches move to version 3 (they now carry the base's
  subjects and the stale count); a cached 5.x verdict is judged again once.
- **Known limit:** on a Git base, the subject verbs warn `W_INDEX_STALE` from
  the validation cached for the current commit. After `--fresh`, or a fetch
  that moves the commit, they read the committed views without that warning
  until a spawn or `oats okf bases` validates the new commit.

### Retired 4.x sources (unreleased on 5.x; superseded by 6.0's removal of the harvester)

Requires OATS >=0.69.2, unchanged. Toward awebai/oats-okf#125: a retired seat
spawned on oats.okf 4.x can be a 5.x proposal's source. Unit tests prove the
hook against a fixture of the 4.x record and the kernel's retirement event;
the issue is closed only after a rehearsal on a real retired 4.x seat in the
reporting deployment, on the released version. This is a minor release: the
harvester admits a source it refused before.

#### Changed

- **The harvester's spawn hook admits a retired 4.x source whose removed
  keys the deployment set.** On a source resolved through the retirement
  recovery named by the kernel's `retired` event, a `harvest`,
  `harvest-runtime` or `harvest-model` key whose recorded origin is any
  layer other than the soul (host, spawn, workspace) is ignored as a
  manifest default already was, and named in the snapshot's `source.json`
  as `legacyKeysIgnored`. The 4.x host switch declined 4.x's own machinery,
  which is gone; under 5.x the proposal and the harvester spawn are the
  deployment's consent, and only the soul's own `knowledge: { harvest: off }`
  opts out. That opt-out is unchanged and decided first, from the recorded
  soul snapshot's text, which no host setting masks. A soul-origin value
  other than `off`, and a key with no recorded origin, still refuse
  `E_SOURCE`. A **live** home spawned on 4.x still refuses, now with the
  remedy: retire the home, then propose from its retirement recovery.
- **A soul `harvest:` key with a value other than `off` refuses the source**
  (`E_SOURCE`), live or retired: 4.x read it as off and 5.x refuses such a
  soul at spawn; neither harvests it. Matched as a key (a line start or a
  flow-mapping position), so a capability id such as `oats.okf-harvest:` or
  the word in prose is not one; a stray `harvest:` key fails closed, as the
  existing `harvest: off` text match does.
- **`--preview` is documented as not running the source check.** The kernel
  runs no spawn hook in a preview, so `oats spawn --preview` shows the
  harvester's composition only; the source is checked at apply, where a
  refusal rolls the spawn back and may leave the chosen name occupied as a
  messaging alias. Said in the README, `okf-propose` and
  `knowledge-harvest`. A spawn-preview hook phase is asked of the kernel in
  oats-project/oats#1756; nothing here depends on it.
- README, "Upgrading to 5.0": what a retired 4.x seat's notes need
  (proposal with the recovery copy's `createdAt` as incarnation, recovery
  at `phase: complete` kept until capture, the soul snapshot present, a
  single retired incarnation), and that a 4.x host `harvest: off` is not an
  opt-out. Covers awebai/oats-okf#99's retired seats and the homes
  awebai/oats-okf#100 retires with `oats retire --force`; 4.x live-home
  machinery stays removed.
- **A pre-push `E_BASE_MOVED` in `create` is recovered by replaying the
  proposal onto the new accepted tip, up to three times; the result reports
  `base` and `recovered`.** (awebai/oats-okf#129.) The recovery fetches the
  accepted branch, requires a fast-forward, replays the delta with the same
  three-way reconcile `rewrite` uses, re-screens the new range and pushes
  create-only as before. Exhausted retries, a conflict, a rewritten accepted
  branch, nothing left to publish or a failed fetch still refuse
  `E_BASE_MOVED`, now with a fixed `diagnostic`
  (`{ phase: 'recover', attempts, reason }`). A move after the push keeps
  `E_PR_UNCERTAIN`. The harvest skill reports `base` as the accepted commit
  the PR is parented on. No flag, setting or error code changes; deployments
  need no action. A harvester retained on 5.8.0 keeps its modules: retire it
  and relaunch its proposal on the new version.

#### Diagnostics

- Add a bounded `diagnostic` field to `E_PUSH_UNCERTAIN` and
  `E_DELETE_UNCERTAIN`: fixed publication/readback phase, child exit status,
  allowlisted signal, timeout and elapsed milliseconds. An optional cause is
  one fixed class from Git client-side error phrases; remote-origin lines and
  stdout never supply it. Push children use `LC_ALL=C`. No raw tool output,
  URLs, paths, identities, configuration or credentials are reported. Exit 2,
  artifact retention, content gates and the ban on automatic retries are
  unchanged. The field is identical in harvest and maintenance helpers.

## 5.8.0 — 2026-11-03

Requires OATS >=0.69.2, unchanged. awebai/oats-okf#121: a content-safety gate on every harvest publication, and behind harvest PRs rewritten onto the accepted tip for a fresh exact-head verdict, never merged on an approximate squash. Merges to a knowledge base stay serialized through one maintainer. Existing service homes keep their composed version until they are respawned or upgraded.

### Security

- Add a separate, bounded content screen and exact-byte publication gate shared
  by harvest and maintenance. Structural OKF validation is unchanged. The gate
  checks outgoing commit history (including intermediate/deleted content), paths,
  blobs and outward text before push/comment/merge, sends checked text on stdin,
  and reports only location/line/rule. No flag/environment bypass exists. Native
  credentials and contextual privacy judgment remain outside this bounded check.
- Screen behind PRs from their unique fork with the pinned current accepted
  tip, but refuse direct merge with `E_REWRITE_REQUIRED`: a local approximation
  cannot certify hosted squash bytes. Reconcile v2 sanitized deltas with that
  tip's tree (three-way text merge; conflicts refuse) instead of reparenting a
  stale whole checkout and reverting intervening work. Publish the exact
  screened replacement for a fresh verdict; behind legacy v1 PRs close for
  re-proposal without changing delivered ancestry.
  The replacement is a single commit from the accepted tip, with an exact
  old-head lease and a fresh verdict bound to the returned head.
  Legacy v1 removals close/delete the branch rather than invalidate completion
  ancestry. Retained pull refs, caches and clones require private incident
  handling; cleanup is not retroactive erasure.
- Keep failure reports free of matched values and arbitrary Git/gh stderr.
  A posted verdict or queued merge is not a settled PR. Uncertain writes retain
  the home and require inspection, never automatic retry.

### Release gates and upgrade

- Measure rule hits read-only on the affected accepted bases before tagging;
  fix false positives in rules or permitted code-only placeholder exclusions.
  Do not allow real prohibited content as a false-positive exception.
- The release owner moves pins/mirrors and composes new service homes (or uses
  the authorized stopped-home upgrade). Existing homes retain old code and
  recipes. KB CI may repeat the screen but cannot prevent first-push exposure.
  Local Git tests prove branch semantics; hosted acceptance is a separate live
  post-release harvest, not a claim from fake-gh tests.

## 5.7.0 — 2026-10-29

Requires OATS >=0.69.2, unchanged. awebai/oats-okf#118.

### Upgrade

- **Re-review each parked PR.** A harvest PR an older maintainer labelled
  `okf-needs-human` stays parked until the `harvest-review` trigger sees a new
  event for it; the label left in place is inert, and its old `needs-human`
  verdict does not count as a review. The trigger polls: a close it never saw
  is no reopen. On the trigger's review host, once its lock has 5.7.0:
  1. Retire the knowledge-maintainer instances left from older reviews,
     running or stopped (`oats retire <instance>`). A retained home holds a
     concurrency slot (`max` 2, `perKey` 1), and a home composed from an older
     package keeps the old behaviour.
  2. Remove the label from each parked PR, then close it
     (`gh pr edit <number> --repo <repo> --remove-label okf-needs-human`,
     `gh pr close <number> --repo <repo>`).
  3. Wait until `oats trigger status <id> --json` shows a `lastPoll` after the
     closes with `ok: true` and `prs` under 100 (the template polls every 2m).
     Only such a poll records a close: a failed poll records none (keep
     waiting), and one that fetched 100 open PRs may be truncated (stop and
     report the poll cap; do not reopen). `oats trigger test` does not count:
     it records nothing.
  4. Reopen each PR (`gh pr reopen <number> --repo <repo>`), and check that
     `oats trigger status <id> --json` lists a `pending` or `fired` entry with
     `event: "reopened"` for each PR's number. At most two reviews run at
     once; the rest wait as `held` until a maintainer retires.

  Never clear the trigger's dedup state.

### Changed

- **The knowledge maintainer never parks a harvest PR.** A PR that would
  supersede, contradict or rewrite a human-accepted decision is settled at
  review:
  - it cites no acceptance (who accepted the change, when and where):
    closed. An agent alone does not overturn a human's decision.
  - the cited record is on GitHub (an issue or PR comment, or a commit): the
    maintainer confirms that it exists at the cited link, under the account
    the citation names, and says the cited thing. Confirmed, it merges (or
    amends and merges) as an explicit supersession and records the
    acceptance as **verified at <link>**. Verified proves the record, not
    that a human typed it: agents may post under their human's account. Not
    confirmed (missing, a different account, or it says something else), it
    closes the PR with the reason.
  - the cited record is a relay on GitHub (a record that presents itself as
    an agent reporting the human's words): it is the source's report, but the
    maintainer checks it as above. It must exist at the cited link and say
    that the relaying agent reported the human's acceptance of this change.
    Confirmed, it merges (or amends and merges) as an explicit supersession
    and records the acceptance as **source-reported (relay at <link>)**,
    never as verified; not confirmed or not openable, it closes the PR with
    the reason.
  - the cited record is somewhere the maintainer cannot read (mail, a
    session, a call): it is the source's report, trusted without a check.
    The maintainer merges (or amends and merges) as an explicit supersession
    and records the acceptance as **source-reported** (who, when, where),
    never as verified.

  An explicit supersession names the old concept in the new one, marks the
  old one superseded with a link to the new, and names it in the node log;
  the maintainer adds what is missing. knowledge-theory (all three copies),
  knowledge-review, the maintainer inject and soul, okf-trigger-setup and the
  README say the same. `checks.supersession` in the verdict reports
  `verified`, `source-reported`, `fail` (closed for it) or, when no
  human-accepted concept is touched, `pass` (or `amended`).

### Removed

- **`okf-needs-human` and the `needs-human` verdict.** The maintainer no
  longer adds the label or messages a human, and okf-trigger-setup no longer
  pre-creates it. `review-context` drops its `blocked` field and its
  `BLOCKED:` text line; `settled` now means only that the PR is not open.

## 5.6.0 — 2026-10-28

### Upgrade

- **Requires OATS >=0.69.2** (was >=0.49.0). The `knowledge-harvester` and
  `knowledge-maintainer` souls now say `background: true`, and a kernel
  before 0.69.2 refuses that key. On such a kernel `oats sync` still locks
  this release but reports the key as a problem, and both souls are dropped:
  spawning a harvester or maintainer refuses with `E_SOUL_UNKNOWN`. The floor
  makes new spawns of every soul composing oats.okf (normally every working
  soul), deployment-level `oats okf … --soul` commands and `oats instance
  upgrade` refuse too, with `E_CAPABILITY_INCOMPATIBLE` naming the re-pin, so
  an early lock fails at the next such spawn. Homes that already exist keep
  running.
  Upgrade OATS to 0.69.2 first, then this package. CI now qualifies it on the
  released OATS 0.69.2 (the `real-kernel-0692` and `kernel-upgrade-0692` jobs,
  formerly on 0.49.0 and 0.68.1).

### Changed

- **Knowledge harvesters and maintainers are background instances**
  (awebai/oats#1579). New instances of both souls are listed under the
  Desktop's and the TUI's Background section, out of the main list; one that
  waits on you still lights that section's heading. No existing harvester or
  maintainer moves, running or stopped. Only presentation changes, not their
  harvest or review behavior. The `harvest-review` trigger template is
  unchanged: a trigger spawn takes the soul's default.

## 5.5.0 — 2026-10-27

Requires OATS >=0.49.0, unchanged.

**Upgrade:** a harvester on 5.4.0 or older refuses a `Source:` line with the
new `, incarnation` suffix. So move the lock to 5.5.0 (`oats sync`) before
instances on 5.5.0 write proposals: a harvester is spawned from the lock, and
the source's own modules write the line.

### Changed

- **A shorter always-loaded inject.** `injects/okf.md` is about 60% of its
  former size; the detail lives in the skills it names. It now loads
  `/okf-consultation` and `/okf-instance-knowledge` at task start **and after
  compaction**, and asks you to update STATE.md, log.md and notes/ before
  compaction and every task boundary. The compulsory okf-propose block, every
  checkpoint, the harvester naming and preview rule, the
  `E_INSTANCE_NAME_TAKEN` stop, the status and opt-out rules and the
  personal-data and names sentences are kept.
- **Run your final checkpoint before you report your work done**, and say so
  in the report ("done, harvested: <harvester>", "done, harvest pending:
  <proposal>" or "done, no harvest duty"), so whoever coordinates you knows
  whether a harvest still waits on you.

### Fixed

- **A live source with a reused name can harvest a current proposal** (#83).
  New proposals append `, incarnation <createdAt>` to their `Source:` line,
  copying the source's `instance.json` value verbatim. The harvester matches
  it against the live record and complete public event history; it never
  selects an incarnation or substitutes a replacement's notes. Legacy lines
  still work for unambiguous sources and refuse reused names, now with the
  remedy to re-propose with the current incarnation or from a fresh name.
  Mismatches, unknown/incomplete history and invalid live records still
  refuse without recovery fallback. Retired-source capture remains limited
  to a single known incarnation. No kernel field, version floor, settings,
  publication provenance format or lifecycle relation changes.

## 5.4.0 — 2026-10-27

### Added

- **`oats instance upgrade` can move a 5.x home** (#106). OATS 0.68 refuses
  to move a module that runs a spawn hook unless it declares an `upgrade`
  hook, and oats.okf declared none, so every home carrying it was refused.
  oats.okf now declares a non-required `upgrade` hook:
  - `plan` adopts a service home, a home with a valid spawn policy, and a
    5.0/5.1 home with none, which stays unknown (respawn it to set the
    policy).
  - It refuses an invalid policy, and any home spawned under 4.x, with the
    remedy `oats retire <instance>` (its own 4.x hooks take any final
    capture), then `oats spawn`. A 4.x home cannot become a 5.x home in
    place: only a spawn writes the policy, and 5.x never processes a 4.x
    source.
  - `apply` checks the home again and returns the recorded meta (`{}`).
  - Neither phase writes or calls the kernel or the host. The hook answers
    before the legacy-settings check, so a 4.x home gets its remedy, not
    `E_REMOVED`.

  The vendored `schemas/capability-manifest.schema.json` gains the
  `hooks.upgrade` property from OATS v0.68.1, byte for byte. CI's
  `kernel-upgrade-0681` job runs the real `oats instance upgrade` on released
  OATS 0.68.1: a v5.2.1 home cannot move to the hook-less v5.3.0, a v5.3.0
  home is adopted by this release with its state byte-identical, and a v4.2.2 home is refused with
  the respawn remedy.

## 5.3.0 — 2026-10-23

### Changed

- **Harvest checkpoints are named, and none waits for a task to close.**
  The inject's IMPORTANT block, `okf-propose` and `okf-instance-knowledge`
  list them: a PR handed over for review; a finished task; and, in a
  long-lived role such as a maintainer's, a feature ready (its last PR
  merged or approved), a release or deploy shipped, and a direction
  decision taken with the human. After 5.2.0, harvest PRs nearly stopped:
  the only checkpoints were "a finished task or PR hand-over", the text
  also said "never … merely because a PR was opened" and "most checkpoints
  propose nothing", and long-lived maintainers and experts deferred to a
  task close that never came.
- **One proposal per checkpoint, carrying only what no earlier proposal
  carried.** A PR hand-over and the close of the same task are two
  checkpoints; the second proposes what was learned since the first. This
  replaces "at most one proposal per completed unit of work".
- **Every checkpoint gets a line in log.md**, with its proposal and
  harvester or `nothing to propose` and the reason. A checkpoint with no
  line is a harvest skipped, which makes skipped harvests visible.
- **A proposal held back by a still-listed harvester is launched at the
  next checkpoint**, with that checkpoint's claims added, instead of "at a
  later natural task boundary".

### Fixed

- **Instances name their harvesters explicitly.** The inject, `okf-propose`
  and README use `oats spawn … --name <harvester-name>` rather than the
  kernel-numbered default, which can reuse an alias still held by a retired
  harvester's messaging certificate. The skill's tested recipe uses up to
  21 source-instance characters, a fresh compact UUID, and `-harvester`
  (at most 64 characters). Record one name per proposal before preview;
  preview and apply use the same name. The kernel still checks deployment
  uniqueness; this is not an alias reservation. `E_INSTANCE_NAME_TAKEN`,
  uncertain spawns and identity-minting failures stop and report, without
  automatic rename/retry or certificate cleanup. No new CLI command or state
  registry; the removed `oats okf harvest` still refuses.

### Removed

- **The memory gate.** No instance checks host memory before spawning a
  harvester: the `free -g` / "8 GB available" / "memory pressure" rule is
  gone from `okf-propose` and the README. On 16 GB macOS hosts, which have
  no `free`, the rule deferred every harvest it reached. One harvester at a
  time per instance stays.

### Upgrade

- Existing homes keep their captured provider and instructions: respawn to
  get the new checkpoints and explicit naming procedure. No kernel, binding,
  settings, policy-file or harvester-hook change; the proposal format, source
  capture and review flow are unchanged from 5.2.1. Minor, not a patch: instances will harvest more
  often.

## 5.2.1 — 2026-10-15

### Fixed

- **Faster spawn checks (awebai/oats#1246, P1).** Prime only bases referenced
  by the soul's `owns` or `reads`. Check usable cached Git commits offline
  first; successful checks do not refresh the branch or renew fetch timestamps.
  A node/owner mismatch on a due cache gets one bounded normal resolution
  before refusing, so a newly accepted node or ownership move is not rejected
  solely because of an old cache. Cold caches retain bounded priming and
  unavailable-base warnings. Consultation
  still honors `consult-max-age`, `--fresh`, and failed-fetch stale receipts,
  including the first read after spawn; no background fetch is introduced.
- **Batch accepted-tree validation.** One `git cat-file --batch` replaces
  one process per blob. A private disk spool preserves byte framing and large
  objects without a whole-base output-buffer cap. All tree paths/modes are
  checked before materialization; validation, node ownership and confinement
  still fail closed. Cached spawn checks never lazy-fetch missing objects.
- The 5.2.0 harvest policy file, status answer, IMPORTANT inject and compulsory
  proposal skill are unchanged. No kernel or binding/settings change.

## 5.2.0 — 2026-10-14

### Changed

- **Harvest duty belongs to the capability (#86).** The oats.okf inject now
  carries an IMPORTANT block requiring current instance knowledge and a
  harvest at eligible checkpoints, with compulsory reading of `okf-propose`.
  That new skill owns the proposal format, promotion/duplicate checks,
  concurrency and memory gates, spawning and hand-back. Both old rules
  making proposals depend on the task briefing are removed. No harvest or
  proposal direction is written into the working instance's TASK.md.
- **Bound the duty.** At most one proposal per finished task or PR hand-over,
  not per commit, decision or review round; most checkpoints propose nothing.
  One harvester at a time per instance, and no spawn under memory pressure
  or with less than 8 GB available. Deferred claims are recorded and handed
  back, not retried by polling. These remain agent instructions, not a
  scheduler or a resource reservation.
- **One provider-owned answer for the opt-out.** Spawn records the effective
  duty in home; `oats okf status` exposes on/off without reading task text,
  the soul file or remote bases. Missing state answers unknown and permits
  no proposal. The shared inject and skill pointer always ship, with an
  explicit opt-out exception; no kernel composition mechanism is added.
  The harvester still refuses opted-out source material independently.

### Upgrade

- **Existing deployments start harvesting on their next spawn after adopting
  5.2.0**, even when their task briefings never mentioned harvests. Eligible
  claims can open knowledge PRs on their configured bases. Deployments not
  ready for that must use the soul opt-out `knowledge: { harvest: off }`.
  Consultation and working-memory upkeep remain. This behavior change makes
  the release minor, not a patch; OATS >=0.49.0 remains the kernel floor.
- Existing homes keep their captured provider and instructions. Restarting
  does not upgrade them; respawn to obtain the duty, skill and policy record.
  Do not hand-create or edit a missing policy. The 5.1.0 proposal, source
  capture and reviewed-knowledge flow are unchanged.

## 5.1.0 — 2026-10-14

### Fixed

- **A harvest survives its proposer's retirement (#81).** The required
  harvester spawn hook accepts a live source record or the completed
  recovery named by the kernel's retirement event, verifies Source against
  that record and the recorded soul's opt-out, then atomically captures the
  submitted proposal, source identity, soul declaration, bindings and only
  named notes in the harvester's own home. The model reads this snapshot,
  not the source again. Later recovery disposal cannot lose a capture.
  Missing or ambiguous provenance and unavailable sources still refuse;
  guessed copies and proposal-supplied destinations are never authority.
  Live sources receive the same historical-incarnation check, so an old
  proposal cannot capture a replacement instance at the same address.
  A mid-capture source change refuses rather than committing partial input.
  Unrelated harvesters and the no-wait rule stay: proposers need not stay alive.
- **Binding URL upgrade sequencing (#79).** Change a binding's `repository`
  to the plain URL only after every seat reading it has been re-spawned on
  oats.okf 5.0.4 or later. A session restart keeps its copied provider.

### Upgrade

- **Requires OATS >=0.49.0**, the first released kernel whose public
  `instance events --home` lookup works after a source home is removed.
  Upgrade the kernel before pinning this provider. This is a minor release
  because the supported kernel range narrows; no binding field, publication
  command, lineage relation or accepted-knowledge boundary changes.
- Re-spawn harvesters to obtain the new capture hook and instructions;
  existing homes keep their copied provider. The recommended backing-note
  form is a `## Backing notes` section, one `- notes/<path>.md` entry per note.
  Legacy explicit references in other heading levels, prose, inline code
  and Markdown links are preserved; unrecognized note locators refuse with
  `E_PROPOSAL_FORMAT` and a reformat remedy, rather than losing evidence. Source
  and recovery evidence must remain available until capture; do not dispose
  of recovery beforehand. Local input limits: 128 notes, 4 MiB per file,
  16 MiB total. Snapshot files are private evidence, not accepted knowledge.

## 5.0.5 — 2026-10-14

### Changed

- **One harvester at a time.** The proposal brief in a working instance's
  TASK.md (`PROPOSE`) said "One spawn per proposal". One checkpoint could
  then become several proposals and several harvesters, and a harvester
  drops a claim whose home is a node the source does not own. The brief now
  says:
  - one proposal per checkpoint, each concept a claim of its own in it,
    and claims only for the nodes the soul owns; a lesson for a node it
    only reads is named in one line in the instance's hand-back, for that
    node's owner;
  - one harvester at a time: the instance notes the harvester's instance
    name in log.md and spawns no other while `oats status` still lists
    it. A harvester retires once it has handed over, and what the instance
    learns meanwhile goes into its next proposal. An instance that hands
    back with the harvester still listed names it and the claims still
    waiting in its hand-back; it does not wait for it or spawn around it;
  - backing notes are kept until the proposal's harvester has retired.

  The README section "How knowledge is proposed" says the same. This is
  instruction text only: nothing enforces it in code, and the harvester's
  behaviour is unchanged. The new brief reaches instances spawned after
  this version is pinned.

No setting, binding field or hook output changes, apart from the text of
the spawn brief. Compatibility remains OATS >=0.29.0.

## 5.0.4 — 2026-10-14

### Fixed

- **A host's Git URL rewriting no longer breaks Git bases (#76).** The
  frozen-remote guard compared the clone's origin, as Git rewrote it, with
  the binding's `repository` as written. A host whose global or system Git
  config routes the repository through `url.<base>.insteadOf` or
  `pushInsteadOf` (a deploy key on an ssh alias, for example) therefore
  failed every okf call with `E_OWNER`, although nothing had changed. The
  guard now resolves the binding's `repository` with this host's global and
  system Git config only, in a throwaway repository, and compares that with
  the clone's effective fetch and push URLs. The binding stays as written:
  no host-specific URL is needed.

  The guard is not weakened. The clone's configured `remote.origin.url`
  must still equal `repository` exactly, `remote.origin.pushurl` must be
  unset, and a rewrite in the clone's own config redirects the clone away
  from the host's resolution: each is refused with `E_OWNER`. URLs are now
  compared byte for byte: Git's output was trimmed before, so a leading
  space, which turns a path into a relative repository inside the clone,
  went unnoticed. The message keeps its prefix and now names the side that
  differed (fetch or push) and both URLs, quoted, with credentials
  redacted.

No setting, binding field or hook output changes. Compatibility remains
OATS >=0.29.0.

## 5.0.3 — 2026-10-12

### Fixed

- **The host timer install in `okf-trigger-setup` is the operator's step
  (#73).** The agent checks with `oats schedule host status` and, if the
  timer is missing, hands the operator the install command to run in their
  own terminal, from the deployment directory and outside every instance
  home. Installation records the invoking shell's `PATH` and node, so the
  agent must not run it or offer `--print` from its own shell. It checks
  status again after the operator runs the command and reports what is
  waiting when no operator is present.

Compatibility remains OATS >=0.29.0. This changes setup guidance; the
regression test checks the shipped instructions, not whether a model follows
those instructions. No host timer is installed by the test.

## 5.0.2 — 2026-10-10

Instruction wording only: this narrows an agent's judgement and guarantees
nothing. No setting changes and nothing a harvest publishes changes; the one
program output that differs is the text of the spawn brief.

### Changed

- **Personal data is named in the exclusions (#64).** One sentence, the same
  at every place an agent is told what to leave out: the capture skill and
  the inject, the proposal brief, the harvester's edit check and diff check,
  the maintainer's review check, and the Exclusions of the doctrine skill.
  "Never include personal data about people outside the team (clients,
  correspondents, any other third party): a name, a contact detail, or
  anything else that identifies a person, including detail derived from
  correspondence. Keep the lesson and leave the person out. Naming the
  author of a published source you cite is fine." Until now the exclusions
  named secrets, credentials, private paths and verbatim third-party
  messages. A person's name, or a detail paraphrased from a message, was
  none of those.
- **Provenance names are covered.** Note file names, task refs and instance
  names are published as written. A working instance is told the sentence
  covers the names it chooses. The harvester drops the claims that rest on a
  note or task ref whose name carries such data, and publishes nothing when
  the source instance's name does. The reviewer checks the PR title, the
  body and the provenance names, and says in its verdict that a review comes
  after the push.
- **The README says what is enforced and what is an instruction.** The
  exclusions are instructions. The soul's opt-out is the one control
  enforced in code, with two limits: it is per soul, and it covers that
  soul's own proposals, not what its instances write to other seats.

Not in this release: any check before the push by anything other than the
harvester. A harvester without push access, with publication done by a
separate step after a human release, is recorded on #64 as a host and kernel
design question.

Compatibility remains OATS >=0.29.0. Tests pin the sentence at each place
and the README statements. They prove the text ships, not that a model
follows it.

## 5.0.1 — 2026-10-10

### Fixed

- **Harvest branch collisions and invalid refs (#62, #60).** A publication
  uses `okf-harvest/<UTC YYYYMMDD>-<fresh UUID>`, independent of source and
  harvester names, with a full Git ref check. An empty expected-old lease
  plus Git's porcelain new-ref confirmation prevents updating or adopting
  an existing harvest branch, including an identical up-to-date target.
  Source identity remains explicit in the commit and PR provenance.
- **No silent publication failure (#62).** A refused push or other
  publication error retains the live harvester home, clone, exact error and
  commit/PR text locations. It notifies the source through already-composed
  messaging when available; failed/unavailable notification cannot mask the
  original error or permit retirement. Existing attention may expose the
  blocked home where supported. No maintainer recipient, messaging preflight,
  new engine or automatic retries: maintainers exist only for labelled PRs.
- **Conditional handover guidance.** Harvester and maintainer instructions
  agree that only completed publication or nothing promotable permits the
  ordinary handover/retire path. Partial or uncertain publication stays live;
  maintainers continue reviewing their PRs without waiting for a harvester.

Compatibility remains OATS >=0.29.0. Real-Git tests execute the published
shell block with deterministic pre-existing refs, hostile names/paths and
publication/notification failures. GitHub and messaging use test adapters;
these tests do not prove live delivery, model adherence or attention.
The pre-5.0 source-record admission rules and #59 are unchanged.

## 5.0.0 — 2026-10-07

Knowledge is proposed at checkpoints and harvested by a directly spawned
harvester; the 4.x harvest machinery is removed. A breaking release: see
the README's "Upgrading to 5.0". The kernel floor is unchanged
(**OATS >=0.29.0**); CI runs the package on the released OATS 0.44.0.

### Changed

- **The proposal flow.** At an important checkpoint a working agent updates
  STATE.md, log.md and notes/, and when it learned something durable writes
  one short, self-contained proposal file in its home and runs
  `oats spawn oats.okf/knowledge-harvester --task-file <proposal> --relation unrelated`
  (never with `--relative-to`). The spawn brief teaches it, only to souls
  that have not opted out; the shared inject and skills carry no harvest
  direction. There is no CLI for it.
- **The harvester's spawn hook** (`oats.okf-harvest`, required) checks the
  proposal's `Source:` line against the deployment's record before the
  harvester exists, and refuses an opted-out, unrecorded, ambiguous or
  mismatched source, and a proposal with more than one `Source:` line. A recorded `harvest: off` opts out only when the
  record's oats.okf entry gives it a soul origin; a 4.x manifest default is
  ignored, and any other legacy key, or one with no recorded origin, fails
  closed.
- **The harvester** (`knowledge-harvest` skill, rewritten) reads the proposal
  as untrusted evidence, establishes the source from the deployment's own
  records (the instance record, the soul's `soul.yaml` and `okf.json`, the
  bindings file), reads only the notes the proposal names (recording their
  SHA-256), clones the accepted Git base, edits only owned nodes, validates
  with `okf-validate.mjs --strict`, opens one `okf-harvest`-labelled PR per
  base with `git` and `gh`, hands over and retires. Claims never enter a
  command line: the commit message and PR body are files written with the
  native file tool (`git commit -F`, `gh pr create --body-file`), the PR
  title is the fixed `OKF knowledge proposal`, and the commit carries a
  per-command Git identity. A valid instance and soul
  pair proves consistency, not authorship; when the source's authority cannot
  be established it stops and reports. Directory bases have no PR harvest:
  their claims are dropped and reported.
- **Provenance version 2.** The PR's `okf-harvest` block is
  `{version: 2, source: {soul, owner, instance, ownedNodes, readNodes, bases},
  evidence: [{note, sha256?}], tasks, harvester}`, with no run or input ids;
  `source.owner` is required and note paths are `notes/…/*.md` without `.` or
  `..`. The maintainer's parser still reads version 1, so 4.x PRs stay
  reviewable. `review-context` lists the v2 evidence; `notify-harvester` says
  sending is optional (the harvester has retired) and its merged text needs
  nothing back.
- **Binding payloadVersion 2.** ProviderBinding1's OKF payload carries
  `owner`, `stores`, `reads`, `owns` and `runtime`, without the 4.x
  `execution` (harvest runtime and model); the bind runtime model is
  `{stateDir, descriptorFile}`. A payloadVersion 1 binding is refused
  (`E_REMOVED`; readiness reason `binding:v1-removed`). The check phase has
  no harvest-runtime reasons, always runs the declared-node check, and
  reports its failure as `declaration:unresolved`. `binding.reasons` holds
  24 strings. The declaration contract stays `oats.okf.locations@1`.
- **The spawn hook** checks the soul's declared nodes, creates STATE.md,
  log.md and notes/, and answers a brief naming the proposal spawn command.
  It answers no `meta` at all, on success or failure (4.x answered
  `memory`, `harvest` and `checkpoint` meta): with no retire hook, a
  reported meta would make the kernel quarantine a rolled-back spawn's home
  as outstanding external state. It no longer registers a source and takes
  no `sourceReceipt` input.
- **`oats okf inspect`** reports the declaration, the bound bases and the
  home's working memory; there is no source, custody or harvest state.
- **`knowledge-theory`** now also ships in `oats.okf`, so working souls load
  the promotion doctrine their proposals are judged by. All three copies are
  identical.

### Added

- **Legacy-settings guard.** A forwarded `harvest`, `harvest-runtime` or
  `harvest-model` makes every `oats okf` command and hook refuse with
  `E_REMOVED` before any effect, in one sentence naming where it was set
  (from `OATS_SETTINGS_ORIGINS`: host, soul, spawn, another layer, or
  unknown) and the fix. The binding check answers the same sentence as a
  `needs-configuration` problem (`setting:removed` template). A key with
  origin `manifest-default` (the 4.x defaults `harvest: off` and
  `harvest-runtime: pi` that a 4.x home recorded) was nobody's decision and
  is ignored everywhere, as if absent; it is never an opt-out and never an
  effective 5.0 setting.
- **`oats okf setup --remove-legacy-settings [--plan] --soul <soul> --json`**,
  run from the deployment, the one command exempt from the guard. It deletes
  only `settings.oats.okf.harvest`, `harvest-runtime` and `harvest-model`
  lines from `<deployment>/oats-local.yaml` (the deployment from
  `OATS_WORKSPACE` or `OATS_TEAM_SCOPE`, else `E_DEPLOYMENT_SCOPE`), and only
  from the `oats.okf` map directly under `settings:`; a map left empty
  becomes `oats.okf: {}`, before any inline comment, and the edited text is
  read again before it is written; the file keeps its own permission bits
  (other atomic writes stay 0600). It refuses before writing
  (`E_UNSUPPORTED`) on a file that is not a single-link regular file owned by
  the user, tabs, multiple documents, flow or nested values, an `oats.okf`
  nested under another settings key, block scalars or duplicate keys, and
  when the kernel reports a host key the file does not hold plainly; a concurrent change is `E_CONFLICT`, an unconfirmed write
  `E_UNCERTAIN`. A soul or spawn key it cannot remove answers `E_REMOVED`
  after the host write, with the write's result. `--plan` writes nothing;
  a rerun is a no-op.

### Removed

- `oats okf harvest`, `run-source`, `complete`,
  `retry` and `harvest-status`; `setup --harvest`, `--enable`, `--disable`,
  `--install-host`, `--remove-schedules`; `migrate --source-home`; any
  `--source` flag; `OATS_SOURCE_RECEIPT_FILE` and
  `OATS_INVOCATION_CONTEXT_FILE` in the environment. Each answers `E_REMOVED`
  naming the proposal flow. The `harvest` operation stays declared in the
  manifest and refuses the same way.
- `oats okf-harvest complete` and `harvest-status`: `E_REMOVED`, so a 4.x
  harvester TASK in a 5.0 harvester never runs a completion.
- The settings `harvest`, `harvest-runtime` and `harvest-model` (oats.okf)
  and `harvester-max-age` (oats.okf-harvest, which now declares no
  settings). Allowed oats.okf settings: `bindings-file`, `state-dir`,
  `git-timeout`, `consult-max-age`.
- The retire hook.
- Source custody and everything built on it: source descriptors and markers,
  owner pins, capture of notes and session transcripts, durable inputs and
  runs, the worker, the delivery engine, drains, captured invocation contexts
  and source receipts. Modules removed: `lib/worker.mjs`,
  `delivery-worker.mjs`, `once.mjs`, `harvest-status.mjs`,
  `harvest-switch.mjs`, `captured-worker.mjs`, `invocation-context.mjs`,
  `invocation-shape.mjs`; `lib/sources.mjs` keeps only what consultation and
  the spawn hook need.
- The 4.x tests of that machinery (removed, not ported: the suite is a
  fresh 5.0 suite), its status documents (`CAPTURED-WORKER-STATUS.md`,
  `HELPER-INPUT-STATUS.md`, `INVOCATION-WIRE-STATUS.md`,
  `REAL-RETAINED-GATE.md`) and `scripts/real-retained-gate.mjs`.

### Upgrade notes

- 5.0 neither reads nor deletes 4.x state (`<stateDir>/sources/`,
  `owners.json`).
- A registered 4.2 home retired after the 5.0 pin gets
  `E_HARVEST_CONSENT_UNKNOWN` from its copied 4.2 retire hook and is kept;
  consult-only 4.2 homes retire normally. There is no compatibility shim.
- The soul opt-out (`knowledge: { harvest: off }`) stays: 5.0 removes the
  host harvest switch, not a soul author's safety opt-out (a public soul is
  reachable from outside; its notes must not be harvested). An opted-out
  soul consults and keeps instance knowledge but gets no proposal
  instruction, and the harvester's required spawn hook refuses it.
  `--remove-legacy-settings` never touches it.

## 4.2.0 — 2026-10-06

Checkpoint harvest (#49); the harvester retires after delivery (#47). #46 and
#48 are superseded. See the README's "Upgrading from 4.1". The external
`--repo` fix of #55 (the unreleased 4.1.2, PR #56) is in this release instead;
there is no 4.1.2.

### Fixed

- **External `--repo` sources run their `oats` calls in the deployment**
  (#55). Such a source keeps the repository as its context; the harvester
  spawn and its session start, the live consent read, every printed operator
  and completion command, and the harvester's `okf-harvest complete` now run
  in the deployment the kernel names (`OATS_WORKSPACE`, else
  `OATS_TEAM_SCOPE`), or a captured source's frozen execution binding.
  Neither named, or two different ones, is `E_DEPLOYMENT_SCOPE` before any
  effect; nothing searches for a deployment from the repository. Frozen
  descriptors are unchanged. The floor stays **OATS >=0.29.0**: CI's
  `external-repo-041` job runs a real external-`--repo` checkpoint to a real
  harvester spawn and retirement on released OATS 0.41.0, with the released
  v4.1.1 payload as a failing negative control. 4.1.2's scheduler scoping is
  not carried over: 4.2 manages no scheduler job.

### Changed

- **Harvest runs at checkpoints, not on schedules.** No registration, spawn,
  retire, checkpoint or recovery creates, verifies or changes a scheduler job.
  The working agent runs `oats okf harvest` from its home at a checkpoint
  (after opening or handing over a PR, or finishing a task); the inject, the
  `okf-instance-knowledge` skill and the harvest-on spawn brief say so, and a
  harvest-off brief says not to.
- **`oats okf harvest`** re-reads the switch and the soul opt-out
  (`E_HARVEST_OFF`), takes the source's worker lock (a live holder:
  `already-running`, with the run id or `preparing`; a dead one is
  reclaimed), reports an active run (`already-running`, `deferred`, or
  `needs-recovery` with exact commands) without settling history, so the
  run's completion never waits behind a GitHub call; with no run active it
  settles earlier delivered PRs through `complete`'s checks (`settled`:
  accepted, rejected once and never rejudged, open, or unsettled with its
  command), then captures and requests a finite drain (`started`, or
  `empty`). Only a busy capture lock is reported as another capture
  (`preparing`); a lock met inside the capture is an error.
- **The switch is the deployment's now, for the source's own soul.** A
  home's settings are its spawn's snapshot (the kernel dispatches its
  commands and hooks with them), and an operator command's are those of the
  soul it was dispatched as, so every switch read (checkpoint, retire,
  retry, drain continuation, run-source, from a home or not) asks the
  deployment through `oats okf harvest-status --soul <source soul> --json`
  run from the source's deployment, without the invoking process's
  identity or settings, within the invocation's budget, and its rows give
  the soul's opt-out as the deployment resolves the soul now. Unknown consent
  (a read that fails, times out or is malformed, or a switch reported
  `unknown`) is `E_HARVEST_CONSENT_UNKNOWN`, never off: nothing captured or
  started, a retirement refused with the home kept. The soul's opt-out stays
  absolute. An explicit spawn override for the source (origin `spawn`)
  stands in for the deployment's switch for its own first batch (a
  checkpoint, its retirement), after the same read, never over the soul's
  opt-out; a host value captured at spawn does not. An automatic
  continuation (a completion's successor, also from a detached delivery) is
  a new action: it reads the deployment's switch through that view at that
  moment, with or without a home, never the settings its command was
  dispatched with; the first batch's consent is not reused for it. Every
  printed operator or recovery command names the source's soul (`--soul`).
  Homes copied from earlier versions keep their copied modules: a pin does
  not retrofit them (see the cutover). Its answer replaces the
  run's status.
- **Review settlement is per destination.** A run already processed settles
  each destination on its own, through the same identity and ancestry
  checks: a closed PR is recorded once and never read again, and never holds
  back, or hides, another destination's merge, reviewed amended merge or
  failure. A settlement that fails part way (a receipt left `pr-unknown`)
  stays owed: every earlier run with a destination whose outcome is not
  recorded is settled at each checkpoint and listed by `harvest-status`
  until then. A newly recorded close still answers `E_PR`, now with every
  destination's receipt in `error.result`; a repeat answers the recorded
  outcomes.
- **One deadline** bounds a checkpoint and a retire hook (110 s): every
  `git`, `gh` and `oats` call gets at most what is left and none starts
  once it is spent, and every lock wait ends with it (`E_DEADLINE`); settlement takes at most 30 s and capture 85 s. A
  harvester is started only with its spawn's full 90 s timeout (and a
  second for the records before it) left: otherwise it is `deferred` before
  any effect, no run active, the drain kept, with `run-source --manual` to
  resume. A worker
  is never launched past it: with under 15 s left, or staging stopped by
  it, the confirmed worker stays (`deferred`, `phase: ready` or
  `scaffolded`, `launched: false`, `next: retry --source FILE --launch`),
  and repeats never launch or spawn it again. Operator commands keep each
  call's own timeout.
- **An explicitly requested rejudgment goes first** on every path that starts
  a run (checkpoint, drain continuation, retirement, `run-source --manual`),
  with its inputs, lineage, guards and `previous.json`; while a PR of an
  earlier attempt is open or merged again, nothing starts
  (`needs-recovery`, `phase: pending-rejudgment`).
- **Finite drain.** The captured input ids are persisted as the drain's
  boundary before any effect. A run takes at most 192 KB of them; when it
  becomes processed, its completion starts the next run from the boundary
  without capturing again, re-reading the switch (off pauses the drain).
  Automatic continuation needs the deployment's harvest switch on: a seat
  switched on only at spawn starts its first run, then pauses visibly with
  the deployment off; every promised handoff says so (`prerequisite`).
  `--no-launch` requests no drain, and its run's completion launches
  nothing, also over an earlier drain request: that drain is `held`. The
  hold is durable (written with the processed status, so a crash right
  after keeps it): later checkpoints and retirement add input to it but
  start nothing, until an operator's explicit `retry --source FILE --launch`
  (or `run-source --manual`) lifts it.
- **Retirement** takes the final capture and then the same drain within one
  110 s budget, reported in `meta.drain` apart from the certified capture:
  started, already-running (the active run's completion hands on the final
  tail, also after the source home is gone), empty, deferred and busy (the
  worker lock held with no run active: no handoff is promised; the exact
  `run-source --manual` resumes), not-launched (a source
  that never launched a model launches no harvester), or needs-recovery /
  deferred / failed with the exact resume command. Harvest off: no final
  capture and no drain, as before. A captured source's drain stays held.
- **The harvester retires once every destination is delivered** and hands
  over the run and PR URLs; `okf-harvest harvest-status` answers `retire`
  then, whatever the PR's state. A delivery in progress, failed or stopped
  keeps it. The maintainer's review never waits for it (`knowledge-review`,
  the maintainer inject and soul); `notify-harvester` is only for harvesters
  spawned by 4.1.
- **`harvest-status`** lists, per source, everything `outstanding` with its
  exact command: every delivered run awaiting review (a retired source's
  operator records the merge or close with `complete`), the active or stuck
  run, and an unfinished drain.
- **`retry --source FILE`** prepares again, in place, a confirmed worker whose
  preparation was interrupted (persisted stages kept, a partial one redone);
  nothing is spawned twice. **Retry re-reads consent**: while the deployment
  switch is off, or the soul opts out, it answers `harvest-off` to anything
  that would start new harvest work: a new run, `--launch`, `--rejudge`,
  `--run ID --rejudge`, and any combination with `--launch`; a new run
  re-reads consent under the worker lock, right before capture. It still
  delivers a persisted judgment (whose completion pauses the drain), prepares
  a confirmed worker without launching it, and adopts an already-created one.
  `harvest --once` keeps its own contract. `--launch` of a prepared worker
  clears its `--no-launch`.
- **An interrupted rebuild** of a retired worker's checkout (deadline or
  transport failure) is discarded and redone by the next settlement, never
  left blocking it.
- **Rollback boundary.** Retiring sources is not enough to re-pin 4.1: no
  source of any soul or state namespace may list any `outstanding` row, a
  review included. 4.1's `complete` hands no drain on, and it stops at a
  destination recorded closed, never reaching a later merge of the same run.
  See the README.
- Every CI job that runs `npm test` checks out full history: a test runs
  the released 4.1.1 code, and a test checks the workflow says so.

### Removed

- All scheduler-job management. No oats.okf code adds, enables, disables,
  removes, lists or installs a scheduler job, or calls `oats schedule` at all:
  the operator removes each job 4.1 created with the kernel's
  `oats schedule list`/`remove` (README "Upgrading from 4.1"). The
  `harvest-review` trigger and its skill stay.
- `cron`/`tz` in a live bindings document: `E_HARVEST_SCHEDULE_REMOVED`, in
  one sentence naming both fixes (remove cron/tz; remove each old job with
  `oats schedule remove`) and the README section. Descriptors frozen by
  earlier versions keep them as inert data. The bindings schema no longer
  lists them.
- `run-source` without `--manual` (a 4.1 job firing): `E_HARVEST_SCHEDULE_REMOVED`,
  nothing captured.
- `setup --source`, `--enable`, `--disable`, `--install-host` and the 4.2
  candidates' `--remove-schedules`: `E_REMOVED`, naming the same fix.
- `oats okf inspect`'s `scheduler` (health) field, and `harvest-status`'s
  `legacySchedule`: oats.okf no longer observes scheduler jobs.
- The spawn hook's `meta.schedule` (now `meta.checkpoint`), and the retire
  hook's `meta.schedule` (now `meta.drain`).

## 4.1.1 — 2026-10-01

### Fixed

- **`complete` on an amended PR that is still open** (#36). After the
  knowledge-maintainer pushed an amendment on top of the delivered commit,
  `oats okf complete --run <id>` failed with `E_PR: publication branch has
  unexpected commit; never force push`. Now:
  - The run is reported `delivered` when the known PR is open at the
    branch's tip and that tip descends from the delivered commit. Ancestry
    is checked by Git on the fetched branch, never from commit messages.
  - `receipt.pr` is the PR as observed, with its amended head; `receipt.commit`
    stays the delivered commit. The answer's `next` line names the amended
    head. Nothing is pushed, and rerunning `complete` changes nothing.
  - A tip that does not contain the delivered commit is still refused with
    `E_PR`. Nothing is ever force-pushed. A merged PR is settled as in 4.0.7.
  - Git history is read from the commit objects alone. A checkout's grafts
    (`info/grafts`) or commit-graph file can no longer change a commit's
    parents, so they cannot fake this ancestry, or the merge ancestry 4.0.7
    checks. Replace refs were already ignored.
- **`harvest --once`: one-shots of a seat no longer race** (#39). The
  overlap checks and the install run under one seat lock,
  `<stateDir>/once-<hash>.lock`. Of two one-shots with overlapping manifests
  started together, one installs and the other gets `E_ONCE_OVERLAP`. A
  lock left by a dead process is reclaimed.
- **`harvest --once`: a note edited between runs no longer strands a
  draining one-shot** (#40). A rerun with the same manifest continues from
  custody and no longer reads the listed notes, so edited bytes never enter
  the one-shot. Its receipt must record this manifest's hash. Another
  manifest listing a note a one-shot holds, at the sha256 its receipt
  records, is refused with `E_ONCE_OVERLAP` before any note is read. The
  message names that one-shot and says how to continue it; it is never a
  `sha256 mismatch`.

## 4.1.0 — 2026-10-01

### Added

- **`oats okf harvest --once`: a one-shot reviewed harvest of one seat from an
  explicit record set** (#37). For seats that moved (classic to v2) or were
  spawned with harvest off. The operator runs it from the deployment with
  `--home <seat> --records <manifest> --soul <its soul>`.
  - Inputs are only the manifest's notes, each sha256-verified against the
    bytes used, contained in the home or a listed root, with no symlinks,
    hardlinks, directories or globbing. A bad entry refuses everything before
    anything is stored.
  - The normal harvester judgment, PR and knowledge-maintainer review; the PR
    provenance records `once: {manifest, entries, override}`.
  - Nothing is registered: no home pointer, schedule or capture. Custody is a
    `once` source with a receipt (`once.json`). Reruns with the same manifest
    continue it run by run (each says how many inputs remain) or answer
    `already-delivered`. Another manifest repeating notes a one-shot of the
    seat holds (harvested or still draining) is refused (`E_ONCE_OVERLAP`).
  - The host switch does not apply; a soul's opt-out (or an unreadable one)
    is refused unless `--override-opt-out`, which is recorded in the PR.
  - A seat cannot run it on itself. Session records are refused
    (`E_UNSUPPORTED`) until the kernel offers `oats capture --file`.
  - `harvest-status --home <seat>` lists one-shots apart from sources.

## 4.0.7 — 2026-10-01

### Fixed

- **`complete` records acceptance of an amended and merged PR** (#32). After
  the maintainer's `amend+merge` verdict, `oats okf complete --run <id>`
  failed with `E_BASELINE`, and the receipt stayed `delivered`. The merge
  itself changes the root, and the PR head was no longer the harvester's
  commit. Now:
  - A known PR that is merged is settled before any baseline check. The
    receipt becomes `accepted`, with `mergeCommit` and the accepted head.
  - If the PR was merged at a head other than the delivered commit, an
    `okf-review` verdict (`merge` or `amend+merge`) must name that head as
    `headSha`, from a repository member or from the account that merged the
    PR. The receipt also records `mergedHead`
    and `verdict`.
  - Without such a verdict, `complete` fails with `E_PR`, naming the remedy.
    It never fails with `E_BASELINE`, and never rejudges merged inputs.

## 4.0.6 — 2026-10-01

### Fixed

- **`complete` fits in an agent's tool call and can't strand the run** (#29).
  - The harvester's judgment and its proposals are persisted first, in one
    `run.json` write, after local checks only.
  - Delivery runs in a detached worker that owns `worker.lock`, logs to
    `delivery.log` in the run directory, and records `run.delivery` (state,
    pid, step, error).
  - After persisting the judgment, `oats okf complete` waits up to 30 s for
    delivery. It answers with the final receipt, or with `status: delivering`
    and the progress.
  - A run has at most one delivery worker. A killed `complete` or worker
    loses nothing: a rerun resumes, and never pushes or opens a PR twice.
  - A `worker.lock` whose owner pid is dead is reclaimed automatically; live
    holders are never stolen from.
  - The `E_LOCKED` error for a base lock held by a dead process names the lock
    and the `oats okf unlock` command.
  - Captured completions still deliver inline.
- **No false `E_BASELINE` when a Git base's head moves outside its root** (#30).
  - The baseline is checked when delivery starts. It compares the root's tree,
    then the root's digest.
  - A read-only base accepts the new head and records it (`confirmedHead`).
  - A written base is committed onto the new head (`receipt.parent`).
  - Only changed root bytes fail with `E_BASELINE`. The judgment stays
    persisted, and recovery is `retry --rejudge`.
- **Staging a Git base fetches its root's blobs in one batch** (#27).
  - The batch fetch replaces one promisor fetch per file, and reads run with
    `GIT_NO_LAZY_FETCH`.
  - Delivery's `write-tree --missing-ok` no longer downloads every blob outside
    the root.
  - Local-path bases are cloned with `--no-local`, so they stage as partial
    clones too.
- **`harvest-status` reports `unknown`, with the reason, when it cannot read
  the soul's opt-out** (#28). Capture still treats an unreadable opt-out as off.
- `okf-harvest harvest-status` reports the background delivery (in progress,
  failed or stopped) and never says `retire` for a judged run that is not
  delivered.

**Upgrading from 4.0.x:** `oats sync` (or `oats update oats.okf`). A run judged
by 4.0.5 completes with 4.0.6 unchanged.

## 4.0.5 — 2026-09-29

- Readiness checks Git bases from the consult cache in `stateDir` instead of cloning/fetching every base into scratch. A warm cache validates within the kernel readiness cap.
- Readiness probes each accepted branch with bounded `git ls-remote`, reports stale/unreachable cached bases as warnings, and treats reachable-but-unprimed cold bases as ready with an explicit priming warning.
- The manifest declares the new readiness warning/problem message templates.
- Harvest-off spawn primes Git bases concurrently with a 20s per-base bound; slow or unreachable bases only add `not primed` warnings and leave no temporary cache clone behind.
- Harvest-off spawn still fails closed for Git bases that were primed within the bound but do not satisfy the soul's declared node references, including references to unbound aliases.
- Readiness keeps the consult cache read-only while validating, kills timed-out `ls-remote` HTTPS helpers as a process group, and scopes cached validation verdicts by both commit and base root.

## 4.0.4 — 2026-09-28

- Fix `binding.check` readiness to accept the kernel-documented request (`input.context` and `input.action` only) and read the OKF provider binding from top-level `settings`.
- Return `needs-configuration` with a named OKF provisioning/deactivation fix for missing or invalid readiness binding data instead of refusing a well-formed kernel request as `invalid-binding`.
- Add a real kernel readiness stdin fixture captured from `awebai/oats` main (`82f35853664245417b329955d31deb130e56203a`) and assert ready, missing-configuration, and strict unknown-key behavior.

## 4.0.3 — 2026-09-28

### Fixed

- **Knowledge consultation works with harvest off (the default).** Since
  4.0.0, a home spawned with harvest off had no source, so every `oats okf`
  consult command (`bases`, `index`, `cat`, `ls`, `links`, `search`) and
  `inspect` failed with `ENOENT`.
  - A harvest-off home still registers nothing: no source, no custody, no
    schedule, and no final capture at retire.
  - It now consults through its soul's declaration and the deployment's
    bindings as they are now. The spawn records the declaration in
    `.okf-instance.json`. A home spawned by 4.0.0–4.0.2 reads it from the
    soul the kernel names (`OATS_SOUL`), so it works without a respawn.
  - `inspect` on such a home reports that harvest is off, the declaration,
    the bases it reads and its working memory.
  - Harvest-on homes are unchanged.

### Documentation

- README: the configuration section describes the current setup
  (`oats-local.yaml` settings), and states that a bound base's `id` must
  equal the `id` in that base's `okf-base.json` (otherwise every read fails
  with `E_BASE` "base identity/nodes mismatch").

**Upgrading from 4.0.x:** `oats sync` (or `oats update oats.okf`). No
respawn is needed.

## 4.0.2 — 2026-09-28

### Changed

- **The harvester and maintainer no longer join an okf team; they live in the
  default team.** This follows OATS team model v2, where team membership is
  local to each deployment, so a package can't assume an `okf` team exists.
  - `run-source` spawns `oats.okf/knowledge-harvester` with no `join` and no
    messaging `spawn --preview`. The run records no `team`.
  - The `harvest-review` trigger template has no `spawn.teams`.
  - The package souls carry no `team`.
  - `okf-maintenance notify-harvester` returns no `team` and no longer says
    "in the okf team".
  - `okf-trigger-setup` drops the okf team mapping step: there is no `okf`
    team to declare or map.
  - The harvester's and maintainer's texts (souls, skills, injects,
    manifests) no longer mention an okf team. A max-age harvester tells its
    operator.

  **Upgrading from 4.0.x:** nothing to do. A workspace's `okf` team entry and
  its `messaging.byTeam.okf` mapping are no longer used, and can be removed.
  A deployment that wants the harvester and maintainer in another team opts
  them in locally, as for any soul.
- This repository's member files drop `team: global`
  (`oats-membership.yaml`, `souls/oats-okf-expert`): team model v2, migration
  step 1, proven harmless on OATS 0.29.4 (awebai/oats#262).

## 4.0.1 — 2026-09-27

### Security

- **Arbitrary file write from a crafted base tree (fixed; affects 3.0.0 and
  4.0.0).** Validating a Git base's accepted commit copied every tree entry to
  `join(scratch, name)` with no containment check. Git accepts literal `..`
  entries (`hash-object --literally`), and they survive the bare partial
  clone. So the first `oats okf bases` or spawn against a crafted accepted
  commit could create any not-yet-existing file, with attacker content,
  anywhere the user can write.
  - Every tree entry is now checked against the canonical path rules (no
    `..`, absolute path, backslash, NUL, control character, percent-escape or
    `.git` segment).
  - The resolved target must stay inside the scratch, and all entries are
    checked before anything is written. The first bad entry refuses the whole
    base with `E_PATH`.
  - The staging materializer asserts the same containment.
  - GitHub's receive checks probably block such a push; local and self-hosted
    bases do not.
  - **Upgrade from 3.0.0 or 4.0.0.**

### Fixes

- **Credentials are never shown to agents** (#16).
  - A repository URL with userinfo (`https://user:token@…`) is refused at
    binding; use a Git credential helper or an SSH key.
  - Every repository shown in `bases` output and in errors is redacted
    (`displayRepo`/`redactUrls`), including Git's own failure text.
- **`review-context --checkout` trusts only the accepted base.**
  - Node ownership comes from `okf-base.json` at `origin/<base>`, never from the
    PR head or the PR body.
  - The owned nodes are the accepted nodes whose owner is the source's owner.
    The harvester now records `source.owner` in the provenance; a 4.0.0 PR
    without it falls back to `source.soul`.
  - Nodes the provenance claims but the source does not own are listed
    (`claimedNotOwned`).
  - Any change to `okf-base.json` is outside the owned nodes (`baseMetaChanged`).
  - A provenance base root containing `..` or an absolute path is refused.
- **The merge is tied to the reviewed head:** `gh pr merge … --squash
  --match-head-commit <headSha>`, after a final `review-context`.
- **`okf-needs-human` is a hard stop.** `review-context` reports
  `blocked: "needs-human"` and `settled: true` for any event (opened,
  reopened, ready_for_review), and knowledge-review stops at step 1. Only a
  human removing the label clears it.
- **`run-source` and `retire` re-read the harvest switch, soul included.**
  - A soul that adds `knowledge: { harvest: off }` after spawn, or a
    deployment that turns harvest off, stops capture at the next `run-source`.
  - Retire then takes no final capture; inputs already in custody stay.
  - Registration records the soul directory for this re-read.
- **`OATS_SETTINGS_ORIGINS` (kernel 0.29.0) is read as an extra signal.** A
  harvest value whose origin is the soul never switches harvest on.
  - Origins name only the last layer, and the host's settings merge after the
    soul's. So a host `harvest: on` hides a soul's `off` there, and `soul.yaml`
    stays the authority for the absolute opt-out.
  - `OATS_SETTINGS_ORIGINS` is stripped from child processes like
    `OATS_SETTINGS`.

## 4.0.0 — 2026-09-26

Knowledge operations: the oats.okf-harvest and oats.okf-maintenance
capabilities, the knowledge-harvester and knowledge-maintainer package souls,
the harvest-review trigger template, the harvest switch, and provenance-carrying
harvest PRs. See the README.
