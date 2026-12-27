const $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* data saver, very little memory or two cores: still icons and no grain; otherwise motion stops once the header art is scrolled away */
const root=document.documentElement;
root.classList.toggle('lite',/[?&]lite\b/.test(location.search)||navigator.connection?.saveData===true||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2);
if(window.IntersectionObserver)new IntersectionObserver(([e])=>root.classList.toggle('away',!e.isIntersecting)).observe(document.getElementById('strip'));

/* ordered-dither bands, the same 4x4 Bayer matrix the brand banners use */
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
$$('[data-dither]').forEach(el=>{const [a,b]=el.dataset.dither.split(',');const c=document.createElement('canvas');c.width=4;c.height=24;const g=c.getContext('2d');
  for(let y=0;y<24;y++)for(let x=0;x<4;x++){g.fillStyle=BAYER[y%4][x]<Math.round(y/23*16)?b:a;g.fillRect(x,y,1,1);}
  el.style.backgroundImage=`url(${c.toDataURL()})`;});

/* cursors: 16x16 pixel maps drawn at 2x. X outline, O white, Y yellow, R red. PNG, because SVG cursors slowed startup by about 0.4 s */
const CURSORS={
  arrow:{hot:[0,0],map:['X','XX','XOX','XOOX','XOOOX','XOOOOX','XOOOOOX','XOOOOOOX','XOOOOOOOX','XOOOOXXXXX','XOOXOOX','XOX.XOOX...XXXXX','XX..XOOX...XYYYX','X....XOOX..XYYYX','.....XOOX..XYYYX','......XX...XXXXX']},
  hand:{hot:[5,0],map:['.....XX','....XOOX','....XOOX','....XOOX','....XOOXXX','....XOOXOOXXX','....XOOXOOXOOXX','.XX.XOOXOOXOOXOX','XOOXXOOOOOOOOXOX','XOOOXOOOOOOOOOOX','.XOOOOOOOOOOOOOX','..XOOOOOOOOOOOOX','...XOOOOOOOOOOX','....XOOOOOOOOOX','....XYYYYYYYYYX','....XXXXXXXXXXX']},
  text:{hot:[7,8],map:['....XXX.XXX','....XOOXOOX','.....XXOXX','......XOX','......XOX','......XOX','......XOX','......XOX','......XOX','......XOX','......XOX','......XOX','......XOX','.....XXOXX','....XOOXOOX','....XXX.XXX']},
  move:{hot:[7,7],map:['.......X','......XOX','.....XOOOX','....XXXOXXX','...XX.XOX.XX','..XOX.XOX.XOX','.XOOXXXOXXXOOX','XOOOOOOOOOOOOOX','.XOOXXXOXXXOOX','..XOX.XOX.XOX','...XX.XOX.XX','....XXXOXXX','.....XOOOX','......XOX','.......X']},
  cross:{hot:[7,7],map:['......OXO','......OXO','......OXO','......OXO','......OXO','......OOO','OOOOOO...OOOOOO','XXXXXO.Y.OXXXXX','OOOOOO...OOOOOO','......OOO','......OXO','......OXO','......OXO','......OXO','......OXO']},
  wait:{hot:[0,0],map:['X','XX','XOX','XOOX','XOOOX','XOOOOX','XOOOOOX','XOOOOOOX','XOOOOXXXXXXXXXXX','XOOXOOXXOOOOOOOX','XOX.XOOXXYYYYYX','XX..XOOX.XYYYX','X....XOOX.XYX','.....XOOXXOOOX','......XX.XOOOOOX','.......XXXXXXXXX']},
  no:{hot:[7,7],map:['.....XXXXX','...XXRRRRRXX','..XRRXXXXXRRX','.XRRRX.....XRX','.XRXRRX....XRX','XRX..XRRX...XRX','XRX...XRRX..XRX','XRX....XRRX.XRX','XRX.....XRRXXRX','XRX......XRRXRX','.XRX......XRRRX','.XRX.......XRRX','..XRRXXXXXXRRX','...XXRRRRRRXX','.....XXXXXX']},
};
const CSS_FALLBACK={arrow:'auto',hand:'pointer',text:'text',move:'move',cross:'crosshair',wait:'progress',no:'not-allowed'};
const INK={X:'#000000',O:'#ffffff',Y:'#ffff00',R:'#ff0000'};
Object.entries(CURSORS).forEach(([name,{hot,map}])=>{
  const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d');
  map.forEach((row,y)=>[...row].forEach((c,x)=>{if(INK[c]){g.fillStyle=INK[c];g.fillRect(x*2,y*2,2,2);}}));
  const url=cv.toDataURL();
  document.documentElement.style.setProperty(`--cur-${name}`,`url("${url}") ${hot[0]*2} ${hot[1]*2}, ${CSS_FALLBACK[name]}`);
});
/* a few drifting rows of icons behind the title, one canvas per row */
(() => {
  const strip = document.getElementById('strip'), rows = document.createElement('div');
  rows.className = 'rows';
  const k = Math.min(devicePixelRatio || 1, 1.5), T = Math.round(62 * k), STEP = Math.round(74 * k);
  const per = Math.ceil((Math.max(innerWidth, screen.width) * 1.1) / (STEP / k)) + 2;
  for (let r = 0; r < 5; r++) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = 2 * per * STEP; cv.height = T; cv.style.width = `${cv.width / k}px`; cv.style.height = `${T / k}px`;
    cv.style.setProperty('--t', `${(per * 74) / (18 + (r % 3) * 4)}s`);
    for (let n = 0; n < per; n++) {
      const x = n * STEP, art = R.body(R.icons[(r * 23 + n * 3) % R.icons.length][0]), at = art.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/);
      const z = Math.max(1, Math.round((T * 0.8) / 32)), o = Math.round((T - 32 * z) / 2);
      g.resetTransform(); g.fillStyle = '#008080'; g.fillRect(x, 0, T, T);
      g.fillStyle = '#ffffffb0'; g.fillRect(x, 0, T, 2); g.fillRect(x, 0, 2, T);
      g.fillStyle = '#00000090'; g.fillRect(x, T - 2, T, 2); g.fillRect(x + T - 2, 0, 2, T);
      g.setTransform(z, 0, 0, z, x + o, o);
      if (at) { g.translate(+at[1], +at[2]); g.scale(+at[3], +at[3]); }
      for (const [, fill, d] of art.matchAll(/fill="(#\w+)" d="([^"]+)"/g)) { g.fillStyle = fill; g.fill(new Path2D(d)); }
    }
    g.resetTransform(); g.drawImage(cv, 0, 0, per * STEP, T, per * STEP, 0, per * STEP, T);
    rows.append(cv);
  }
  strip.append(rows);
})();

/* contents: follow the reader */
const toc = document.querySelector('.toc'), links = $$('.toc a'), heads = $$('.paper h2'), doc = document.getElementById('doc');
const narrow = matchMedia('(max-width: 860px)');
const fold = () => (toc.open = !narrow.matches);
fold(); narrow.addEventListener?.('change', fold);
toc.addEventListener('click', (e) => { if (narrow.matches && e.target.closest('a')) toc.open = false; else if (!narrow.matches && e.target.closest('summary')) e.preventDefault(); });
let queued = false;
function follow() {
  queued = false;
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let now = -1;
  heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) now = i; });
  if (end) now = heads.length - 1;
  links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  const box = doc.getBoundingClientRect(), read = Math.min(1, Math.max(0, (innerHeight - box.top) / box.height));
  document.getElementById('meter').style.width = `${read * 100}%`;
  document.getElementById('where').textContent = now < 0 ? `${heads.length} sections` : `Section ${now + 1} of ${heads.length}`;
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
addEventListener('resize', follow);
follow();

const print = document.getElementById('print');
print.hidden = false;
print.onclick = () => window.print();
