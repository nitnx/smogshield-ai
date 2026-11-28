# SmogShield AI

**GenAI Urban Air Quality Assistant** — built for **Hack2skill PromptWars: Virtual (Challenge 6 — Urban Air Quality Assistant)**.

## Problem
Winter thermal inversions trap hazardous PM2.5 and NO2 across Indian cities. Families need hyper-local guidance on *when* to open windows vs seal homes, plus clear CO2 and inhaled exposure metrics for switching daily commutes and cooking habits.

## Features
- **Live Open-Meteo Air Quality Telemetry (`/api/advisory`)**: Pulls hourly PM2.5, PM10, NO2, and European AQI for Delhi NCR, Gurugram, Mumbai, Bengaluru, and Kolkata (zero paid API keys required).
- **24-Hour Inversion Forecast & Clean Ventilation Window**: Pinpoints the safest afternoon window to cross-ventilate and the worst smog peak to avoid.
- **Persona-Aware Indoor Protocol & Low-Emission Swap Simulator**: Tailors guidance for families with children, commuters, seniors, and cyclists, calculating exact weekly `kg CO2` avoided and `% PM2.5` exposure drop.

## GenAI Disclosure
Built with Antigravity AI coding assistance for TypeScript core logic, Vite middleware integration, SVG pollution curve rendering, and Vitest verification (`npm test`).

## Quick Start
```bash
npm install
npm test
npm run build
npm run dev -- --port 5177
```
