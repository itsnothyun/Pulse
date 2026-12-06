# Marketing site audit — 2026-12-06

Scope: everything under `site/` (served at pulse.crestcloud.app), `deploy/`, the docs at the repo root, and the live site checked read-only.

## Pulse-Sync removed from the public site

Pulse-Sync is internal: it has server-side access to every host. It was listed as a public product. It is now gone from:

| Where | What it was | Now |
|---|---|---|
| `site/index.html` products grid | Pulse-Sync card (s7 wide) with Sign in → `/app/sync/` and About → `/sync/` | Removed. Grid rebalanced to Pulse 7 + Track 5, Connect 5 + Explorer 7 |
| `site/index.html` title, meta description, og:description, hero lede, "See all five", h2 "Five tools" | Named Pulse-Sync / counted five products | Four products, Pulse-Sync not named |
| `site/index.html` "One sign-in" card | "A Pulse account opens both Pulse-Sync and Pulse Track." | "A Pulse account or your GitHub login opens Pulse Track." |
| `site/index.html` header and closing "Sign in" | `/app/sync/` | `/app/track/` |
| `site/sync/index.html` | Full product page (read-only agent on each server, Sign in → `/app/sync/`) | Deleted |
| Footers of `/`, `/track/`, `/connect/` | Link to `/sync/` | Removed |
| `site/trace.js` | `sync` trace rhythm | Removed |
| `site/home.css` | Card animations used only by the Sync art (`m-pl`, `m-ck`, `m-rail`) | Removed |

No Pulse-Sync references remain in `site/`, README, PRODUCT.md, DESIGN.md, `.impeccable/`, or the built `metal.js` bundle. There is no sitemap, robots.txt, JSON-LD, or i18n file in this repo.

## Other fixes

- **OG/meta:** `/`, `/pulse/`, `/track/` and `/connect/` used a relative `og:image`, which most link unfurlers ignore. All pages now have an absolute `og:image` with its size and alt text, plus `og:url`, `rel=canonical` and `twitter:card=summary_large_image`. `/ecosystem/` gets an absolute canonical.
- **Cache busting:** `home.css` and `trace.js` versions were bumped so returning visitors get the new files.

## Checked, nothing to fix

- **Links:** every internal link resolves. `/app/track/` and `/downloads/PulseExplorer_1.0.0_x64-setup.exe` are served by the live server, not this repo, and return 302 and 200 there. All GitHub links and release downloads return 200.
- **Secrets:** no keys, tokens, emails or internal hostnames in client code, including the minified bundle. The only IP is `http://127.0.0.1:6030/`, which is intentional: Pulse Connect runs on the visitor's own computer.

## Outside this repo: owner action needed

1. **The live server still serves `/sync/`** (200 today), and will keep serving it until it is deleted. A plain `rsync -a site/` does not delete files that were removed from the repo. On the next deploy, remove `/sync/` from the web root by hand, or redirect it. Don't add `--delete` blindly: `/downloads/` lives in the same web root and is not in this repo.
2. **`/login` is the Pulse-Sync app's page**, and both Sign-in buttons now land there via `/app/track/` → `/login?next=/app/track/`. Its markup shows the `PULSE-SYNC` wordmark, loads `pulse-sync.css`, sets canonical and `og:url` to `/app/sync/`, and describes itself as "Pulse · Essentiel fleet monitor: Servers, school sites and incidents for Essentiel schools". It is `noindex`, but that still reveals the internal product and who it serves. The fix belongs in the Pulse-Sync / shared-auth repo: use a neutral "Sign in · Pulse" login, or give Track its own login.
3. **Git history:** the public repo (github.com/itsnothyun/Pulse) still has the old `site/sync/` page and the card copy in its history. The copy names no host, IP or credential, so a history rewrite isn't needed, but anyone can read it there.
4. **Local `main` is one commit ahead of `origin/main`** (57a7b61, OG tags on `/` and `/track/`, never pushed). This branch uses the same URLs for those tags, so the two overlap, but expect a small conflict in `<head>` if that commit is pushed later.
