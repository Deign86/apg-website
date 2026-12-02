# Virtual Office: live site vs Drive "2026 V3.0 NEW VIRTUAL OFFICE"

Checked 2026-12-02. Drive folder `2026 V3.0 NEW VIRTUAL OFFICE` (caption doc modified 2026-11-07, plan posters 1–7.png, `Virtual Office.mov`). Live source: `https://alphapremiergroup.com/api/services.php?category=virtual-office` (the database rows the page renders) and the page as crawlers receive it.

## Plans: match

| Plan | Drive v3.0 | Live site | Match |
|---|---|---|---|
| Premier Access | PHP 2,899 | ₱2,899 / mo | yes |
| Premier Prestige | PHP 3,499 | ₱3,499 / mo | yes |
| Alpha Premier | PHP 4,999 | ₱4,999 / mo | yes |
| Custom Solutions | "Tailored to your needs" | "Contact for Price", tailored | yes |

## Inclusions: match, line for line

- **Premier Access** (2.png): business address; shared coworking once a month; mail receiving and handling; company name on digital signage; complimentary internet (during coworking use); "Ideal for startups, freelancers & remote businesses". Live: same five lines and the same tagline.
- **Premier Prestige** (1.png): address; coworking once a month; mail handling; name on digital signage; complimentary internet; free water; admin printing (10 pages); board room once a month. Live: same eight lines.
- **Alpha Premier** (3, 4, 5, 7.png): address; front desk reception; mail receiving and handling; complimentary internet; free drinking water; admin printing (up to 10 pages a month); board room twice a month; CEO's office for contract signing. Live: same eight lines.

The fallback copy in `src/data/virtualOffice.js` (used only if the API fails) also matches, and its header already names this Drive folder as its source.

## Differences

1. **Who it's sold under.** Drive's caption says "Alpha Premier Realty's Virtual Office Solutions", and the posters are branded "Alpha Premier Realty and Construction Services". The website presents it as "Virtual Office … Part of Alpha Premier Group". Not wrong, but AI engines see two different owner names for the same product (Facebook posts use the Realty name). Pick one, or say both on the page ("Alpha Premier Group's Virtual Office, offered through Alpha Premier Realty").
2. **Inquiry contacts.** Drive routes inquiries to realty@alphapremiergroup.com and 0927-555-5803 / 0915-888-9482 / 0921-217-4555. The site shows the group contacts (0915 888 9482 / (02) 8 650 2540, contact@alphapremiergroup.com) and its inquiry form. 0915 888 9482 is common to both; the realty@ email and the 0927 and 0921 numbers are not on the Virtual Office page.
3. **Unused footer label.** `src/routes/virtual-office/components/Footer.tsx` calls the top plan "Alpha Premier Executive (₱4,999)". That component isn't imported anywhere, so it doesn't reach the live site.

## Not checked

- `6.png` returned no readable text (likely a photo).
- `Virtual Office.mov` has no usable transcript (music only).
