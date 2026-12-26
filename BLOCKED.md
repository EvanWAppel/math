# BLOCKED — what I need from Evan

- [ ] 🟡 **Decide: fix legacy's "Close the gap" stall, or keep it (D-005).** In a real browser the derivative section's "Close the gap" button never reaches h = 0.01. Browsers snap the slider to its 0.01 step, and 0.08 × 0.965 − 0.002 = 0.0752 rounds back to 0.08. So the animation stops visibly at **h = 0.08**, and it keeps requesting animation frames forever, until you touch the gap slider. The goldens record it as is (`test/golden/page/close-gap-*.json`; the oracle test "legacy's Close the gap stalls" pins it). You can check it against the original: open the artifact (https://claude.ai/artifact/W4ynSGnyHYWbyDGkjzWmXK), scroll to "A derivative is the slope you get when the gap closes", press **Close the gap**, and read the Gap h value when it stops. To unblock, tell me **fix** or **keep**. Fix would add a DECISIONS entry: the loop stops once a step no longer changes h, then sets h to 0.01, which is what the button promises. That is excluded from the goldens and covered by its own unit test. Keep means the port reproduces the stall. G4 builds the animation last, so nothing else waits on this.
- [ ] 🔴 **Tick `CONTENT-REVIEW.md` before the domain goes on (D-004, T-V02).** Open `portfolio/interactive/math/CONTENT-REVIEW.md` (on GitHub: the `g5/content` branch, PR #6). It has 72 rows (plus a sign-off), every one quoted verbatim from the page:
  - 26 cited statements, including 3 dated rows holding the five dates
  - 10 formulas
  - 14 uncited statements, "Try it" numbers and labels
  - the 15 sources with their URLs
  - the 6 quiz answers

  Check each row against its linked source (most are OpenStax or MacTutor) and tick it. Write any correction next to its row, and I'll turn it into a DECISIONS entry plus a golden exclusion. Nothing on the page is edited silently. This gates attaching `math.evanappel.me` (T-L02).
