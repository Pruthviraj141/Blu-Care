---
name: blucare-frontend
description: Use for React, Vite, responsive chat UI, accessibility, frontend performance, browser tests, and UI review in BluCare+.
---

# BluCare+ frontend

1. Check `frontend/src/App.jsx`, the affected page and components, and `docs/BLUCARE_DESIGN_SYSTEM.md`. Reuse the design tokens and existing components. Keep emergency guidance visible and comprehensible without relying on color.
2. Verify a narrow mobile viewport and desktop, keyboard-only navigation, focus, reduced motion, contrast, and long chat content. Include loading, error, session switching and cancellation with synthetic data.
3. Prefer lazy route boundaries and smaller assets when bundle measurements warrant them. Apply React guidance compatible with the Vite SPA. Measure network waterfalls and input responsiveness before adding memoization or dependencies.
4. Run the existing frontend build and lint. For browser work, use an isolated local profile with synthetic data. Keep Clerk tokens, private accounts and patient data out of browser automation and artifacts.

See [Vercel React best practices](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices), [React](https://react.dev/reference/react) and [WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/).
