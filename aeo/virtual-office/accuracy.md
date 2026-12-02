# Branded accuracy check: Virtual Office

Claude (agent + web search), one sample per prompt, 2026-12-02. Prompts b01–b05 in `prompts.md`.

## Result: AI doesn't know the product exists

None of the 5 answers found Alpha Premier Group's virtual office. No answer stated a wrong price or feature; every one said it could find nothing, then answered with other companies.

| id | question | what the answer said | source it used |
|---|---|---|---|
| b01 | what is Alpha Premier Group virtual office | "couldn't find any information"; explained virtual offices in general | Wikipedia, alliancevirtualoffices.com, premierworkspaces.com (US) |
| b02 | how much does it cost | no price found; quoted US providers ($49–$300/mo) | alliancevirtualoffices.com, premierworkspaces.com, a Regus US page |
| b03 | does it include a notarized lease for SEC registration | no evidence; assumed the **US** SEC and USPS Form 1583; warned about similar-named firms on SEC (US) scam alerts | sec.gov alerts for "Morgan Premier Group" and "Alpha Consulting Group"; corpsignals.uk ("Alpha Premier Ltd", UK) |
| b04 | vs Regus Ortigas | nothing on Alpha Premier; full Regus price table (from ₱3,850/mo, Virtual Office Plus ₱6,250) | regus.com, office-hub.com |
| b05 | good for registering a startup in Pasig? | can't verify it exists; told the user to check SEC/DTI registries; suggested Regus, Spaces, Davinci | regus.com, spacesworks.com, davincivirtual.com, tripleiconsulting.com, emerhub.com |

## What's true (live site, 2026-12-02)

Premier Access ₱2,899/mo, Premier Prestige ₱3,499/mo, Alpha Premier ₱4,999/mo, Custom Solutions on request. Notarized commercial lease and consent form included with every plan. SEC, DTI, BIR RDO 043 and Pasig LGU compliant. Unit 3104C, PSE Centre Tektite East Tower, Exchange Road, Ortigas Center. (Matches the Drive v3.0 folder; see `drive-v3-check.md`.)

## Risks found

- **Name collisions.** With no page to anchor it, the AI matched the name to US/UK companies: Premier Workspaces, Alliance Virtual Offices, "Alpha Premier Ltd" (UK), and two firms on the US SEC's unregistered-entity alert list ("Morgan Premier Group", "Alpha Consulting Group"). b03 put Alpha Premier Group next to an SEC fraud warning. Not a false claim, but a bad association a buyer will see.
- **Country.** With no location in the question, the AI defaulted to the US. Pages that say "Philippines", "Ortigas" and "Pasig" next to the brand name in the first lines fix the anchor.
- **Owner name.** The product is sold as "Alpha Premier Realty's Virtual Office" on Facebook and in the Drive captions, and as "Alpha Premier Group" on the site (`drive-v3-check.md`). Two names make the entity harder to resolve.

## Note on this engine

The headless runs could see the signed-in account's email domain. b04 referred to it in one sentence, which was removed (noted in the file). Discovery answers never named the brand, so this didn't inflate any score.
