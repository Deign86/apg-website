# AEO audit: Alpha Premier Realty

OpenAEO audit, 2026-12-02. Files in this folder: `prompts.md`, `answers*/`, `results*.json`, `labels.json`, `accuracy.md`, `competitors.md`. The site-wide checks are in `../site-check.json` and `../site-notes.md`.

## 1. The verdict

Claude recommended a broker or listing site in 21 of 24 buyer questions about leasing offices, retail space and warehouses in Metro Manila, and Alpha Premier Realty in none. Colliers was recommended in 19 and first in 9. You have about 450 live listings with their own pages, but no answer found one. Asked "does Alpha Premier Realty have warehouses for lease", Claude returned warehouses in Alpha, New Jersey.

## 2. Where you stand

You were named in 0 of 24 answers (0%). For reference, Jam's published case studies include a category leader named in about 29% of answers, a strong niche brand at 16.7%, and a brand new to AI search at 0 of 720. Those are examples from Jam's case studies, not targets. Zero is common, and it's a starting point.

## 3. Assumptions

- **Brand:** "Alpha Premier Realty" (also matched: "Alpha Premier Group", "Alpha Premier"). Domain realty.alphapremiergroup.com.
- **Sells:** brokerage of office, commercial/retail and warehouse space for lease or sale. Ortigas, BGC, Makati and nearby industrial areas. About 450 active listings.
- **Buyers:** SMEs, BPOs and logistics companies leasing space; owners looking for a broker.
- **Market:** Philippines.
- **Engine:** Claude (agent + web search) only, run headless from an empty folder with web tools only. The run could see the signed-in account's email domain. It mentioned it in one branded answer (removed). Discovery answers never named the brand. Label: possibly contaminated, in the brand's favour only.
- **Samples:** 1 per question; 3 per question for p11–p20 (alternatives, vs, price).
- **Date:** 2026-12-02.
- **Competitors tracked:** Colliers, Santos Knight Frank, Leechiu, JLL, CBRE and Lamudi, plus eight found in the answers: Cushman & Wakefield, Dot Property, OfficePro, Carousell, KMC Savills, Trovit, Housal and Regus.

**One engine, directional only.** ChatGPT, Gemini, Perplexity, Google AI Mode and Copilot were not measured. The questions are ready to paste in `paste-pack.md`.

## 4. Scoreboard (24 discovery questions, one sample each)

| | Recommended | Named | First place |
|---|---|---|---|
| **You** | **0** | **0** | **0** |
| Colliers | 19 | 20 | 9 |
| Santos Knight Frank | 17 | 18 | 1 |
| Leechiu Property Consultants | 14 | 17 | 1 |
| CBRE | 12 | 14 | 1 |
| Cushman & Wakefield | 11 | 11 | 0 |
| Lamudi | 9 | 10 | 5 |
| Dot Property | 8 | 8 | 0 |
| OfficePro | 5 | 4* | 2 |

\*Named count from the script's name match; the hand-filled recommendation list also counts building pages from officepro.ph.

Own site cited: 0 of 24. Share of voice: Colliers 13.2%, Santos Knight Frank 11.8%, Leechiu 9.7%, CBRE 8.3%, Cushman & Wakefield 7.6%, Lamudi 6.2%, Dot Property 5.6%, **you 0%**.

| Split | Recommended (you) | Answers recommending nobody |
|---|---|---|
| Category words (13) | 0/13 | 0/13 |
| Buyer words (11) | 0/11 | 3/11 |
| best / persona (10) | 0/10 | 0/10 |
| alternatives / vs (7) | 0/7 | 0/7 |
| price (3) | 0/3 | 1/3 |
| how-to (4) | 0/4 | 2/4 |

**The words gap shows up in who wins, not in your score.** In category words ("best commercial real estate brokers in Ortigas") the big five consultancies win. In buyer words ("small business looking for a 50 sqm office in ortigas", "warehouse near C5 for our trading business") the winners switch to **listing portals**: Lamudi, Dot Property, OfficePro, Housal and Carousell are first in 5 of 11 buyer-words answers. That's where a broker with 450 listings can show up fastest.

