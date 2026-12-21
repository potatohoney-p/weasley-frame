"""Compare a target git tree against an upstream git tree after brand normalization.

Usage: python -I scripts/provenance/compare-upstream.py <upstream_repo> <upstream_rev> <target_repo> <target_rev> [--detail]

Used for docs/DIFFERENCES_FROM_UPSTREAM.md. <upstream_repo> is a local clone of
https://github.com/tinyfish-io/bigset-oss. Brand names (BigSet, honey-frame,
Weasley Frame) are normalized to one token, whitespace runs are collapsed, and
lockfiles and binaries are excluded from line counts. For each target file the
script counts the lines that fall inside difflib.SequenceMatcher matching
blocks against the upstream file at the same normalized path.
"""
import subprocess, sys, re, difflib, json, os

LOCK = re.compile(r'(package-lock\.json|bun\.lock|yarn\.lock|pnpm-lock\.yaml)$')
BIN_EXT = re.compile(r'\.(png|jpg|jpeg|gif|ico|webp|zip|woff2?|ttf)$', re.I)

def run(repo, *args):
    return subprocess.run(['git', '-C', repo, *args], capture_output=True, check=True).stdout

def files(repo, rev):
    out = run(repo, 'ls-tree', '-r', '-z', rev).decode('utf-8', 'replace')
    res = {}
    for ent in out.split('\0'):
        if not ent: continue
        meta, path = ent.split('\t', 1)
        mode, typ, sha = meta.split()
        if typ == 'blob': res[path] = sha
    return res

def blob(repo, sha):
    return run(repo, 'cat-file', '-p', sha)

BRAND_PATTERNS = [
    (re.compile(r'weasley[-_ ]?frame', re.I), 'BRAND'),
    (re.compile(r'honey[-_ ]?frame', re.I), 'BRAND'),
    (re.compile(r'weasley', re.I), 'BRAND'),
    (re.compile(r'big[-_ ]?set', re.I), 'BRAND'),
    (re.compile(r'tinyfish-io/BRAND(-oss)?', re.I), 'OWNER/BRAND'),
    (re.compile(r'potatohoney-p/BRAND', re.I), 'OWNER/BRAND'),
]
def norm_text(t):
    for p, r in BRAND_PATTERNS: t = p.sub(r, t)
    return t
def norm_path(p):
    p = re.sub(r'BigSetLogoDarkBG', 'BRAND-logo-dark-bg', p)
    p = re.sub(r'BigSetLogo', 'BRAND-logo', p)
    return norm_text(p).lower()

def lines(b):
    t = b.decode('utf-8', 'replace').replace('\r\n', '\n')
    t = t.lstrip('\ufeff')
    out = [re.sub(r'\s+', ' ', norm_text(l)).strip() for l in t.split('\n')]
    while out and out[-1] == '': out.pop()
    return out

def main():
    up_repo, up_rev, tg_repo, tg_rev = sys.argv[1:5]
    detail = '--detail' in sys.argv
    up = files(up_repo, up_rev); tg = files(tg_repo, tg_rev)
    up_by_norm = {norm_path(p): p for p in up}
    up_sha_set = {}
    for p, s in up.items(): up_sha_set.setdefault(s, p)
    stats = dict(target_files=len(tg), upstream_files=len(up), identical_raw=0, identical_norm=0,
                 near_ge90=0, modified=0, new=0, binary_identical=0, binary_changed=0, lock_files=0)
    tl_total = tl_match = 0  # text lines in target (excluding lockfiles)
    per_file = []
    matched_up = set()
    for p, s in sorted(tg.items()):
        np_ = norm_path(p)
        up_p = up_by_norm.get(np_)
        if up_p is None and s in up_sha_set: up_p = up_sha_set[s]
        if BIN_EXT.search(p):
            if up_p and up[up_p] == s: stats['binary_identical'] += 1; matched_up.add(up_p); per_file.append((p, 'binary-identical', 0, 0, 1.0))
            else:
                # search identical blob anywhere upstream
                if s in up_sha_set: stats['binary_identical'] += 1; matched_up.add(up_sha_set[s]); per_file.append((p, 'binary-identical(moved)', 0, 0, 1.0))
                else: stats['binary_changed' if up_p else 'new'] += 1; per_file.append((p, 'binary-new' if not up_p else 'binary-changed', 0, 0, 0.0))
            continue
        if LOCK.search(p):
            stats['lock_files'] += 1
            per_file.append((p, 'lockfile' + ('(in upstream)' if up_p else '(new)'), 0, 0, 0.0))
            if up_p: matched_up.add(up_p)
            continue
        tl = lines(blob(tg_repo, s))
        n = len(tl); tl_total += n
        if up_p is None:
            stats['new'] += 1; per_file.append((p, 'new', n, 0, 0.0)); continue
        matched_up.add(up_p)
        if up[up_p] == s:
            stats['identical_raw'] += 1; stats['identical_norm'] += 1; tl_match += n
            per_file.append((p, 'identical', n, n, 1.0)); continue
        ul = lines(blob(up_repo, up[up_p]))
        if p.endswith('.json'):
            try:
                if json.loads('\n'.join(ul)) == json.loads('\n'.join(tl)):
                    stats['identical_norm'] += 1; tl_match += n; per_file.append((p, 'json-semantically-identical', n, n, 1.0)); continue
            except Exception: pass
        if ul == tl:
            stats['identical_norm'] += 1; tl_match += n; per_file.append((p, 'identical-after-brand-norm', n, n, 1.0)); continue
        sm = difflib.SequenceMatcher(None, ul, tl, autojunk=False)
        m = sum(b.size for b in sm.get_matching_blocks())
        r = sm.ratio()
        tl_match += m
        if r >= 0.9: stats['near_ge90'] += 1; kind = 'near-identical(>=0.9)'
        else: stats['modified'] += 1; kind = 'modified'
        per_file.append((p, kind, n, m, round(r, 3)))
    stats['upstream_files_absent_in_target'] = len(set(up) - matched_up)
    stats['target_text_lines_excl_lock'] = tl_total
    stats['target_text_lines_matching_upstream'] = tl_match
    stats['share_lines_matching_upstream'] = round(tl_match / tl_total, 4) if tl_total else None
    print(json.dumps(stats, indent=1))
    if detail:
        for row in per_file: print('\t'.join(map(str, row)))
        print('--- upstream files absent in target:')
        for p in sorted(set(up) - matched_up): print('  ', p)

main()
