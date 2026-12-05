# Locked In Super Edits: portfolio site

A plain static site: HTML, CSS and a little JavaScript. No framework, no database, no build step, nothing to pay for.

```
index.html          page layout and copy
css/site.css        all styling (colors from your brand kit are at the top)
js/content.js       ← YOUR FILE: clips, contact info, socials, preview/public mode
js/site.js          behaviour (you shouldn't need to touch it)
js/motion.js        skate intro, section loaders, nav loading screen, scroll reveals (delete it and the site still works)
fonts/              Anton + Archivo, self-hosted
img/                web copies of your brand kit: logo, mascot, backgrounds, tape, divider, reel badge, portfolio frames
stickers/           the seven kit stickers
media/              web-ready videos
media/posters/      one still image per video
favicon.ico, favicon-32.png, apple-touch-icon.png, icon-192.png, og-image.png
```

To preview it on your computer, open `index.html` in a browser. If videos won't play from a double-clicked file, run a tiny local server from this folder instead:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000.

---

## 1. Add your videos

**Keep your originals somewhere else, untouched.** Only web copies go in `media/`.

### Make a web copy (only if your export isn't already a small H.264 MP4)

With [ffmpeg](https://ffmpeg.org) installed:

```
ffmpeg -i ORIGINAL.mov -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p \
  -c:a copy -movflags +faststart media/barber-fade.mp4
```

`-c:a copy` keeps your audio exactly as it is (use `-c:a aac -b:a 192k` instead if ffmpeg complains about the audio). The edit stays the same. It only re-compresses the file so it streams fast on phones. Aim for under about 15 MB per 15-second clip. If a clip is already an H.264 MP4 under about 20 MB, just copy it in.

### Make a poster image (the still that shows before someone hits play)

```
ffmpeg -ss 1 -i media/barber-fade.mp4 -frames:v 1 -vf "scale=960:-2" media/posters/barber-fade.webp
```

Change `-ss 1` to the second you want, for example `-ss 3.5`. Keep posters under about 150 KB. (JPG works too.)

### Add it to `js/content.js`

Fill in a block in `clips` (or copy one):

```js
{
  id: "barber-fade",
  title: "Fade transformation",
  category: "Barbers & Local Shops",
  label: "Portfolio sample",          // or "Concept edit". Use "Client work" only for confirmed paid work.
  did: ["Pacing", "Sound design"],    // only what you actually did on THIS clip
  src: "media/barber-fade.mp4",
  poster: "media/posters/barber-fade.jpg",
  aspect: "9:16",                     // "16:9", "1:1", "4:5"… match the real file
  cleared: true                       // only once the footage AND music are OK to show publicly
}
```

* **Frames**: each clip is placed inside the matching printed portfolio frame from your kit (landscape, portrait or square) based on `aspect`. You don't need to do anything.
* **Order**: clips show in the order you list them, so put the strongest one first.
* **Hero**: set `heroClip: "barber-fade"` to feature a clip at the top. Pick one that reads well on a phone. Leave it as `""` to keep the timeline graphic.
* **Filters**: these appear on their own once you have 6 or more clips across 2 or more categories. Empty categories never show.
* **Big files / video host**: if a clip is too heavy for static hosting, put the MP4 on a host and paste its full `https://…mp4` link as `src`. YouTube and Vimeo links also work. They load as an embedded player once someone hits play. Don't use Google Drive share links.

To remove a clip, delete its block. Placeholder blocks without a `src` show up as striped "Clip needed" cards in preview mode and are always hidden in public mode.

---

## 2. Set up contact

Everything lives in the `contact` block of `js/content.js`. The site picks one of these:

| What you set | What visitors see |
|---|---|
| `formEndpoint` + `endpointTested: true` | The real inquiry form (name, shop, reply email, what to feature, optional link) |
| `email` + `emailConfirmed: true` (no tested form) | An "Email me about a preview" button that opens their email app, with the address also shown as text |
| Nothing | Public view: "Inquiries are opening soon." Preview view: a flagged notice plus a switched-off form for checking the layout |

**Free form option (Formspree):** make a free account at formspree.io, create a form, and copy its URL (`https://formspree.io/f/xxxxxxx`) into `formEndpoint`. Deploy the site, send yourself a test inquiry, and confirm it arrives. Then set `endpointTested: true`. The form already includes a hidden `_gotcha` spam trap that Formspree understands.

Use a business inquiry address, not your personal Gmail. The site never shows a phone number or home address.

---

## 3. Socials

Fill in `url` for any of `Instagram`, `TikTok` or `YouTube` in `socials`. Empty ones stay hidden. You can add more blocks in the same format.

---

## 4. Go public

1. In `js/content.js`, change `mode: "preview"` to `mode: "public"`. This removes the yellow preview bar, placeholder cards and anything with `cleared: false`.
2. Deploy (see below).
3. Once you know your web address, open `index.html` and change `og:image` to the full address, for example `https://yourdomain.com/og-image.png`. Add `<meta property="og:url" content="https://yourdomain.com/">` too. Then link previews on iMessage, Instagram and so on will show the card.

While in preview mode, the **See public view** link in the yellow bar shows exactly what customers will see, without changing any files.

---

## 5. Where the site lives

* After editing CSS or JS, bump the `?v=` number on the `<link>`/`<script>` tags in `index.html` so visitors don't get a cached old copy.


* **Live site:** https://lockedinsuperedits.github.io, which is the `lockedinsuperedits/lockedinsuperedits.github.io` repo.
* **Source:** this repo (`TheGoonGoblin/LOCKEDINSUPEREDITS`). Edit and push here.
* The live repo runs a GitHub Action (`.github/workflows/deploy.yml`) every 30 minutes. It copies this repo and publishes it, so a push here goes live within about 30 minutes.
* **To publish right away:** go to lockedinsuperedits.github.io → Actions → Deploy site → **Run workflow**.
* **Heads-up:** GitHub pauses scheduled workflows in a repo that has had no commits for 60 days. If changes stop showing up, open that Actions tab and re-enable or run the workflow.

---

## Brand kit notes

The originals stay in your `locked-in-super-edits` kit folder. This site only uses web-sized copies of them: the logo and mascot as WebP, everything else as-is. If you update the logo or mascot, export a new copy at about 700 px wide and replace `img/logo.webp` or `img/mascot.webp`.

---

## Animation and the skate intro

* **Intro**: on a visitor's first visit (once per browser session), the rider skates a grind rail while the page loads. The rail fills with real loading progress, so a fast or cached visit finishes quickly and a slow connection waits. Then the rider ollies off and a checkerboard wipe reveals the site. Visitors can skip it with the button or Esc. It never plays for people who have "reduce motion" turned on.
* **Part loaders**: every section has a "Part 0X" label with a mini rider. When the section scrolls into view, the rider fills a little bar until that section's images and posters have loaded.
* **Nav loading screen**: clicking Work, What I Edit, How It Works or Get a Preview shows a checker wipe with "Loading the ___" that waits for that section's media, then drops you there.
* **Rider rail**: the rider on the header's bottom edge shows how far down the page you are.

All motion lives in `js/motion.js` and the bottom of `css/site.css`. Delete `js/motion.js` and the site still works. The mascot animation uses `img/rig-body.webp`, `img/rig-wing-l.webp` and `img/rig-wing-r.webp`: the mascot with its wings cut onto separate layers so they can flap.
