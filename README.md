# Nativski Academy, static website

Published 7 December 2026 at **https://nativski.pro/**. The repository history was reset on the same day to remove an old bot token; later content changes are normal commits.

The site is live. The fixes below are still required after launch.

Russian-language website for **nativski.pro**: English lessons with native speakers. Static HTML, CSS and JavaScript, no build step, ready for GitHub Pages.

## Preview

From this folder:

```sh
python -m http.server 4173
```

Open `http://127.0.0.1:4173/`. Use a domain root, not a subfolder: internal links start with `/`.

## Pages

| Page | Path | Purpose |
| --- | --- | --- |
| Home | `/` | Offer, trial lesson, programs, prices, FAQ |
| Programs | `/programs/` | Hub for the three programs |
| Speaking | `/speaking/` | Conversational English |
| IELTS | `/ielts/` | IELTS, TOEFL, GRE preparation |
| Business English | `/business-english/` | Work and IT English |
| Teachers | `/teachers/` | Selection standards |
| Prices | `/prices/` | Prices, packages, payment, refund |
| About | `/about/` | Approach and principles |
| Contacts | `/contacts/` | Telegram, email, form, legal details |
| Privacy | `/privacy/` | Personal data policy |
| Journal | `/blog/` | Three SEO articles |
| 404 | `/404.html` | Custom not-found page |

## Fixes still required after launch

1. **Revoke the Telegram bot token.** The old page is no longer served, but the token remains in public Git history and may still be valid. Ask BotFather for `/revoke` today.
2. **Fill the legal details.** The live `contacts/` and `privacy/` pages still show placeholders in square brackets: ИП/ООО, ИНН, ОГРНИП, address. Replace them and have the policy reviewed.
3. **Form delivery.** The form posts to the Cloudflare Worker `https://nativski-lead-relay.sheida-hb1995.workers.dev/`, which sends the lead to Telegram. The bot token is stored as a Worker secret, never in the site. The success screen is the original “Заявка отправлена”. If you redeploy the Worker, keep the same URL or update `site-config.js` and both form `action` attributes. If you later add an automatic backend, replace the submit handler in `app.js`.
4. **Add analytics IDs.** Edit `site-config.js`: `metricaId` (Yandex Metrica counter) and `ga4Id` (GA4 measurement ID). Leave empty to keep analytics off. The consent banner appears only when an ID exists and analytics loads only after **Разрешить**.
5. **Confirm claims.** Keep only what the school can prove: CELTA/DELTA/TEFL certificates, 12-hour reschedule, 09:00-21:00 MSK support, package prices. Ratings, review counts, "100% native" and score guarantees were removed on purpose.
6. **Replace the hero photo.** `assets/img/hero-study.jpg` is the existing stock/AI image. Replace it with a real photo of a lesson or teacher (with permission), keeping the 5:6 crop. Update the AVIF/WebP files or regenerate with `tools` outside this folder.
7. **Verify search consoles.** The Yandex and Google verification meta tags from the old site are kept. Confirm the properties still work in Yandex Webmaster and Google Search Console.

## Updating the live site

The repository is `singingcloudproject/nativski`, branch `main`, custom domain `nativski.pro`. Every push to `main` rebuilds GitHub Pages.

1. Copy every file in this folder to the repository root, keeping `CNAME` and `.nojekyll`.
2. Remove the old `index.html` automation and the old `nativski-cis-redesign.zip` from the repository root.
3. Commit and push. GitHub Pages builds from `main` and serves the custom domain.
4. Check `https://nativski.pro/`, `/ielts/`, `/contacts/`, `/404.html`, `/sitemap.xml`, `/robots.txt`.
5. In GitHub, confirm Pages shows the custom domain and HTTPS certificate.

## SEO files

- `sitemap.xml`: 14 indexable URLs; update `lastmod` when pages change.
- `robots.txt`: allows crawling, blocks the 404 page and UTM URLs; Yandex `Clean-param`.
- `5deeb0729b65db6adc1b0893486515f0.txt`: IndexNow key for Yandex, Bing and other IndexNow engines.
- JSON-LD on every page: Organization, WebSite, Breadcrumbs, plus page-specific Course, FAQ, Article, Offer, ContactPage.
- Open Graph and Twitter card image: `assets/img/og-cover.jpg` (1200x630).

### IndexNow ping after deployment

```sh
curl "https://api.indexnow.org/indexnow?url=https://nativski.pro/&key=5deeb0729b65db6adc1b0893486515f0"
curl "https://yandex.com/indexnow?url=https://nativski.pro/&key=5deeb0729b65db6adc1b0893486515f0"
```

IndexNow is supported by Yandex, Bing, Seznam, Naver, Yep, Internet Archive and Amazonbot. Google does not use IndexNow: submit the sitemap in Search Console. Yandex accepts IndexNow and still reads the sitemap in Webmaster.

## Design notes

Editorial direction: warm paper, forest green, lime accent, Lora display and Manrope text. The trial map (0:00, 0:07, 0:20) is the visual signature. Fonts are self-hosted (SIL Open Font License): `assets/fonts/` contains Lora and Manrope woff2 files. No external font or CSS CDN is used, so there are no third-party requests before consent.

The stylesheet starts with the Hallmark stamp and tokens. Colors and spacing live in `:root`; change them there rather than in components.

## Tests run

- Lighthouse mobile: Performance 100 (99-100 across runs), Accessibility 100, Best Practices 100, SEO 100; LCP 1.6 s, CLS 0; 199 KiB.
- Lighthouse desktop: 100 / 100 / 100 / 100.
- axe-core WCAG 2.1 AA: 0 violations on 15 templates.
- Layout 320 to 1920 px: no horizontal overflow.
- Internal links: 14 unique, all 200.
- Dialog, form success, mobile menu and Escape handling tested.
- HTML: one H1 per page, unique IDs, valid JSON-LD, canonical and description on every page.



