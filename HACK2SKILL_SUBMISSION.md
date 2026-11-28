# Hack2skill PromptWars: Virtual (Challenge 6) — Ready Submission Pack

- **Event:** PromptWars: Virtual (`pwvirtual1`)
- **Challenge:** `[Challenge 6] Urban Air Quality Assistant`
- **Submission URL:** https://hack2skill.com/event/pwvirtual1/dashboard/submissions/6afaaed39be15aea670e2bed
- **GitHub Repository:** https://github.com/nitnx/smogshield-ai (< 1 MB repo size — satisfies < 10 MB requirement)
- **Live Demo / Deployed URL:** Can deploy cleanly via Vercel/Cloudflare Pages (`npm run build` outputs `dist/`) or run locally (`npm run dev -- --port 5177`).

## Copy-Paste Form Answers
- **Gen AI Services Used & Where:** Built with Google Antigravity for architecture design, TypeScript advisory engine scaffolding (`src/core/advisor.ts`), live Open-Meteo Air Quality API middleware (`server/apiPlugin.ts`), and Vitest verification (`tests/smogshield.test.ts`).
- **Changes / Highlights:** Implemented live Indian-city hourly PM2.5/NO2/AQI telemetry, Berkeley Earth cigarette-equivalence metric, automated cleanest cross-ventilation window detection, and interactive low-emission habit CO2/PM2.5 impact calculator.
