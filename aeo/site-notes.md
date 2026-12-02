# Site checks: all of alphapremiergroup.com (Step 6)

Script output: `site-check.json` (crawl of 40 pages from the sitemaps), 2026-12-02. Applies to the apex and every enterprise subdomain (they share one docroot).

## What's fine (checked by hand)

- **AI crawlers get full HTML.** Most of the script's warnings ("58 characters of text", "no canonical", "no JSON-LD") come from its browser user agent, which gets the SPA shell. Fetched as OAI-SearchBot, ClaudeBot and PerplexityBot, the home page returned 6,399 characters of text and the Virtual Office page 7,508, each with a canonical tag and JSON-LD. Blog articles came back the same way. `.htaccess` serves pre-rendered HTML to GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, Googlebot, Bingbot, DuckAssistBot, MistralAI-User, Amazonbot, Applebot and others.
- **robots.txt** blocks no AI crawler.
- **llms.txt** present (47 lines), lists every enterprise, VO prices, and the sitemaps.
- **Sitemaps:** 4 sitemaps, 1,752 URLs, 1,704 with honest last-modified dates (154 distinct dates, newest today).
- **VO prices** are in structured data (`Offer`, PHP, per month) and in the page text.

## Problems, worst first

1. **Throttling at the edge.** Meta-ExternalAgent got 429 from the Hostinger/Cloudflare edge (not from `.htaccess`). After about 100 requests in this audit, the host also returned 429 to a GPTBot user agent and 522/525 (origin errors) on `realty.alphapremiergroup.com/properties` and the sitemaps. A real crawler fetching 1,752 URLs could hit the same limits. Caveat: these tests fake the user agent from one IP; CDNs treat real, IP-verified bots differently. Check hPanel's security/bot-protection settings and the CDN's firewall events for verified-bot blocks before changing anything.
2. **Generic entity name.** The Virtual Office's JSON-LD `name` is "Virtual Office" (`ENTERPRISES` in `src/data/enterprises.js` feeds `enterpriseJsonLd()` in `src/components/Seo.tsx`).
3. **Soft 404s.** A path that doesn't exist (e.g. `/pricing`) returns 200 with the app shell for browsers. Search engines can treat these as thin duplicate pages. Low priority.
4. **Meta's crawler isn't on the pre-render list** in `.htaccess` (`meta-externalagent`). Moot while the edge returns 429 to it.

## Manual checks for you (the script can't do these)

- **Bing Webmaster Tools:** verify alphapremiergroup.com and each subdomain you care about (virtual-office., realty.), submit `sitemap.xml`, and check the index count and crawl errors. Copilot answers from Bing's index, and ChatGPT search leans on it.
- **Google Search Console:** same for Google (AI Overviews and AI Mode start from Google's index). Check that the Virtual Office page and Realty's /properties pages are indexed.
- **Server logs:** count AI crawler hits per page over the last 30 days (commands in the OpenAEO measure guide) as the baseline.
- **Dead pages AI cites:** none; no answer cited our domain.
