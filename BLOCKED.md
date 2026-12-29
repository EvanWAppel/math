# BLOCKED — what I need from Evan

- [ ] 🔴 **Tick `CONTENT-REVIEW.md` before the domain goes on (D-004, T-V02).** Open `portfolio/interactive/math/CONTENT-REVIEW.md` (on GitHub: the `g5/content` branch, PR #6). It has 72 rows (plus a sign-off), every one quoted verbatim from the page:
  - 26 cited statements, including 3 dated rows holding the five dates
  - 10 formulas
  - 14 uncited statements, "Try it" numbers and labels
  - the 15 sources with their URLs
  - the 6 quiz answers

  Check each row against its linked source (most are OpenStax or MacTutor) and tick it. Write any correction next to its row, and I'll turn it into a DECISIONS entry plus a golden exclusion. Nothing on the page is edited silently. This gates attaching `math.evanappel.me` (T-L02).
- [ ] 🔴 **Merge PRs #1–#7 in order, then connect Workers Builds and attach the domain (T-L02).**
  1. Merge https://github.com/EvanWAppel/math/pulls in order, #1 through #7 (plus #8 for this deploy group). Each is stacked on the one before and retargets to `main` when its base merges. Once #1 has merged, and before #2 merges, I'll make CI `check` a required status on `main` (T-S03). #1 has no workflow, so requiring it earlier would block #1.
  2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → `EvanWAppel/math`.
  3. First confirm there's no existing Worker named `math` in the account (the import would bind to it). Worker name: `math` (it must match `wrangler.jsonc`). Build command: **`pnpm build`**. Deploy command: `npx wrangler deploy`. Production branch: `main`. Root: `/`.
  4. Under advanced settings, **uncheck "Builds for non-production branches"**. If the screen doesn't offer it, turn it off after the first deploy: Worker → Settings → Build → Branch control → uncheck **Enable Preview Builds** (D-007). Left on, they would fail rather than expose a URL, because `preview_urls` is false.
  5. Once the first deploy is green, and once `CONTENT-REVIEW.md` is ticked: Worker → Settings → Domains & Routes → Add → Custom domain → `math.evanappel.me`.
  6. Tell me, and I'll curl-verify the live domain and the closed workers.dev origin (T-L04), then open the enki card PR (T-L06).

  No secrets are involved. It's traffic-jam's live flow. If the build fails the way superfund's did, paste me the last ~30 lines of its log; only you can see it.
