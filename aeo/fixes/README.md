# AEO fixes

Drafted from the "Up for grabs" questions in `../virtual-office/report.md` and `../realty/report.md`: questions where Claude recommended no provider at all.

| File | Brand | Question it answers | Should move |
|---|---|---|---|
| `01-vo-bir-form-2303.md` | Virtual Office | Does BIR accept a virtual office address for Form 2303? | p23, p07, p22 |
| `02-vo-registration-documents.md` | Virtual Office | What documents does a virtual office give you for SEC/DTI/BIR? | p22, p04, p05, p08 |
| `03-vo-sec-registration-without-office.md` | Virtual Office | How do I register with the SEC without an office? | p21, p06, p08, p04 |
| `04-realty-broker-commission.md` | Alpha Premier Realty | Do tenants pay broker commission? | p20 (3 of 3 samples open) |
| `05-realty-advance-and-deposit.md` | Alpha Premier Realty | How much advance and deposit for office rentals? | p23 |

## Publishing

1. Read the **"Confirm before publishing"** list at the top of each file and fix anything that isn't true. 04 can't go out until you confirm tenants pay no commission.
2. In /admin → Blogs, create a post with the fields in the table at the top of the file.
3. Paste everything **below** the "Article body (paste from here)" heading into the content box. The editor understands `##` headings, `- ` bullets and `**bold**`. It doesn't support links, so sources are plain text.
4. Publish. The post gets its own page at `/blogs/<slug>` and appears in `sitemap-blogs.xml`.
5. Add the date to `shipped.md`, so the rerun can compare before and after.

## Review checklist (run on every draft)

- [x] Every fact checked against the live site, `api/data/knowledge.md` or the cited source; open items are in each file's confirm list
- [x] No invented numbers, customers, quotes or results
- [x] The first two sentences answer the question
- [x] No claims about competitors
- [x] Prices are text
- [x] One question per article
