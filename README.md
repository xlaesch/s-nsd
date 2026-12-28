# Sommes-nous seules dans l’univers ? / Musicals!

A bilingual website for Miyu Distribution’s six-film animated musical programme, built with React, TypeScript and Vite. The Miyu-style programme header and clean catalogue frame retain the supplied campaign poster, Cooper Black titles, Scatterplot secondary text and Inter body text. Both language-specific programme trailers and all six short-film videos play at their original resolution.

## Run and build

```sh
npm install
npm run dev
npm run build
npm run preview
```

Development serves at `http://localhost:5173/`. The default production build and preview retain `/s-nsd/` for GitHub project Pages. The Pages workflow reads the configured site path with `actions/configure-pages` and passes it as `PAGES_BASE_PATH`; the current custom domain, `sommes-nous-seules.miyu.fr`, uses `/`. To preview that configuration locally, use `PAGES_BASE_PATH=/ npm run build` and `PAGES_BASE_PATH=/ npm run preview`. The build generates entrypoints for all film and page routes, plus legacy routes and the 404 fallback.

## Email applications

The organiser form emails **stagiaire.diffusion@miyu.fr** through free FormSubmit. It requests organisation, contact email, venue, city, one or more proposed dates without an opening-date cutoff, and an optional message. It uses FormSubmit’s AJAX endpoint, table template, contextual subject, Reply-To and hidden honeypot. It retains input on failure and provides a mailto alternative labelled “écrivez-nous” in French and “email us” in English. All visible contact links use these translated labels rather than showing the recipient’s address. Multiple dates are validated, deduplicated and included together in the email; the date-rule tests are pure functions and do not interact with the form or service. Applications do not automatically publish a screening.

