# AEO audit: Alpha Premier Group Virtual Office

OpenAEO audit, 2026-12-02. Files in this folder: `prompts.md`, `answers*/`, `results*.json`, `labels.json`, `accuracy.md`, `competitors.md`, `drive-v3-check.md`. The site-wide checks are in `../site-check.json` and `../site-notes.md`.

## 1. The verdict

Claude recommended a virtual office provider in 14 of 24 buyer questions, and you in none of them. Regus was the first pick in 6 and was named in 18. Your ₱2,899 plan fits "affordable business address in Pasig under 3,000 pesos" exactly, yet across 3 samples of that question Claude picked Office Hub, Manila Office Space, Virspacio and LgoConnects, never you. When asked about Alpha Premier Group by name, it couldn't find the product at all.

## 2. Where you stand

You were named in 0 of 24 answers (0%). For reference, Jam's published case studies include a category leader named in about 29% of answers, a strong niche brand at 16.7%, and a brand new to AI search at 0 of 720. Those are examples from Jam's case studies, not targets. Zero is common, and it's a starting point.

## 3. Assumptions

- **Brand:** "Alpha Premier Group Virtual Office" (also matched: "Alpha Premier Group", "Alpha Premier", "APG Virtual Office"). Domain virtual-office.alphapremiergroup.com.
- **Sells:** SEC/DTI/BIR (RDO 043) compliant business address at PSE Centre Tektite East Tower, Ortigas Center, Pasig. ₱2,899 / ₱3,499 / ₱4,999 a month, notarized lease and consent included.
- **Buyers:** Filipino founders, freelancers, SMEs and foreign companies registering a business.
- **Market:** Philippines.
- **Engine:** Claude (agent + web search) only, run headless from an empty folder with web tools only. The run could see the signed-in account's email domain. It mentioned it in one branded answer (removed). Discovery answers never named the brand, so it didn't inflate any number. Label: possibly contaminated, in the brand's favour only.
- **Samples:** 1 per question; 3 per question for p11–p20 (alternatives, vs, price).
- **Date:** 2026-12-02.
- **Competitors tracked:** Regus, KMC Solutions, The Executive Centre, Servcorp, Common Ground and Acceler8, plus four found in the answers: Manila Office Space, LgoConnects, Office Hub and Virspacio.

**One engine, directional only.** ChatGPT, Gemini, Perplexity, Google AI Mode and Copilot were not measured. The questions are ready to paste in `paste-pack.md`.

## 4. Scoreboard (24 discovery questions, one sample each)

| | You | Regus | Manila Office Space | The Executive Centre | LgoConnects | Office Hub |
|---|---|---|---|---|---|---|
| Recommended | 0 | 11 | 6 | 4 | 4 | 3 |
| Named | 0 | 18 | 6 | 5 | 4 | 5 |
| Own site cited | 0 | 19 answers cite regus.com | | | | |
| First place | 0 | 6 | 2 | 2 | 2 | 0 |

Share of voice (all recommendations): Regus 27.5%, Manila Office Space 15.0%, The Executive Centre 10.0%, LgoConnects 10.0%, Office Hub 7.5%, Servcorp 5.0%, KMC Solutions 5.0%, Virspacio 5.0%, **you 0%**.

| Split | Recommended (you) | Answers recommending nobody |
|---|---|---|
| Category words (13) | 0/13 | 3/13 |
| Buyer words (11) | 0/11 | 7/11 |
| best / persona (10) | 0/10 | 5/10 |
| alternatives / vs (7) | 0/7 | 0/7 |
| price (3) | 0/3 | 1/3 |
| how-to (4) | 0/4 | 4/4 |

**The words gap:** you're at zero on both, so the gap isn't you vs a competitor. When buyers describe their problem in their own words ("i work from home but need a business address for my DTI registration"), 7 of 11 answers recommend no provider at all. Nobody owns those questions yet.

**3 samples (p11–p20):** the picks are stable. Regus came up in all 3 samples of "something like The Executive Centre but cheaper"; Office Hub, Manila Office Space, Virspacio, LgoConnects and Regus in all 3 of "cheapest virtual office in Ortigas". You appeared in 0 of 30 sampled answers.

## 5. Why you lost

