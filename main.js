// ── PARTICLES ──
(() => {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W, H, particles = [];

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize); resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W; this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.3; this.vy = -Math.random() * 0.5 - 0.1;
      this.alpha = Math.random() * 0.5 + 0.1; this.size = Math.random() * 1.5 + 0.5;
      this.life = 0; this.maxLife = Math.random() * 300 + 200;
    }
    update() {
      this.x += this.vx; this.y += this.vy; this.life++;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      const p = this.life / this.maxLife;
      const a = this.alpha * Math.sin(p * Math.PI);
      ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${a})`; ctx.fill();
    }
  }

  for (let i = 0; i < 100; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
})();

// ── NAV SCROLL ──
window.addEventListener('scroll', () => {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ── MOBILE NAV TOGGLE ──
(() => {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  const links = nav.querySelector('.nav-links');
  if (!links) return;

  const btn = document.createElement('button');
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-label', '選單');
  btn.innerHTML = '<span></span><span></span><span></span>';
  nav.appendChild(btn);

  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    links.classList.toggle('open');
  });

  links.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      btn.classList.remove('open');
      links.classList.remove('open');
    }
  });
})();

// ── INTERSECTION OBSERVER ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal, .rules-block, .story-node').forEach(el => observer.observe(el));

// ── RULES TAB ──
function showRule(id, el) {
  document.querySelectorAll('.rules-block').forEach(b => b.classList.remove('visible'));
  document.querySelectorAll('.rules-nav-item').forEach(a => a.classList.remove('active'));
  const block = document.getElementById('rule-' + id);
  if (block) { block.classList.add('visible'); }
  if (el) { el.classList.add('active'); }
}

// expose for inline onclick
window.showRule = showRule;

// ── BANNER CAROUSEL (card pages) ──
(() => {
  const section = document.querySelector('.page-section');
  if (!section) return;
  const content = section.querySelector('.page-content');
  if (!content) return;
  const hasCards = content.querySelector('.collapse') ||
                   content.querySelector('table tr font[size="5"]') ||
                   document.querySelector('.card-global-search');
  if (!hasCards) return;

  const isSubpage = window.location.pathname.includes('/pages/');
  const imgBase = isSubpage ? 'images/' : 'pages/images/';
  const banners = ['banner0.jpg','banner1.jpg','banner2.jpg','banner3.jpg','banner4.jpg'];

  const carousel = document.createElement('div');
  carousel.className = 'banner-carousel';

  let slidesHTML = '<div class="carousel-track">';
  banners.forEach(b => {
    slidesHTML += '<div class="carousel-slide"><img src="' + imgBase + b + '" alt=""><div class="carousel-overlay"></div></div>';
  });
  slidesHTML += '</div>';

  let dotsHTML = '<div class="carousel-dots">';
  banners.forEach((_, i) => {
    dotsHTML += '<button class="carousel-dot' + (i === 0 ? ' active' : '') + '" data-idx="' + i + '"></button>';
  });
  dotsHTML += '</div>';

  carousel.innerHTML = slidesHTML +
    '<button class="carousel-btn prev">&#10094;</button>' +
    '<button class="carousel-btn next">&#10095;</button>' +
    dotsHTML;

  const sectionInner = section.querySelector('.section-inner');
  const header = sectionInner.querySelector('.section-header');
  if (header && header.nextElementSibling) {
    sectionInner.insertBefore(carousel, header.nextElementSibling);
  } else {
    sectionInner.appendChild(carousel);
  }

  const track = carousel.querySelector('.carousel-track');
  const dots = carousel.querySelectorAll('.carousel-dot');
  let current = 0;
  const total = banners.length;
  let timer = null;

  function goTo(idx) {
    current = ((idx % total) + total) % total;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() { timer = setInterval(next, 4500); }
  function stopAuto() { clearInterval(timer); }

  carousel.querySelector('.carousel-btn.next').addEventListener('click', () => { stopAuto(); next(); startAuto(); });
  carousel.querySelector('.carousel-btn.prev').addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
  carousel.querySelector('.carousel-dots').addEventListener('click', (e) => {
    const dot = e.target.closest('.carousel-dot');
    if (!dot) return;
    stopAuto();
    goTo(parseInt(dot.dataset.idx));
    startAuto();
  });

  carousel.addEventListener('mouseenter', stopAuto);
  carousel.addEventListener('mouseleave', startAuto);

  startAuto();
})();

// ── CARD GLOBAL SEARCH (all card pages) ──
(() => {
  let globalWrap = document.querySelector('.card-global-search');

  if (!globalWrap) {
    const content = document.querySelector('.page-content');
    if (!content) return;
    const hasCards = content.querySelector('.collapse') || content.querySelector('table tr font[size="5"]');
    if (!hasCards) return;

    globalWrap = document.createElement('div');
    globalWrap.className = 'card-global-search';
    globalWrap.innerHTML =
      '<div class="card-search-wrap">' +
        '<input type="text" placeholder="搜尋所有卡片（卡名 / 技能名 / 編號）" autocomplete="off">' +
        '<div class="search-hint">輸入關鍵字搜尋全部系列的卡片，點擊搜尋結果可前往該系列頁面</div>' +
        '<div class="search-count" style="display:none"></div>' +
      '</div>' +
      '<div class="card-search-results"></div>';
    content.insertBefore(globalWrap, content.firstChild);
  }

  const SERIES_PAGES = [
    { file: 'sitecard.html', name: '場地卡' },
    { file: '001.html', name: '殺戮革命系列' },
    { file: '002.html', name: '無國界旅團系列' },
    { file: '003.html', name: '德魯伊聯合部族系列' },
    { file: '004.html', name: '百鬼夜行物語系列' },
    { file: '005.html', name: '創世龍的後裔系列' },
    { file: '006.html', name: '永夜族領土系列' },
    { file: '007.html', name: '月神淨土系列' },
    { file: '008.html', name: '盛大魔法師系列' },
    { file: '009.html', name: '鋼鐵核心系列' },
    { file: '010.html', name: '破陣兵團系列' }
  ];

  let cardIndex = null;
  let loading = false;

  const input = globalWrap.querySelector('input');
  const countEl = globalWrap.querySelector('.search-count');
  const resultsEl = globalWrap.querySelector('.card-search-results');
  if (!input || !resultsEl) return;

  async function buildIndex() {
    if (cardIndex || loading) return;
    loading = true;
    cardIndex = [];

    const basePath = window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);

    for (const series of SERIES_PAGES) {
      try {
        const resp = await fetch(basePath + series.file);
        if (!resp.ok) continue;
        const html = await resp.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const rows = doc.querySelectorAll('.page-content tr');
        rows.forEach(tr => {
          const fontBig = tr.querySelector('font[size="5"] b, font[size="5"]');
          const text = tr.textContent.trim();
          if (!text || text.length < 5) return;

          let cardName = '';
          let cardId = '';
          let skills = '';

          if (fontBig) {
            const raw = fontBig.textContent.trim();
            const idMatch = raw.match(/^(\d{3}\w{2,}-\w-\d+)\s*/);
            if (idMatch) {
              cardId = idMatch[1];
              cardName = raw.substring(idMatch[0].length).trim();
            } else {
              cardName = raw;
            }
          }

          const skillMatch = text.match(/技能[－\-]([^：:]+)/);
          if (skillMatch) skills = skillMatch[1].trim();

          if (cardName) {
            cardIndex.push({
              name: cardName,
              id: cardId,
              skill: skills,
              series: series.name,
              file: series.file,
              searchKey: [cardId, cardName, skills].join(' ').toLowerCase()
            });
          }
        });
      } catch (e) { /* skip failed fetches */ }
    }
    loading = false;
  }

  let debounceTimer = null;
  input.addEventListener('focus', () => { buildIndex(); });
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(doSearch, 200);
  });

  function doSearch() {
    const q = input.value.trim().toLowerCase();
    resultsEl.innerHTML = '';

    if (!q || !cardIndex) {
      countEl.style.display = 'none';
      return;
    }

    const matches = cardIndex.filter(c => c.searchKey.includes(q));
    countEl.style.display = '';
    countEl.textContent = '找到 ' + matches.length + ' 張卡片';

    const grouped = {};
    matches.forEach(m => {
      if (!grouped[m.series]) grouped[m.series] = [];
      grouped[m.series].push(m);
    });

    for (const [series, cards] of Object.entries(grouped)) {
      const group = document.createElement('div');
      group.className = 'search-result-group';
      group.innerHTML = '<div class="search-result-group-title">' + series + '</div>';

      cards.forEach(c => {
        const item = document.createElement('a');
        item.className = 'search-result-item';
        item.href = c.file;
        item.innerHTML =
          (c.id ? '<span class="result-id">' + c.id + '</span>' : '') +
          c.name +
          (c.skill ? '<span class="result-skill">技能：' + c.skill + '</span>' : '');
        group.appendChild(item);
      });

      resultsEl.appendChild(group);
    }

    if (matches.length === 0) {
      resultsEl.innerHTML = '<div style="color:rgba(192,192,208,0.4); font-size:0.85rem; padding:1rem 0;">沒有找到符合的卡片</div>';
    }
  }
})();
