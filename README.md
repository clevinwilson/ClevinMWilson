# clevinmwilson — portfolio

Personal site for Clevin M Wilson, Full Stack Developer and AI Engineer.
React 19 + Vite, with a React Three Fiber canvas behind the page and
GSAP ScrollTrigger driving the scroll choreography. Dark theme only.

```bash
npm install
npm run dev        # local dev server
npm run build      # production build into dist/
npm run preview    # serve the built site
```

## Deploying

`vite.config.js` sets `base: './'`, so the build is path-agnostic. It works
both at a domain root and at the current GitHub Pages subpath,
`https://clevinwilson.github.io/ClevinMWilson/`, with nothing hardcoded.

To check it the way GitHub Pages will serve it, copy `dist` into a folder
named `ClevinMWilson` and serve its parent:

```bash
mkdir -p /tmp/ghp && cp -R dist /tmp/ghp/ClevinMWilson
cd /tmp/ghp && python3 -m http.server 8099
# http://localhost:8099/ClevinMWilson/
```

No deploy workflow is included. Publishing is a manual step.

## Content

All copy and data live in `src/data/`, so text changes never touch markup.

| File | Holds |
|---|---|
| `profile.js` | Name, role, summary, contact, socials, stats, education, the contact endpoint and the video source |
| `experience.js` | The two roles |
| `projects.js` | Five featured projects and eleven archive entries |
| `tools.js` | The seven resume skill groups and the 3D cloud list |
| `icons.js` | Generated. Do not edit by hand |

## Assets

There is no bundler step for images. Three scripts regenerate everything,
and each drops EXIF on the way through.

```bash
# 1. Cut the subject out of a photo (macOS Vision, no network, ~5s)
swift scripts/cutout.swift clevin-new.jpg .cache/clevin-hero.png 2.5 g

# 2. Resize and encode every image into public/img as AVIF + WebP + JPEG
npm run images

# 3. Rebuild the social card
node scripts/og.mjs

# 4. Refetch the tool logos into src/data/icons.js
node scripts/icons.mjs
```

`cutout.swift` takes `<input> <output.png> [erodeRadius] [spillChannel]`. The
erode shrinks the matte slightly and the spill channel removes colour that
bled in from the background — `g` for the green foliage in the current photo.

Source photos live in `src-photos/`. The raw camera original of the hero
portrait is deliberately **not** committed: it is 2.5 MB and carries GPS EXIF.
Everything derived from it is in `public/img/hero/`.

AVIF encoding goes through macOS `sips`, because the installed `sharp` build
can read WebP but not write AVIF. On a machine without `sips` the script
still produces WebP and JPEG and simply skips AVIF.

## Notes

- **The chat widget is currently dead.** The Voysta tag at the bottom of
  `index.html` points at `ct.virtuxpro.com`, which has been serving an expired
  TLS certificate since 27 September 2026, so it fails to load. The tag is
  preserved verbatim and marked `defer`, so it will start working again the
  moment the vendor renews. Nothing on the page depends on it.
- **The contact form** posts to the same Google Apps Script endpoint the old
  site used. The field names, including the misspelled `lMessage`, must stay
  exactly as they are: the script reads them by name.
- `#8e43e7` on the page background is 3.81:1, which fails AA for body text.
  It is used for large text, fills and the 3D only. Small accent text uses
  `--accent-text` (`#b388f5`, 7.19:1).

## Credits

Tool logos from [devicon](https://devicon.dev) (MIT) and
[simple-icons](https://simpleicons.org) (CC0).
