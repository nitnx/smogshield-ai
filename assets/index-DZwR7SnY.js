(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))u(s);new MutationObserver(s=>{for(const e of s)if(e.type==="childList")for(const n of e.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&u(n)}).observe(document,{childList:!0,subtree:!0});function p(s){const e={};return s.integrity&&(e.integrity=s.integrity),s.referrerPolicy&&(e.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?e.credentials="include":s.crossOrigin==="anonymous"?e.credentials="omit":e.credentials="same-origin",e}function u(s){if(s.ep)return;s.ep=!0;const e=p(s);fetch(s.href,e)}})();const f=[{id:"delhi",name:"New Delhi (NCR)",lat:28.6139,lon:77.209,winterBaselinePm25:145},{id:"gurugram",name:"Gurugram (Sector 51)",lat:28.4595,lon:77.0266,winterBaselinePm25:132},{id:"mumbai",name:"Mumbai (BKC)",lat:19.076,lon:72.8777,winterBaselinePm25:62},{id:"bengaluru",name:"Bengaluru (CBD)",lat:12.9716,lon:77.5946,winterBaselinePm25:34},{id:"kolkata",name:"Kolkata (Salt Lake)",lat:22.5726,lon:88.3639,winterBaselinePm25:94}],g={family_kids:"Family with School Children",student_commuter:"College Student Commuter",elderly_asthma:"Elderly / Respiratory Sensitive",runner_athlete:"Outdoor Fitness & Cyclists"},w=[{id:"metro-commute",title:"Metro / EV Shuttle vs Solo Petrol Cab",currentHabit:"Daily 16 km solo petrol car/cab trip",greenAlternative:"Delhi/City Metro + last-mile e-rickshaw",co2SavedKgPerWeek:14.8,pm25ExposureDropPct:48,impactExplanation:"Tailpipe exhaust spikes PM2.5 inside slow-moving traffic cabins; switching cuts personal inhaled ultrafine dose nearly in half and removes 14.8 kg CO2/week."},{id:"induction-cooking",title:"Ventilated Electric / Induction Meals",currentHabit:"High-heat indoor frying without exhaust hood",greenAlternative:"Pre-scheduled induction cooking + chimney vent during midday window",co2SavedKgPerWeek:4.2,pm25ExposureDropPct:35,impactExplanation:"Indoor cooking fumes routinely push kitchen PM2.5 above 250 ug/m3 for 2 hours; hood ventilation + electric heat keeps indoor air clean."},{id:"diy-corsirosenthal",title:"DIY HEPA / Corsi-Rosenthal Box vs Open Window",currentHabit:"Leave balcony windows cracked during peak 6–10 AM inversion",greenAlternative:"Seal gaps at night & run 120m3/h MERV-13/HEPA fan loop",co2SavedKgPerWeek:1.5,pm25ExposureDropPct:68,impactExplanation:"Cold winter air traps soot close to ground level until midday thermal mixing. Sealing cracks at dawn and ventilating only in the afternoon drops indoor PM2.5 by up to 68%."},{id:"carpool-wfh",title:"Twice-Weekly Remote Study / Sync Hybrid Day",currentHabit:"5-day peak-hour road commute in winter haze",greenAlternative:"2 remote asynchronous days during AQI > 100 alerts",co2SavedKgPerWeek:11.4,pm25ExposureDropPct:40,impactExplanation:"Each avoided rush-hour trip prevents congestion idling emissions and eliminates 90 minutes of high-exposure kerbside PM2.5 inhalation."}];function k(o){return o>=150?"Hazardous":o>=90?"Severe":o>=45?"Poor":"Moderate"}function S(o,t,p,u,s){const e=Math.min(24,o.length),n=[];for(let a=0;a<e;a++){const d=Number(Math.max(5,t[a]??40).toFixed(1)),l=Number(Math.max(10,p[a]??d*1.6).toFixed(1)),i=Number(Math.max(4,u[a]??28).toFixed(1)),c=Math.round(s[a]??Math.min(500,d*2.1)),h=Number((d/22).toFixed(1)),m=o[a].includes("T")?o[a].slice(11,16):o[a];n.push({hourLabel:m,pm25:d,pm10:l,no2:i,aqi:c,cigarettesEquivalentPerDay:h})}return n}function $(o,t,p,u,s){const e=t[0]??{hourLabel:"Now",pm25:o.winterBaselinePm25,pm10:o.winterBaselinePm25*1.6,no2:34,aqi:140,cigarettesEquivalentPerDay:Number((o.winterBaselinePm25/22).toFixed(1))};let n=e,a=e;for(const r of t)r.pm25<n.pm25&&(n=r),r.pm25>a.pm25&&(a=r);const d=k(e.pm25),l=[`Cross-ventilate ONLY around ${n.hourLabel} (lowest forecasted PM2.5: ${n.pm25} ug/m3).`,`Seal windows and pause outdoor errands near ${a.hourLabel} peak inversion (${a.pm25} ug/m3).`,p==="elderly_asthma"||p==="family_kids"?"Use fitted N95 masks outdoors, wet-mop floors instead of dry sweeping, and keep HEPA purifier in bedroom on Medium.":"Wear a snug N95 mask on traffic corridors and shift intense cardio indoors until afternoon dispersion."],i=w.filter(r=>u.includes(r.id)),c=Number(i.reduce((r,y)=>r+y.co2SavedKgPerWeek,0).toFixed(1)),h=Math.min(85,Math.round(i.reduce((r,y)=>r+(1-r/100)*y.pm25ExposureDropPct,0))),m=`${o.name} currently reads ${e.pm25} ug/m3 PM2.5 (${d}, ~${e.cigarettesEquivalentPerDay} cigarettes/day inhaled baseline). For a ${g[p]}, adopting ${i.length} sustainable swaps cuts weekly transport/household emissions by ${c} kg CO2 while lowering personal particulate intake by ~${h}%.`;return{city:o,live:s,current:e,cleanestVentilationWindow:`${n.hourLabel} (${n.pm25} ug/m3)`,worstSmogPeak:`${a.hourLabel} (${a.pm25} ug/m3)`,severity:d,hourly:t,indoorProtocol:l,recommendedSwaps:w,aiNarrative:m}}function P(o){const t=new Date;t.setMinutes(0,0,0);const p=[],u=[],s=[],e=[],n=[];for(let a=0;a<24;a++){const d=new Date(t.getTime()+a*36e5),l=d.getHours(),i=Math.exp(-Math.pow((l-15)/3.2,2))*.42,c=Math.max(15,o.winterBaselinePm25*(1.08-i));p.push(d.toISOString().slice(0,16)),u.push(c),s.push(c*1.55),e.push(28+(1-i)*24),n.push(Math.round(c*1.9))}return S(p,u,s,e,n)}function v(o){return o.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function x(o){const l=Math.max(80,...o.map(r=>r.pm25)),i=r=>40+r/Math.max(1,o.length-1)*546,c=r=>180-r/l*164,h=o.map((r,y)=>`${y===0?"M":"L"}${i(y).toFixed(1)},${c(r.pm25).toFixed(1)}`).join(" "),m=[0,6,12,18,23].filter(r=>r<o.length).map(r=>`<text x="${i(r).toFixed(1)}" y="202" fill="#94a3b8" font-size="10.5" text-anchor="middle">${v(o[r].hourLabel)}</text>`).join("");return`
    <svg viewBox="0 0 600 210" width="100%" role="img" aria-label="24-hour PM2.5 forecast curve">
      <line x1="40" y1="16" x2="40" y2="180" stroke="rgba(148,163,184,0.28)" />
      <line x1="40" y1="180" x2="586" y2="180" stroke="rgba(148,163,184,0.28)" />
      <path d="${h}" fill="none" stroke="#fb7185" stroke-width="2.8" />
      <text x="44" y="28" fill="#fb7185" font-size="10.5">${Math.round(l)} ug/m3</text>
      ${m}
    </svg>
  `}function A(o){const t={cityId:"delhi",profile:"family_kids",selectedSwaps:["metro-commute","diy-corsirosenthal"],advisory:null,loading:!1};async function p(){var a,d;t.loading=!0,s();const e=f.find(l=>l.id===t.cityId)??f[0];let n=!1;try{const l=`/api/advisory?city=${encodeURIComponent(t.cityId)}&profile=${encodeURIComponent(t.profile)}&swaps=${encodeURIComponent(t.selectedSwaps.join(","))}`,i=await fetch(l);i.ok&&(i.headers.get("content-type")??"").includes("application/json")&&(t.advisory=await i.json(),n=!0)}catch{}if(!n){let l=null,i=!1;try{const c=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${e.lat}&longitude=${e.lon}&hourly=pm10,pm2_5,nitrogen_dioxide,european_aqi&forecast_days=1&timezone=Asia%2FKolkata`,h=await fetch(c);if(h.ok){const m=await h.json();(d=(a=m.hourly)==null?void 0:a.time)!=null&&d.length&&(i=!0,l=S(m.hourly.time,m.hourly.pm2_5??[],m.hourly.pm10??[],m.hourly.nitrogen_dioxide??[],m.hourly.european_aqi??[]))}}catch{}t.advisory=$(e,l??P(e),t.profile,t.selectedSwaps,i)}t.loading=!1,s()}function u(){if(!t.advisory)return;const e=f.find(n=>n.id===t.cityId)??t.advisory.city;t.advisory=$(e,t.advisory.hourly,t.profile,t.selectedSwaps,t.advisory.live),s()}function s(){var a,d,l;const e=t.advisory,n=(e==null?void 0:e.severity)==="Hazardous"||(e==null?void 0:e.severity)==="Severe"?"#fb7185":(e==null?void 0:e.severity)==="Poor"?"#fbbf24":"#34d399";o.innerHTML=`
      <div class="ss-shell">
        <header class="ss-header">
          <div class="ss-brand">
            <div class="ss-logo">SS</div>
            <div>
              <h1>SmogShield AI</h1>
              <p>Urban Air Quality Copilot · Low-Emission Daily Routines &amp; Indoor Clean-Air Hacks</p>
            </div>
          </div>
          <div class="ss-controls">
            <select id="city-select" class="ss-select" aria-label="Select city">
              ${f.map(i=>`<option value="${i.id}" ${i.id===t.cityId?"selected":""}>${v(i.name)}</option>`).join("")}
            </select>
            <select id="profile-select" class="ss-select" aria-label="Select household profile">
              ${Object.keys(g).map(i=>`<option value="${i}" ${i===t.profile?"selected":""}>${v(g[i])}</option>`).join("")}
            </select>
            <button id="btn-sync" class="ss-btn" type="button" ${t.loading?"disabled":""}>
              ${t.loading?"Syncing...":"Refresh AQI"}
            </button>
          </div>
        </header>

        <section class="ss-kpis">
          <div class="ss-kpi">
            <div class="ss-kpi-label">Current PM2.5 / AQI</div>
            <div class="ss-kpi-val" style="color:${n}">${e?`${e.current.pm25} ug · AQI ${e.current.aqi}`:"--"}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Severity &amp; Cig Equiv</div>
            <div class="ss-kpi-val" style="color:var(--amber)">${e?`${e.severity} · ${e.current.cigarettesEquivalentPerDay}/day`:"--"}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Best Ventilation Window</div>
            <div class="ss-kpi-val" style="color:var(--emerald);font-size:19px">${e?v(e.cleanestVentilationWindow):"--"}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Worst Smog Peak</div>
            <div class="ss-kpi-val" style="color:var(--rose);font-size:19px">${e?v(e.worstSmogPeak):"--"}</div>
          </div>
        </section>

        <div class="ss-narrative">
          <strong>AI SmogShield Copilot:</strong> ${v((e==null?void 0:e.aiNarrative)??"Loading live Open-Meteo urban air-quality data...")}
        </div>

        <div class="ss-grid">
          <section class="ss-card">
            <h2>
              <span>24-Hour PM2.5 Inversion Curve &amp; Home Protocol</span>
              <span style="font-size:12px;color:${e!=null&&e.live?"#34d399":"#94a3b8"}">${e!=null&&e.live?"● Live Open-Meteo AQI":"Offline Forecast"}</span>
            </h2>
            ${e?x(e.hourly):"<p>Loading...</p>"}
            <div style="margin-top:12px">
              ${e?e.indoorProtocol.map(i=>`<div class="ss-proto-item">${v(i)}</div>`).join(""):""}
            </div>
          </section>

          <section class="ss-card">
            <h2>
              <span>Select Low-Emission Daily Swaps</span>
              <span style="font-size:12px;color:var(--muted)">Toggle habits to recalculate CO2 &amp; PM2.5 drop</span>
            </h2>
            ${e?e.recommendedSwaps.map(i=>{const c=t.selectedSwaps.includes(i.id);return`
                      <label class="ss-swap ${c?"active":""}">
                        <div class="ss-swap-top">
                          <span><input type="checkbox" data-swap-id="${i.id}" ${c?"checked":""} /> ${v(i.title)}</span>
                          <span class="ss-pill">-${i.co2SavedKgPerWeek} kg CO2/wk · -${i.pm25ExposureDropPct}% PM2.5</span>
                        </div>
                        <div class="ss-swap-desc">
                          <strong>Swap:</strong> ${v(i.greenAlternative)}<br />
                          ${v(i.impactExplanation)}
                        </div>
                      </label>
                    `}).join(""):""}
          </section>
        </div>
      </div>
    `,(a=o.querySelector("#city-select"))==null||a.addEventListener("change",i=>{t.cityId=i.target.value,p()}),(d=o.querySelector("#profile-select"))==null||d.addEventListener("change",i=>{t.profile=i.target.value,u()}),(l=o.querySelector("#btn-sync"))==null||l.addEventListener("click",()=>{p()}),o.querySelectorAll("[data-swap-id]").forEach(i=>{i.addEventListener("change",()=>{const c=i.dataset.swapId;i.checked?t.selectedSwaps.includes(c)||t.selectedSwaps.push(c):t.selectedSwaps=t.selectedSwaps.filter(h=>h!==c),u()})})}p()}const b=document.querySelector("#app");b&&A(b);
