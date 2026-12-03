# Exceptions Register Template

## Required fields for actual exceptions

| Field | Meaning |
|---|---|
| ID | Stable exception identifier. |
| Policy reference | Exact violated section and adopted version. |
| Scope | Affected paths, symbols, targets, or requirements. |
| Rationale | Why compliance is presently unavailable. |
| Owner / approval | Accountable owner and approval evidence. |
| Approved / expires | Dates; actual exceptions expire. |
| Removal / renewal | Objective condition and reviewed next step. |
| Enforcement | How expiry and scope are checked. |

Use the adopted baseline's inline comment and machine-checkable manifest conventions. Standing org-mandated bindings instead belong in a separate authority manifest with review dates; they are not expiring policy violations.


## Accessibility baseline (AX-7)

If the automated accessibility check finds violations at adoption, list them in a committed baseline file and name it here: `<path to the baseline file>`. The file records the checker and its exact version, and each entry identifies the view (or dialog, panel or pane), the rule and the element, with an owner and an expiry, like any exception. CI fails on any violation not in the baseline; a fixed violation is removed from it.

## Existing carve-outs (fill at adoption)

List every pre-existing lint override, per-file exclusion, skipped test or disabled rule already in the repository (for example ESLint `overrides` blocks with inline EXCEPTION comments). Each becomes an entry above with the core rule it departs from, or is removed. Adoption is not complete while an inline carve-out lacks an entry here (pilot finding, OmniUnit 2026-10-30).
