/* Retro 95 site helpers: real icon art, pixel lettering, box colour, shared copy. */
(() => {
  const D = window.R95DATA;
  const BY = new Map(D.icons.map((i) => [i[0], i]));
  const COLOURS = [
    ['#008080', 'Teal'], ['#000080', 'Navy'], ['#800080', 'Purple'], ['#800000', 'Maroon'],
    ['#008000', 'Green'], ['#808000', 'Olive'], ['#c0c0c0', 'Silver'], ['#000000', 'Black'],
  ];
  const FAQ = [
    ['What is Retro 95?', 'An icon pack that redraws popular apps as 32 × 32 pixel icons in the 16 VGA colours, in the style of a 90s desktop.'],
    ['Can I change the box colour?', 'Yes. The box is a separate layer from the artwork, so any colour works.'],
    ['How are the icons made?', 'Each icon is a small text pixel map, drawn with AI assistance, checked against the palette and size rules, then built into vector art by scripts.'],
    ['Which formats are there?', 'SVG and Android VectorDrawable: adaptive icons with a monochrome layer, legacy and Play Store sizes, plus iOS light, dark and tinted variants.'],
    ['Is it affiliated with these apps?', 'No. App names and logos belong to their owners. Retro 95 is an independent project.'],
    ['What about my data?', 'No accounts, no ads, no analytics. Your content stays on your device.'],
  ];
  const DISCLAIMER = 'Retro 95 is an independent project. App names and logos belong to their owners; it is not affiliated with or endorsed by any app maker or operating system vendor.';

  const body = (id) => BY.get(id)?.[3] ?? '';
  const name = (id) => BY.get(id)?.[1] ?? id;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const icon = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${body(id)}</svg>`;
  const tile = (id, cls = '', attr = '') => `<span class="tile ${cls}" ${attr}>${icon(id)}</span>`;

  /** Pixel lettering as inline SVG; CSS sets the height. */
  const px = (str, cls = '') => {
    let x = 0, out = '';
    for (const ch of str) {
      const [w, d] = D.glyphs[ch] ?? D.glyphs['?'];
      out += `<path transform="translate(${x} 0)" d="${d}"/>`;
      x += w + D.gap;
    }
    return `<svg class="px ${cls}" viewBox="0 0 ${Math.max(1, x - D.gap)} 8" shape-rendering="crispEdges" fill="currentColor" role="img" aria-label="${esc(str)}">${out}</svg>`;
  };

  /** Every filled pixel of an icon, as [x, y, colour]. */
  const pixels = (id) => {
    const out = [];
    for (const [, fill, d] of body(id).matchAll(/fill="(#\w+)" d="([^"]+)"/g))
      for (const [, x, y, w, h] of d.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)/g))
        for (let j = 0; j < +h; j++) for (let i = 0; i < +w; i++) out.push([+x + i, +y + j, fill.toLowerCase()]);
    return out;
  };

  const setBox = (hex) => {
    document.documentElement.style.setProperty('--box', hex);
    document.querySelectorAll('[data-box]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.box === hex)));
    document.querySelectorAll('[data-hex]').forEach((e) => (e.textContent = hex.toUpperCase()));
  };
  const swatches = () =>
    COLOURS.map(([h, n]) => `<button type="button" class="sw" data-box="${h}" style="background:${h}" aria-label="${n}" title="${n}" aria-pressed="${h === '#008080'}"></button>`).join('') +
    '<label class="sw any" title="Any colour">+<input type="color" data-any value="#ff3366" aria-label="Any colour"></label>';

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-box]');
    if (b) setBox(b.dataset.box);
  });
  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-any]')) setBox(e.target.value);
  });

  window.R = { drawn: D.drawn, fmt: (n) => n.toLocaleString('en-US'), icons: D.icons, COLOURS, FAQ, DISCLAIMER, body, name, esc, icon, tile, px, pixels, setBox, swatches };
})();