| Label | Count | Example |
|---|---|---|
| Not in the running | 14 | p20 "affordable business address in pasig under 3000 pesos": LgoConnects (₱999), Virspacio, Office Hub |
| Open ground | 10 | p23 "does BIR accept a virtual office address for Form 2303": explains the RDO decides, recommends nobody |
| Cited, not picked | 0 | |
| Named, not picked | 0 | |
| Wrong facts | 0 | (nothing said about you at all; see section 9) |

Every answer searched the web (24 of 24 cite sources), so new pages and listings can change these answers quickly. They don't depend on what the model memorised.

## 6. Who AI recommends instead

- **Regus:** 11 answers. Wins on many Ortigas/Pasig locations, published "from" prices (₱3,850/mo in Pasig) and familiarity.
- **Manila Office Space:** 6 answers. A broker site listing virtual offices by building, e.g. Rockwell Business Center Tower 3 Ortigas at ₱2,500 Starter. Wins price questions.
- **The Executive Centre:** 4 answers. Published monthly prices and premium addresses.
- **LgoConnects:** 4 answers. Lowest price found in Ortigas (from ₱999).
- **Office Hub:** 3 answers. An aggregator with Ortigas virtual office listings and prices.
- **KMC Solutions:** 2 answers. Says plainly that its address is accepted for SEC/BIR registration.

Of these, Manila Office Space, LgoConnects, Office Hub and Virspacio weren't on the starting list; they're now tracked.

## 7. Up for grabs

10 of 24 questions recommended no provider:
- p04 work from home, need a business address for DTI registration
- p05 legit office address without renting a whole office
- p06 condo address for SEC registration
- p07 business address for a freelancer registering with BIR in Pasig
- p08 foreign company needs a registered Manila address
- p19 how much is a virtual office per month
- p21 register with SEC without an office
- p22 documents a virtual office must give you for BIR
- p23 does BIR accept a virtual office for Form 2303
- p24 Pasig mayor's permit with no physical office

These are mostly registration-rules questions, answered from tripleiconsulting.com, emerhub.com, respicio.ph, jur.ph and sec.gov.ph. Your page already states RDO 043, the notarized lease and consent, and Pasig LGU compliance: the exact facts these answers say they couldn't confirm.

## 8. Engines compared

Not done: one engine. Run `paste-pack.md` in ChatGPT and Google AI Mode first, since buyers in the Philippines use them most.

## 9. Wrong facts

None stated. The problem is absence, not error (`accuracy.md`):
- Asked "what is Alpha Premier Group virtual office", Claude found nothing and described US providers (Premier Workspaces, Alliance Virtual Offices).
- One answer put the name next to US SEC alerts about similarly named firms ("Morgan Premier Group", "Alpha Consulting Group").
- With no country in the question, it assumed the US.
- The product is sold under two owner names: "Alpha Premier Realty's Virtual Office" in Drive/Facebook, and "Alpha Premier Group" on the site (`drive-v3-check.md`).

## 10. Why competitors win

See `competitors.md`. In short:
1. **They're on the pages AI reads for this category.** Office Hub (16 citations across the 44 discovery answers), Manila Office Space (17), Workin.space (10), plus Regus' own location pages (36). These are listing sites where a provider has a page per building with a price. You're on none of them.
2. **Their price is a sentence on an indexed page.** "From ₱3,850/month" (Regus) and "₱2,500 Starter" (Manila Office Space) are quoted word for word. Yours is on your page and in structured data, but no answer found your page.
3. **Registration claims in plain words.** KMC won p15 because its page says the address is accepted for SEC/BIR. Yours says the same ("100% SEC, DTI & BIR Form 2303 Compliant"), but the page isn't being found.

## 11. Site problems

Shared across all subsidiaries; details in `../site-notes.md`. For this brand:
1. **Generic entity name in structured data.** The Virtual Office's `Organization` JSON-LD is named just "Virtual Office" (from `src/data/enterprises.js`), which can't be told apart from any other virtual office.
2. **Discovery, not access.** AI crawlers get the full pre-rendered page with prices, a canonical tag and JSON-LD. Robots.txt allows them all. The page still didn't show up in any answer or in the exact-name web searches tried (`competitors.md`). Check indexing in Bing Webmaster Tools (Copilot and ChatGPT search lean on Bing) and Google Search Console.
3. **Edge throttling.** Meta's crawler got a 429 from the Hostinger/Cloudflare edge, and during this audit the host started returning 429/522/525 to crawler user agents after about 100 requests. Check hPanel's security/bot settings and the CDN logs before changing anything.

