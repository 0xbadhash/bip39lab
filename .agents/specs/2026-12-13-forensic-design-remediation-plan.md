# Plan: Forensic design remediation

1. Replace all inline `style="..."` attributes with CSS utility classes in `web/css/app.css` and `data-*` + CSSOM in `web/v2/js/v2-app.js`.
2. Scope `#firstRunMotion` to `#panel-lab` with dismiss/auto-hide, move `#tableScroll` into `#card-addresses`, and fix `.action-hover` / `.help-tip-btn` behavior in `web/js/help-ui.js`.
3. Compact desktop/mobile nav, wrap `.compare-table` in `.table-scroll`, add `Odd recoveries` filter in V2, and add `V2 tracks →` topbar bridge.
4. Fix AA contrast on `.btn` / `.btn.danger`, unify `updateAirgapChip()` and `initTheme()` in `help-ui.js`, theme Light Mode sidebar, and add `prefers-reduced-motion`.
5. Add 301s in `deploy/nginx-bip39.catalyxt.xyz.conf`, clean directory stubs + `sitemap.xml`, remove `mock-*.html`, add `favicon.svg`/`favicon.ico`, and fix `#cardPathPlay`/`#quizHourNext`/Substack copy.
