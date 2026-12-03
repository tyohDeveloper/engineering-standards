# Views and Accessibility

Status: Normative from release 1.2.0.0. Core-level standard alongside the [coding core](coding-core.md). Applies wherever a VIEW exists: HTML5, native shells, `os-app` native interfaces and Android. `os-tool` programs follow AX-9 only.

Rules are numbered `VW-n` (views) and `AX-n` (accessibility). They add to the core rules and never weaken one. Departures are recorded under C-27.

## Views on every platform

**VW-1 The VIEW role is the same everywhere.** A view renders state and emits user intents; it performs no domain calculation (C-5) and keeps only UI-transient state (C-7). This holds for web components and native toolkits alike. Check: C-2 import rules; review.

**VW-2 Identifiers map to the platform's automation identifier.** C-18 identifiers are carried by `data-testid` on the web, `accessibilityIdentifier` on iOS and macOS, a test tag or resource identifier on Android, `AutomationId` in Windows UI Automation, and the accessible identifier in AT-SPI on Linux. The same identifier names are used on every platform ([portability](portability.md) PT-9). Check: the identifier registry test per platform.

**VW-3 Views are tested by identifier on each platform.** VIEW tests use the platform's UI automation framework, recorded in the binding, and reference identifiers only (C-22). Check: CI job per shipped platform.

**VW-4 Design tokens are DATA.** Color, spacing, typography and motion values are one token set shared by all editions (C-14). Light, dark and high-contrast themes come from the same tokens. The token set is one file in a declared format: a JSON token file (for example the [Design Tokens Community Group format](https://www.designtokens.org/)) or, while the application has a single web edition, a stylesheet containing only custom-property definitions. Views refer to tokens by name. When a second edition needs the tokens, the set moves to JSON and each edition's form is generated from it (C-30). Check: a test that parses the token file and checks its names and values; a search for literal colors in views.

**VW-5 Platform conventions are followed.** Native interfaces follow the host platform's conventions for menus, shortcuts, dialogs and navigation through the chosen toolkit. A deliberate departure is recorded with its reason. Check: review.

**VW-6 View size limits apply to native views.** The VIEW file limit of C-12 applies to native view files unless the binding sets another. Check: the binding's file-size rule.

## Accessibility

**AX-1 The target is WCAG 2.2 Level AA.** Web content meets [WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA. Native interfaces meet WCAG 2.2 Level AA as applied to non-web software by [WCAG2ICT](https://www.w3.org/TR/wcag2ict-22/). WCAG 3 is tracked but not targeted while it remains a draft. Check: AX-7 and AX-8.

**AX-2 Every control exposes name, role and state.** Interactive elements expose an accessible name, role, value and state through the platform accessibility interface. On the web, native HTML semantics come first and [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) only where they are not enough. Check: automated checks; review.

**AX-3 Everything works from the keyboard.** All functions are operable by keyboard, with a visible focus indicator and a logical focus order. Touch-only platforms support their switch-control and external-keyboard modes. Check: e2e keyboard tests.

**AX-4 Text and motion follow user settings.** Views honor the OS text-size setting and, on the web, 200% zoom without loss of content. Contrast meets AA. Information is never carried by color alone. Animation respects the reduced-motion setting. Check: automated contrast checks; e2e tests at large text size.

**AX-5 Drawn content has a text alternative.** Content drawn to a canvas or GPU surface that conveys information has an accessible text alternative or structured equivalent ([compute components](components/compute.md) GR-5). Check: review; automated checks where the platform exposes them.

**AX-6 Right-to-left and localization work with assistive technology.** Accessible names are localized through the K rules, and RTL treatment (C-41) applies to accessible text. Check: an e2e test in an RTL locale where one is supported.

**AX-7 Automated checks run in CI.** Web views run an automated accessibility checker (axe-core or equivalent) in e2e tests, and native views run the platform's accessibility audit where one can be automated. The scan covers each view in each state a user can reach from it: dialogs, overlays, menus, panels and alternate panes are opened and scanned, not only the initial page. New violations block merge. Violations present when the application adopts this rule are listed in a committed baseline file named by the exceptions document, each identified by view, rule and element and carrying an owner and expiry (C-27); the check fails on any violation not in the baseline, and a fixed violation is removed from it. The checker version is pinned exactly and recorded in the baseline, because checker releases add and change rules; a checker upgrade is its own change and may add baseline entries, each with an owner and expiry. Check: CI job; the baseline file.

**AX-8 Screen-reader passes precede releases.** A full pass precedes each major release (a change in the application's first version component, or the first release on a platform): every shipped platform is checked with its screen reader across all primary flows, using VoiceOver on Apple platforms, TalkBack on Android, NVDA or Narrator on Windows, and Orca on Linux. Other releases that change a view get a smoke test: the changed views and one primary flow on one platform, rotating across platforms between releases. For `single-file` and other HTML5 deliverables, a platform is a browser and screen-reader pair on one OS (for example Safari with VoiceOver on macOS, Chrome with NVDA on Windows); the README lists the browser and screen-reader pairs the application supports, and a full pass covers those pairs. "Any modern browser" is not a list: an application that runs anywhere still names the pairs it checks. Findings are fixed or recorded under C-27. Check: release checklist.

**AX-9 Command-line output is accessible.** `os-tool` output does not depend on color or layout alone, offers a plain-text mode without decorative characters, and keeps machine-readable output separate (profiles §3.1). Check: tests of the plain-text mode.

**AX-10 Each application states its accessibility status.** The README states the target, the platforms checked, and known gaps with their exception references. Check: review.
