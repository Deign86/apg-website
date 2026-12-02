# Branded accuracy check: Alpha Premier Realty

Claude (agent + web search), one sample per prompt, 2026-12-02. Prompts b01–b05 in `prompts.md`.

## Result: AI doesn't know the brokerage exists

None of the 5 answers found Alpha Premier Realty. No wrong facts were stated about it; each answer said it found nothing and filled the gap with other companies.

| id | question | what the answer said | source it used |
|---|---|---|---|
| b01 | what is Alpha Premier Realty | "couldn't find a company called exactly…"; described **Alpha Realty (New York)** as the closest match | zoominfo.com, zillow.com, owler.com, nyrej.com, US state registries |
| b02 | how much commission does it charge | no figure; quoted US rates (5–6%, Help-U-Sell flat fees) | helpusell.com, listwithclever.com |
| b03 | does it have warehouses for lease | found warehouses in **Alpha, NJ** and **Alpharetta, GA**, said they're coincidental | loopnet.com, crexi.com, cityfeet.com |
| b04 | vs Colliers for office leasing in Ortigas | nothing on Alpha Premier Realty; detailed Colliers profile and market data | officeleasingph.colliers.com, mb.com.ph, bworldonline.com, officepro.ph |
| b05 | good for finding an office in Ortigas? | "can't confirm it exists as a licensed brokerage"; pointed to OfficePro and Colliers; similar names Alphaland, Alpha Real Estate Belize | officepro.ph, colliers, lamudi, jobstreet, trustpilot |

## What's true

Ortigas-based brokerage of Alpha Premier Group. About 195 office spaces and about 214 commercial spaces for lease, plus about 39 properties for sale (Oct 2026). Live listings with their own pages at realty.alphapremiergroup.com/properties. Commission is paid by the owner, never the tenant: 1 month's rent per year of lease, charged again for each renewal year, and typically 3–5% for sales (confirmed by the company, 2026-12-02). Facebook page "Alpha Premier Realty By: Alpha Premier Group of Companies", about 23K followers.

## Risks found

- **"Can't confirm it exists as a licensed brokerage"** (b05) is the line a buyer will act on. A visible PRC/DHSUD license number and company registration on the site and profiles would answer it.
- **Name collisions:** Alpha Realty (NY), Alphaland, Oriental Premier Realty, and Ortigas buildings named "Cyberscape Alpha" and "Alpha Aquare". Saying "Alpha Premier Realty, Ortigas Center, Pasig City, Philippines" together, everywhere, is what separates them.
- **The listings exist but aren't found.** About 450 listings with their own pages and a listings sitemap, yet b03 ("does it have warehouses for lease") found none. The pages either aren't indexed by the search engines these tools use or don't rank for the name.

## Note on this engine

The headless runs could see the signed-in account's email domain. b03 referred to it in one sentence, which was removed (noted in the file). Discovery answers never named the brand.