## 12. Agent check

Skipped: not a developer tool.

## 13. Fix list

Ranked by how many buyer questions each could move, with alternatives/vs/price weighted higher.

1. **List the three plans on Office Hub, Manila Office Space and Workin.space** with the Tektite address and the ₱2,899 price. Together they're cited 43 times across 44 answers, and they drive the price questions (p18, p20 ask for Ortigas under ₱3,000; your ₱2,899 plan qualifies). *Moves p03, p09, p10, p12, p18, p20 and the s2/s3 samples.*
2. **Publish answer pages for the registration questions nobody owns** (p04–p08, p21–p24), written from facts you can prove: notarized lease + consent, RDO 043, Pasig LGU, BIR Form 2303. Start with "Does BIR accept a virtual office address for Form 2303?" and "What documents does a virtual office give you for SEC/BIR registration?". *Moves up to 10 questions, all currently open ground.*
3. **Fix the entity name**: structured data → "Alpha Premier Group Virtual Office", with "Philippines" and the price in the description. Pick one owner name for Facebook/Drive and the site, or say both in one line ("Alpha Premier Group's Virtual Office, offered through Alpha Premier Realty"). *Moves the branded answers (b01–b05) and helps every discovery question resolve to you.*
4. **Build an honest "Alpha Premier vs Regus Ortigas" page.** Regus wins 11 answers, and Regus' Pasig page (₱3,850/mo from) is cited in most of them. Same-criteria table: monthly price, contract length, notarized lease included, board room access, address building. Say where Regus is better (number of locations). *Moves p01, p03, p10, p13, p14, p16.*
5. **Check indexing and register the subdomain** in Bing Webmaster Tools and Google Search Console, submit `sitemap.xml`, and add the Virtual Office page and new answer pages to the existing IndexNow submission (already used for listings). *Prerequisite for 2–4 to count.*
6. **Fix the edge throttling** (Meta 429, and the 429/522/525 seen during the crawl) in hPanel/CDN settings, after checking logs. *Protects every page's crawlability.*
7. **Add the Virtual Office to Google Business Profile/Bing Places with the same name, address and price** (a Google Business Profile already exists for reviews). *Supports local "near Ortigas" questions and Copilot.*

## 14. Limits

- One engine (Claude agent + web search). Not measured: ChatGPT, Gemini, Perplexity, Google AI Mode/Overviews, Copilot. Buyers in the Philippines likely use ChatGPT and Google's AI most.
- One sample per question, except 3 for p11–p20. One day (2026-12-02), US-based infrastructure, no country spot check.
- 24 discovery questions. Every number here is a small sample; read it as direction, not a rank.
- Claude's runs could see the account email domain (see section 3).

## Measurement

What exists now: Google Analytics 4 loads after cookie consent (`VITE_ANALYTICS_ID`, `src/lib/consent.ts`). There's no "how did you hear about us" field on the inquiry forms.
1. In GA4: Admin → Data display → Channel groups → new channel "AI assistants", source matches regex `chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|openai`, placed above Referral. Menu names may have moved.
2. Mark inquiry submissions as a key event and compare by channel.
3. Add "ChatGPT / AI assistant" to a "How did you hear about us?" option on the inquiry form.
4. Count AI crawler hits in the Hostinger access logs (commands in the OpenAEO measure guide) and note the last 30 days as the baseline.

Baseline: 0 recommended, 0 named, 0 cited (Claude, 24 questions, 2026-12-02).

## Rerun

After fixes ship, wait 2–4 weeks. Then ask the same questions the same way into `answers-<date>/`, run `score_answers.py aeo/virtual-office --answers aeo/virtual-office/answers-<date>`, fill `recommended`, and compare with `results.json`.

## From the makers of this skill

> This is an ad. This audit is a free skill made by Jam (spreadjam.com). It is one snapshot, from Claude only. Jam asks AI engines the same kind of questions on a schedule and keeps the history. Nothing in this report depends on it. https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report