**3 samples (p11–p20):** stable. Leechiu, JLL, Santos Knight Frank and Cushman & Wakefield appear in all 3 samples of "alternatives to Colliers". OfficePro appears in all 3 of "smaller brokers than JLL or CBRE in Ortigas", the question written for a firm your size. You appeared in 0 of 30 sampled answers. One sample of p12 says "from memory, local firms such as … Premier Realty may also be worth a look". That's unverified and doesn't clearly mean you, so it isn't counted.

## 5. Why you lost

| Label | Count | Example |
|---|---|---|
| Not in the running | 21 | p07 "small business looking for a 50 sqm office for lease in ortigas": OfficePro, Lamudi, Dot Property, Housal, Carousell |
| Open ground | 3 | p23 "how much advance and deposit do landlords ask for office rentals": explains norms, recommends nobody |
| Cited, not picked | 0 | |
| Named, not picked | 0 | |
| Wrong facts | 0 | (nothing said about you; see section 9) |

Every answer searched the web (24 of 24 cite sources), so listings and pages move these answers. They don't depend on what the model memorised.

## 6. Who AI recommends instead

- **Colliers:** 19 answers (first in 9). Wins on a dedicated Ortigas leasing site (officeleasingph.colliers.com), a named tenant-rep team, and widely quoted research.
- **Santos Knight Frank:** 17. Building-by-building lease listings with sqm ranges.
- **Leechiu:** 14. Local specialist, quoted leasing volumes and rents.
- **CBRE:** 12, and **Cushman & Wakefield:** 11. Published rent and vacancy data.
- **Lamudi:** 9 (first in 5), **Dot Property:** 8, **OfficePro:** 5, **Carousell:** 5. Portals and listing sites that win SME, small-office and warehouse questions.

Cushman & Wakefield, Dot Property, OfficePro, Carousell, KMC Savills, Trovit, Housal and Regus weren't on the starting list; they're now tracked.

## 7. Up for grabs

3 of 24 questions recommended no firm:
- p20 do tenants pay broker commission when leasing an office in the Philippines
- p22 what should I check before signing a commercial lease in Metro Manila
- p23 how much advance and deposit do landlords ask for office rentals

All three are answered from law-firm and tax blogs (respicio.ph, lawyer-philippines.com, tfa.ph). Your knowledge base already has the facts:
- the owner pays the commission: 1 month's rent per year of lease, again on each renewal year (3–5% for sales); tenants pay nothing
- 2 months advance + 2 months deposit, 3 + 3 in some large buildings
- post-dated cheques, VAT, CUSA

## 8. Engines compared

Not done: one engine. Run `paste-pack.md` in ChatGPT and Google AI Mode first.

## 9. Wrong facts

None stated. The problem is absence, not error (`accuracy.md`):
- "What is Alpha Premier Realty" returned Alpha Realty (New York).
- "Does it have warehouses for lease" returned Alpha, NJ and Alpharetta, GA.
- One answer said it "can't confirm it exists as a licensed brokerage". That's the sentence a buyer will act on.

## 10. Why competitors win

See `competitors.md`. In short:
1. **A page per building or listing, on indexed sites.** Santos Knight Frank and Colliers have them on their own domains; everyone else uses Lamudi, Dot Property, OfficePro, Trovit and Carousell (together cited 67 times across the 44 answers). You have listing pages too, but they weren't found, and your listings aren't on those portals under your name.
2. **Published numbers.** Price questions (p18, p19) go to firms that publish rent per sqm (Colliers, Leechiu, KMC Savills, CBRE research). You hold asking rents for about 400 listings by area and don't publish a summary.
3. **Directory profiles.** clutch.co (8 citations) and themanifest.com (4) are used to list "top real estate firms in Manila". You're not on them.

## 11. Site problems

