import sharp from 'sharp';
const W = 1200, H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#8e43e7"/><stop offset="1" stop-color="#5e82ee"/>
    </linearGradient>
    <radialGradient id="glow" cx="76%" cy="52%" r="46%">
      <stop offset="0" stop-color="#8e43e7" stop-opacity=".40"/>
      <stop offset="1" stop-color="#8e43e7" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#0b0d0e"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <text x="72" y="214" font-family="Helvetica Neue, Helvetica, Arial" font-size="23"
        letter-spacing="5.5" fill="#b388f5">FULL STACK DEVELOPER / AI ENGINEER</text>
  <text x="66" y="356" font-family="Helvetica Neue, Helvetica, Arial" font-weight="bold"
        font-size="112" letter-spacing="-4" fill="url(#g)">CLEVIN M</text>
  <text x="66" y="462" font-family="Helvetica Neue, Helvetica, Arial" font-weight="bold"
        font-size="124" letter-spacing="-4" fill="url(#g)">WILSON</text>
  <rect x="68" y="516" width="58" height="4" fill="#8e43e7"/>
  <text x="72" y="568" font-family="Helvetica Neue, Helvetica, Arial" font-size="25"
        fill="#afafaf">RAG systems, React, Node, Python &#183; Bangalore, Karnataka</text>
</svg>`;

const photo = await sharp('.cache/clevin-hero.png')
  .resize({ height: 600, fit: 'inside' })
  .toBuffer();

await sharp(Buffer.from(svg))
  .composite([{ input: photo, gravity: 'southeast', left: 820, top: 70 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/img/og.jpg');

console.log('og.jpg written');
