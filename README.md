# orlandorentals.com

Landing page that funnels the exact-match domain **orlandorentals.com** into
[meetatrium.com](https://www.meetatrium.com). One static page, no build step,
no dependencies.

**Two audiences, one page; owners first.** The hero has two buttons: renters
go down to the listings (`#homes`), and owners go straight to
[meetatrium.com/free-rental-analysis](https://www.meetatrium.com/free-rental-analysis).
The `#owners` business-development section ("Own a rental? Get a free rental
analysis.") comes right after the hero, on white so it stands out, and its main
button goes to the same free-rental-analysis page. Owner CTAs carry
`utm_campaign=orlando_rentals_owners` so BD leads are separable from renter
traffic in analytics.

**Concept: "Full stop."** The domain is the headline. "We are" leads into
`ORLANDO RENTALS.`, set in Inter 800 and fitted to about half the width on
desktop (most of it on a phone). The red period is the page's brand device: it
lands once when the page opens and then stays put as the full stop of each
section title and of MEET ATRIUM. It no longer travels down the page while you
scroll (Trey, 11/25: the moving dot was distracting). The only other red marks
are the hand-drawn underlines under one key word or fact per section: **free**
in the owner heading and the live door count.

## Live data

The page reads two public feeds client-side.

`https://listings.meetatrium.com/listings.json` (our own listings feed,
CORS-open, refreshed every 30 min) gives:

- the live Greater-Orlando home count in the hero subhead, never hardcoded
- a marquee ticker of real addresses/rents pinned to the hero
- 12 real listing cards, each linking to its detail page on
  `listings.meetatrium.com`. **Featured homes lead**, marked "Featured" (Trey,
  11/25: the nicest homes first, exterior photos rather than floor plans, then
  everything else). The rest are soonest available, max 2 per community,
  interleaved.
- a freshness stamp from the feed's own Last-Modified header
  ("Listings as of h:mm ET")

`https://atriummanagement.ai/meetatrium/doors.json` (the Intranet's live door
counter, the number the master fact sheet uses) gives the exact door count in
the hero and the facts ledger. No count means the line is left out, never an
old number.

**Where Atrium manages is counted, not typed.** `assets/states.js` reads
`service_area` from `https://atriummanagement.ai/meetatrium/facts.json`, which
the Intranet counts off the Property Map: every state with at least 25 homes
(`website_llms.service_states` in atrium-intranet). Today that is Florida,
Virginia, Tennessee (the Nashville area) and Georgia, and a new state shows up
on this page by itself. It fills every `data-states` span (`="notes"` adds
"the Nashville area") and the `data-states-count` stat. The text typed in
those spans is the fact sheet's own fallback, kept if the sheet does not load,
and `tests/states.test.mjs` holds it equal to what the script writes.
Commercial management is the exception: the fact sheet keeps it at Florida and
Virginia, as people say it, so the page types that one.

If the listings feed fails the page degrades cleanly: count-free copy, ticker
hidden, grid falls back to the SEE-EVERY-HOME CTA.

**Featured homes come from the listings widget.** The picks are hand-chosen
in the listings repo (dariusking69/atrium-listings PR #17) and served at
`https://listings.meetatrium.com/featured.json`, the same file
meetatrium.com's listings widget uses (its map, where zooming narrows the
list like Zillow, lives there too). This page applies the widget's rule:

- a pick counts while it is still in `listings.json`, has a rent, and still
  leads with the photo that was picked (so a floor plan moved to the front
  never leads);
- with fewer than `min_live` live picks in the whole file, nothing is
  featured;
- then the Greater Orlando picks lead the grid in the file's order. The file
  covers the whole portfolio, so only some picks are in Orlando (9 of 22 on
  11/25).

If `featured.json` is missing or stale the grid is the plain sample. The rule
has a test: run `node --test` from the repo root.

## Facts

Every fact on the page must agree with the master fact sheet (Notion
3f89a61f32308151996ff713075afb62; Intranet PR #1415 serves it at
`/meetatrium/facts.json`) or with meetatrium.com. The page states no Google
rating or review count: the old "4.6 / 700+" did not match the fact sheet
(about 4.4 across 1,200+). `facts.json` is on production now (it carries the
rating, read from the review sync), so the rating could come back read live
from it, the way the door count and the states do.
Inc. 5000 and "Best Place to Work nine years running" are as stated on
meetatrium.com.

## Brand

Atrium public brand spec: monochrome (#121212 / #424245 / #E6E6E6 / #F5F5F7 /
#FFF) + red #F13D3D accent only; Inter display + Open Sans body; ALL-CAPS
wide-tracked labels; 4px-radius CTAs. Logos are the real 2025 files in
`assets/` (`Logo_Management-neg.svg` on dark, `Logo_Management.svg` on light),
never redrawn. No emoji; SVG icons only. `prefers-reduced-motion` disables all
motion. `assets/og.png` (the link-preview image) states no numbers, so it
never goes stale.

All outbound links carry
`utm_source=orlandorentals.com&utm_medium=referral&utm_campaign=orlando_rentals_landing`
(or `orlando_rentals_owners` on owner links).

**The P.S.** A one-line joke under the footer says an AI helped build the
site: "Yes, we slopped this site together with AI. The homes we still manage
the old-fashioned way." (Alex, 11/25: funny, not a disclaimer; Alex picked this
line.)

## V2 (experiment)

`v2/index.html` is a second take on the same page, made to compare against the
live one at `/v2/` (it is `noindex` and shares `assets/` and the same live
feeds). It keeps the brand and every fact; what changes is the layout:

- a light page where real home photos carry the colour, with a live featured
  home in the hero and the owners section as the one black band;
- every Greater Orlando home browsable on the page, not 12: a price list by
  size (how many homes, lowest rent) that is also the size filter, plus type,
  area, max rent and sort;
- the facts as one sentence in the owners section instead of a ledger, and one
  piece of motion (the full stop landing).

Its filter and ordering rules have tests (`tests/v2_browse.test.mjs`). The
default order fixes a gap in the live page's sample: scattered houses all carry
the community "Atrium Management Company", so the live page's two-per-community
cap lets only two houses in.

## Hosting

GitHub Pages (this repo, `main`, root), custom domain via `CNAME`. Preview
before the domain is live: https://dariusking69.github.io/orlandorentals/

DNS at the registrar (GoDaddy, `domaincontrol.com`):

- `A` records for the apex `orlandorentals.com` → GitHub Pages IPs
  (185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153)
- `CNAME` for `www` → `dariusking69.github.io`

As of 2026-11-25 the apex has only the first A record and `www` points at the
apex. GitHub answers 404 for the domain because the repo doesn't claim it yet.

Order: registrar DNS first, then set the custom domain in the repo (Settings →
Pages → Custom domain `orlandorentals.com`, or commit the `CNAME` file that is
gitignored until then), then tick **Enforce HTTPS** once GitHub has issued the
certificate.

`shot.html` (gitignored) is a local screenshot harness for headless Chrome.