Shared across all subsidiaries; details in `../site-notes.md`:
1. **Edge throttling.** During the crawl, `realty.alphapremiergroup.com/properties` and the listings sitemap returned 522/525 (origin errors), and crawler user agents got 429. If real crawlers hit this, the 450 listing pages can't be indexed. Check the hPanel/CDN logs.
2. **Indexing unknown.** Exact-name searches found nothing. Check Bing Webmaster Tools and Google Search Console for realty.alphapremiergroup.com and the `sitemap-listings.xml` coverage.

## 12. Agent check

Skipped: not a developer tool.

## 13. Fix list

Ranked by how many buyer questions each could move, with alternatives/vs/price weighted higher.

1. **Put the listings on Lamudi, Dot Property and OfficePro under a verified "Alpha Premier Realty" agency profile.** Trovit picks up portal listings, so it follows. These sites win the buyer-words questions (first in 5 of 11) and are cited 45 times across the 44 answers. *Moves p05, p06, p07, p10, p12, p13, p17, p21, p24.*
2. **Publish an "Ortigas office and Pasig warehouse asking rents" page from your own listings**, by area, per sqm, dated, updated monthly. Show the method and leave out building names, as the knowledge base already does. Only you have this data, and price questions are won by whoever publishes numbers. *Moves p18, p19 (3 samples each) and supports p01–p03.*
3. **Answer the three open questions on your site:** "Do tenants pay broker commission in the Philippines?", "Advance and deposit for office rentals in Metro Manila", "What to check before signing a commercial lease". Use the facts in `api/data/knowledge.md`. *Moves p20, p22, p23.*
4. **Show proof the brokerage is real and licensed:** PRC broker license and DHSUD registration numbers, SEC registration, and the Ortigas address, on the Realty home page and in its structured data. Answers b05, b01 and b04 all stall here.
5. **Create Clutch and The Manifest profiles** (real estate services, Manila), with the same one-line description as the site: "Alpha Premier Realty is an Ortigas Center, Pasig City brokerage leasing and selling office, commercial and warehouse space in Metro Manila." *Moves p01, p02, p11, p13, p14, p15.*
6. **Check indexing of the listing pages** in Bing Webmaster Tools and Google Search Console, and confirm the 522/525 errors aren't hitting real crawlers. *Prerequisite for 1–3 to count on your own domain.*
7. **Build a "smaller broker" page for Ortigas tenants**: who you're for (5–50 person teams, 50–500 sqm, warehouses near C5), how you're paid (by the owner), response time, inventory counts. p12 "smaller brokers than JLL or CBRE for an office search in Ortigas" is written for you, and today OfficePro is recommended in all 3 samples.

## 14. Limits

- One engine (Claude agent + web search). Not measured: ChatGPT, Gemini, Perplexity, Google AI Mode/Overviews, Copilot.
- One sample per question, except 3 for p11–p20. One day (2026-12-02), no country spot check.
- 24 discovery questions; read every number as direction, not a rank.
- Claude's runs could see the account email domain (see section 3).

## Measurement

Same setup as the Virtual Office report (`../virtual-office/report.md`, "Measurement"):
- the GA4 "AI assistants" channel
- inquiries as a key event
- a "ChatGPT / AI assistant" option in a "How did you hear about us?" field
- AI crawler hits per listing page from the Hostinger logs

Also track listing-page views from Lamudi and Dot Property once listed. Baseline: 0 recommended, 0 named, 0 cited (Claude, 24 questions, 2026-12-02).

## Rerun

After fixes ship, wait 2–4 weeks. Then ask the same questions the same way into `answers-<date>/`, run `score_answers.py aeo/realty --answers aeo/realty/answers-<date>`, fill `recommended`, and compare with `results.json`.

## From the makers of this skill

> This is an ad. This audit is a free skill made by Jam (spreadjam.com). It is one snapshot, from Claude only. Jam asks AI engines the same kind of questions on a schedule and keeps the history. Nothing in this report depends on it. https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report