The first genuine submission may trigger FormSubmit’s recipient activation email. The recipient must confirm it for delivery. No form submission, integration test or activation request was made. Browser QA blocks `https://formsubmit.co/**` and never exercises the form. Service acceptance alone does not prove inbox delivery. On 15 October the user reported an unconfirmed-submission error; the screenshot does not distinguish a network failure from a service rejection. Recipient activation and successful inbox delivery remain unverified. See [FormSubmit documentation](https://formsubmit.co/documentation) and [activation help](https://formsubmit.co/help).

## Content and assets

- `src/data.ts`: bilingual film metadata, each film’s supplied teaser/trailer, the VF and VENG programme trailers selected by interface language, the French map cities, and the published `confirmedScreenings` list.
- `src/main.tsx`: pages, transparent navigation, geographic screening filters, native video players and the email form. “La Fée des Roberts” translates to “The Boob Fairy”; the English programme title is “Musicals!”. Company copy preserves “Miyu Distribution”.
- `src/miyu-extension.css`: Miyu-inspired uppercase programme navigation, larger supplied logo, black/white page frame, three-column film catalogue and responsive text menu. The poster artwork, campaign colours, Cooper Black and Scatterplot remain. Film cards and film-page posters use uniform 16:9 framing; stored stills and video files retain their source dimensions.
- `src/banner-update.css`: V4 banner-inspired lower-left title block, a shared margin for logo/title/body text, and responsive framing that keeps the character’s eyes clear. The favicon is a ringed planet in the campaign palette.
- `src/october-update.css`: campaign branding, actual font families, supplied yellow `#ffed00`, company profiles and responsive title composition. Existing campaign title sizes retain the approximately 5% reduction; the homepage lines additionally fit Cooper Black’s wider letterforms.
- `src/campaign.css` and `src/art-direction.css`: shared campaign layout and responsive gallery; the October stylesheet overrides earlier typography.
- `public/images/campaign-still.jpg`: supplied original still, copied unchanged. CSS provides responsive framing without filtering, recolouring or editing the source image.
- `public/images/brand/`: supplied MIYU black and white logos without “distribution”; the black version is the transparent PNG supplied on 15 October. `public/images/vivement-lundi-black.svg` is converted from the supplied `Logo VL noir.eps`, preserving its black lettering and red mark. The About page places both black logos directly on the page background.
- `public/videos/`: the VF and VENG V4 programme trailers supplied on 22 October and all six short-film videos, served at the original supplied resolution, with audio and fast-start metadata. Jeanne & Jean Jean remains 3840×2160 (4K); The Boob Fairy remains 2048×1152; 2:LOVE remains 1998×1080. All other supplied clips are 1920×1080.
- `public/downloads/`: the original French and English posters supplied on 19 October, copied unchanged as 3508 × 4961 PNGs for press downloads.
- `design-reference/`: earlier poster references, title graphics and Vivement Lundi! EPS.
- `src/geography.ts`: Natural Earth France outline projected with Lambert conformal conic; city targets share the visible map’s coordinates and zoom transform.

Cooper Black and Scatterplot load actual webfont files through the supplied Adobe kit `https://use.typekit.net/ubh7atw.css`, as specified in the Drive font reference. They are Adobe-hosted rather than redistributed locally. Inter and its OFL licence are local. The Adobe kit owner must retain the kit and its permitted domains; offline visitors receive fallback fonts. See `ASSETS.md` for provenance.

The homepage uses `programme-trailer-vf.mp4` in French and `programme-trailer-veng.mp4` in English; changing language selects the corresponding supplied V4 trailer. The homepage trailer starts muted on arrival. Clicking the video or the trailer button opens fullscreen, where playback controls are available. Film cards open their pages and start the supplied teaser with sound. Direct film-page visits show a large play button; if a browser blocks autoplay, that button remains available. Native controls retain pause, seeking and fullscreen. The homepage header keeps MIYU; all inner pages show a translated “Sommes-nous seules dans l’univers ?” / “Are we alone in the universe?” homepage link. The header has no gallery/distribution/production links. The programme introduction uses the supplied French and English campaign copy. The press page provides the original French and English poster PNGs as downloads, without an inline poster image or description below its page title. The organiser page includes the original French and English workshop sheets as language-specific DOCX downloads. Who Are We includes the two supplied company biographies and logos, with links to both company websites and without a film image. Its French title keeps the question mark with the last word. Private screening URLs/passwords from reference documents are not shipped.

## Screening data

The screenings page groups bookings into France and International. Add future confirmed bookings to `confirmedScreenings` in `src/data.ts` with their venue, street address, local date and a venue link. Include the local time once confirmed. International listings specify a translated country and appear in the filters alongside French cities. The map shows French cities with published screenings. After their local calendar date, screenings move automatically into a collapsed “Past screenings” list below the upcoming ones. It opens by itself when a filter or map city matches only past screenings. The application no longer loads the old `s-nsd-demo-v1` localStorage data, so previously saved sample events cannot reappear. Only the language preference persists; organiser submissions do not automatically publish screenings or save applicant contact details locally.

## Verification

```sh
npm test
npm run test:browser
npm run test:videos
```

Start development before browser checks. Chromium defaults to `/usr/bin/chromium`; override `CHROMIUM_PATH` or `TEST_URL` if needed. QA covers actual font loading, video metadata, bilingual navigation and film titles, all page routes, homepage autoplay and fullscreen, city projection and zoom alignment, confirmed bookings across city and date filters, original poster and workshop downloads, mobile menu, 16:9 film images and horizontal overflow at 1440/768/390/320px in both languages. The browser uses the inherited HTTPS proxy when present, with local preview bypass only. Screenshots are in ignored `.qa/`. Every browser context blocks FormSubmit; no form submission occurs.

The video check verifies original pixel dimensions, duration and seeking for both programme trailers and all six film teasers. It also checks muted homepage autoplay and fullscreen in both languages on desktop and mobile, and click-to-play with sound for film teasers. It requires user activation and does not invoke playback programmatically. Run against the deployed site with `TEST_URL=https://xlaesch.github.io/s-nsd npm run test:videos`. These are promotional videos; complete short films are not included.

## Hosting

- [GitHub repository](https://github.com/xlaesch/s-nsd) and [GitHub Pages](https://xlaesch.github.io/s-nsd/): the existing workflow deploys `dist/` after pushes to `main` using `npm run build` and the configured Pages base path. The project URL currently redirects to [sommes-nous-seules.miyu.fr](http://sommes-nous-seules.miyu.fr/).

GitHub Pages is the production publication. ChatGPT Sites is no longer maintained or deployed by this project.
