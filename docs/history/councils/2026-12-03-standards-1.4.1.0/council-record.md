# Council record: engineering-standards 1.4.1.0

## Identities

- Hub: `tyohDeveloper/engineering-standards`, tag `standards-1.4.1.0`, commit `ee8428de0ba951695b41b404bb19e432b526c122`, read-only at `/tmp/council14/hub`. Local `main` was at `e7d5e181`, which (per GPT) differs only by filling in the 1.4.1.0 commit in `releases/approved.json`. All review was against the tag.
- Exemplars, used only as evidence for standards findings:
  - OmniUnitConverter-Calculator `39903cb94193b9bcf09c828b56635883c38a81dd`, pin 1.3.0.0
  - Unicode-Explorer `57adfc7b5cb54df2231cad68a3b363e00bc41444`, schema 2, pin 1.0.1.1 (an early adopter on an old pin)
  - multiCalc `de08382af51e4c1d9dc6c766372e4eda2f53ef41`, not adopted
- Packet: `/tmp/council14/BRIEF.md` and `reviews/model-council-rubric.proposal.md` at the tag.
- Tooling: Node 22.23.5 (`/tmp/n22`) and ESLint 9.39.5, from the reviewer fixture directory.

## Reviewers and models

| Prefix | Model | Effort | Output |
|---|---|---|---|
| O-n | Claude Opus 5.5 | low, single pass | `review-opus.md`, `work-opus/` |
| G-n | GPT-6.2 Sol | not disclosed | `review-gpt.md`, `work-gpt/` |
| M-n | Gemini 4 Carbon | 0.15 | `review-gemini.md`, `work-gemini/` |
| Synthesis | Claude Opus 5.5 | | this record, `findings-register.md`, `decision-brief.md`, `work-synth/` |

The synthesizer belongs to the same model family as one reviewer. To limit within-family bias, every major finding and every single-reviewer finding that changes a recommendation was re-checked against the hub text or by an executed fixture, whichever reviewer raised it.

## Method actually used

1. Read the brief, the rubric's synthesis prompt, finding standard and decision gates, and the three reviews.
2. Merged duplicates into F-1 to F-29 and RB-1 to RB-5.
3. Re-checked cited text in the hub for every major finding and for single-reviewer findings that would change a recommendation.
4. Executed checks, all in `/tmp/council14/work-synth/`:
   - Ran `npm run validate` on the tag.
   - Ran adoption-record fixtures derived from Opus's control record:
     - schema version 1 against version 2
     - `hosted-durable` with `identity none`
     - incoherent state and store combinations
     - a C++ binding without `memoryUnsafe`
     - an unknown `checks[]` ID
     - `typescript:tooling`, `kotlin:application` and `swift:application`
     - a pre-code record
     - old-pin records, and the two real adopter records
   - Ran the validator from a `git archive` export of the tag and from Gemini's shallow clone.
   - Ran ESLint on `no-restricted-globals` with `Math.random` and `fetch`, and on `max-lines-per-function` counting with a 20-line body.
5. Assigned a confirmation status, a consolidated severity and a consolidated rating per criterion, recording disagreements below.

## Deviations from the rubric

- There was no cross-examination round between reviewers. The synthesizer's re-checks replaced it.
- There was no calibration step before the independent reviews.
- The review contract table was not frozen in the rubric's form. The brief served as the contract.
- The brief's severity scale (blocker, major, minor, note) was used and mapped to the rubric's (critical, major, minor, suggestion). See RB-1.
- Finding records are compacted. Not every finding carries all six required fields (evidence, failure case, consequence, contrary reading, correction, verification). Majors carry most of them.
- The brief described Unicode-Explorer as un-adopted. Two reviewers found it adopted on pin 1.0.1.1, and the synthesis treats it that way (RB-4).
- Reviewers added scenarios beyond the packet: Gemini SCN-10 and SCN-11, GPT S10.
- The scenario log and enforcement map are not separate files. Their content sits in the finding entries and in the scratch directories.

## Disagreement log

| Topic | Positions | Resolution |
|---|---|---|
| R-A rating | Opus 1, GPT 2, Gemini 1 | 1. F-1 and F-2 are both confirmed majors. |
| R-B rating | Opus 2, GPT 1, Gemini 1 | 1. F-7 is a recurring burden in both adopters. |
| R-E rating | Opus 2, GPT 2, Gemini 3 | 2. A 3 requires a tested challenge with no material defect, and F-12 and F-24 are defects. |
| R-H rating | Opus 1, GPT 1, Gemini 2 | 1. F-5 was confirmed by fixture. |
| R-I rating | Opus 2, GPT 1, Gemini 2 | 1. F-13 was confirmed by all three reviewers, and it is the churn R-I describes. |
| R-K rating | Opus 2, GPT 1, Gemini 2 | 1. The stale entry points (F-1) are the cold-start path. |
| R-L rating | Opus 2, GPT 1, Gemini 1 | 1. Duplicated lists have drifted. |
| R-G for policy | Opus NA, Gemini 2 | 2 with low confidence. |
| F-7 severity | Opus and Gemini major, GPT minor | Major: recurring, and the mechanism mis-counts. |
| F-8 severity | GPT major | Major: both adopters diverge, and one carries an exception for it. |
| F-9 (M-2) severity | Gemini major | Minor: it matches the owner's requirements file and only the statement is missing. |
| F-6 (M-3) severity | Gemini major | Minor: profiles §5 discloses the hub and application split. The adoption.md wording is the defect. |
| F-15 (M-9) severity | Gemini major | Minor: no correctness failure, and the hub is not an application. Whether the hub follows the rule is D-10. |
| F-19 (M-4) severity | Gemini major | Minor: it fails only off the documented full-clone path. |
| F-18 old pins | Opus: old records can fail; Gemini: older pins pass | Both true. Real adopter records pass, and a constructed old-pin record fails a later rule. |
| F-10 and F-4 | Raised by GPT only | Both confirmed in the text and kept major. |
| F-14 privacy | Raised by Opus only | Absence confirmed. Held at minor because the profiles are not yet exercised. |
| F-27 lifecycle | GPT major for a draft, Gemini minor | Recorded as a readiness gap (note). The lifecycle verdict is "review incomplete". |
| Lifecycle verdict | All three: incomplete or early | Review incomplete. |
| Policy verdict | Opus and GPT: narrow TypeScript pilot; Gemini: ready for bounded pilot | Ready for bounded pilot in the exercised scope, with the F-3, F-4, F-5 and F-10 routes excluded. |
