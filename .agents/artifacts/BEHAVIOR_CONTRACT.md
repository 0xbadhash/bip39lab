# Behavior Contract: Forensic Design Remediation

1. **CSP clean:** Loading `/`, `/multisig.html`, `/shamir.html`, `/slip39.html`, `/network.html`, and `/v2/` produces 0 `style-src 'self'` CSP console errors.
2. **Lab UX:** Generating and deriving on `/` hides `#firstRunMotion`, renders `#tableScroll` inside `#card-addresses`, and dismisses `#overlayDerive` on click.
3. **Responsive & Nav:** Desktop (`1440×900`) shows all 6 nav items unclipped; mobile (`390×844`) has 0 horizontal overflow across all 6 pages; V2 `Odd recoveries` filter renders 4 cards.
4. **Theme & Routes:** Light Mode persists across `/`, `/multisig.html`, and `/v2/`; `/favicon.ico` and `/favicon.svg` return 200; removed mock files return 404.
