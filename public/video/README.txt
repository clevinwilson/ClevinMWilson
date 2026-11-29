Drop a self-hosted intro video here as intro.mp4, then open
src/data/profile.js and set:

    selfHosted: 'video/intro.mp4',

The Video section prefers a local file over the YouTube embed whenever
that field is set, so nothing else needs changing. Leave it null and the
section keeps using the YouTube clip behind a click-to-load poster.

Suggested encode: H.264, 1920x1080, under about 8 MB.
