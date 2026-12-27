# Still Waters — A Quiet Place of Faith

A peaceful, contemplative Christian website. Everything is static HTML, CSS, and JavaScript — no build step, no server, nothing to install.

## What's inside

| Tab | What it does |
|---|---|
| **Sanctuary** | A still lake at the visitor's own hour (dawn, day, dusk or night) with the heading reflected in it, then today's verse and miracle and the ways into each section. |
| **365 Miracles** | A miracle for every day of the year, with search and era filters. Today's miracle is featured automatically. |
| **Daily Verse** | 365 Bible verses (KJV) with teaching reflections. Reveal-the-reflection flow, yesterday/tomorrow, surprise me, search, and saved verses. |
| **Holy Sites** | 18 holy sites with photographs and full explanations, filterable by region, plus the Pilgrim Quiz. |
| **Rosary** | A guided 21-step pray-along with tappable beads, all four sets of Mysteries (Joyful, Sorrowful, Glorious, Luminous), English and Latin prayers, the Fifteen Promises, the Fatima prayers, and the 54-Day Novena. |
| **Three Hail Marys** | The devotion explained, the daily novena prayers, and three candles to light as you pray. |
| **Talks** | Curated videos in two shelves — Christianity Talks and Self-Improvement Talks. |
| **Prayers** | A list of prayers to recite: the Rosary, the Three Hail Marys, and twelve more. Each visitor can add prayers of their own and remove any they don't need. A new prayer ends with one Our Father, three Hail Marys and one Glory Be automatically, each with an intention that can be changed. Prayers people write are translated automatically when the site is read in another language. |
| **Calendar** | A month calendar for marking which prayers were recited each day. With an account (see below), the list and calendar sync across devices. |

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example, `still-waters`).
2. Upload **everything in this folder** to the repository root, keeping the folder structure (`css/`, `fonts/`, `images/`, `js/`, `translate/`, `index.html`, `.nojekyll`).
   - In the browser: **Add file → Upload files**, drag the contents in, then commit.
   - Or with git:
     ```
     git init
     git add .
     git commit -m "Still Waters"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/still-waters.git
     git push -u origin main
     ```
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, branch **main**, folder **/(root)**. Save.
4. About a minute later the site is live at `https://YOUR-USERNAME.github.io/still-waters/`.

All paths are relative, so the site works from any repository name or subfolder.

## Accounts and sync

The Prayers and Calendar tabs save in each visitor's browser by default. To let people sign in and see their list and calendar on every device, follow [`FIREBASE-SETUP.md`](FIREBASE-SETUP.md) (about ten minutes, free plan). The code for both tabs is in `js/prayers/`; the built-in prayers are in `js/prayers/prayers-data.js`. The closing prayers added to new prayers are in `js/prayers/closing.js`.

## Translating people's own prayers

A prayer written in one language is translated when its writer opens the site in another. The translation is kept with the prayer, can be corrected, and is made again when the original is edited. It happens on the visitor's device, using the files in [`translate/`](translate/README.md): a one-time download of about 16 MB for Indonesian and 28 MB for Dutch, only when someone has a prayer to translate. The code is in `js/prayers/translate.js`.

## Adding your own content

Each section's content lives in its own file under `js/`. Edit the file, commit, and the page updates itself — you never need to touch the HTML or CSS.

### Add a video — `js/videos-data.js`

1. Get the video's **ID**: the 11 characters after `v=` or after `youtu.be/`, stopping at any `?`.
   `https://youtu.be/7NnY1kp3OSE?si=abc` → the ID is `7NnY1kp3OSE`
2. Copy an existing line and paste it into either the `christian` or `selfimprovement` list. The order in the file is the order on the page.
   ```js
   { id: "XXXXXXXXXXX", title: "My New Talk", speaker: "Speaker Name", note: "" },
   ```
3. Commit. The thumbnail and player appear automatically.

The file has these same instructions written at the top of it.

### The other content files

- `js/devotional-data.js` — daily verses: `{ day, ref, verse, reflection, theme }`
- `js/miracles-data.js` — miracles: `{ day, title, era, happened, reflection }`
- `js/sites-data.js` — holy sites: `{ num, name, location, region, body, image }`
- `js/rosary-data.js` — Rosary prayers, the four sets of Mysteries, the promises, and the Three Hail Marys texts

Site photographs live in `images/`, with light copies in `images/small/` that the pages actually show. To swap one out, add the new file to `images/` and point that site's `image` field at it; the page uses the original until you add a small `.webp` copy with the same name.

## Design notes

The site is a lake. The home page shows it (`js/water.js`): moving the pointer stirs the water, and when you are still the reflection clears. To preview an hour, add `?hour=dawn`, `day`, `dusk` or `night` to the address. Every other page is the shore: pale, open and quiet.

Gold is only used for something lit or prayed: the sun, a candle, a bead, a day on the calendar. All colours are at the top of `css/style.css`.

Cardo (headings, verses, prayers) and Alegreya Sans (everything else) are stored in `fonts/` with their licences. Motion is slow and stops for anyone who has reduced motion turned on.
