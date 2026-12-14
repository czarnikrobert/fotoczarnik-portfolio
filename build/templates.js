// templates.js — pure string-template functions used by build.js

// Ikony w stylu liniowym (viewBox 24×24, obrys), rysowane w CSS przez `stroke: currentColor`.
const NAV_ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  portfolio: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="1.8"/><path d="m21 16-5-5-9 9"/>',
  analog: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>',
  blog: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  about: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
};

const NAV_ITEMS = [
  { href: '/index.html', label: 'Start', key: 'home' },
  { href: '/portfolio.html', label: 'Portfolio', key: 'portfolio' },
  { href: '/analog.html', label: 'Analog', key: 'analog' },
  { href: '/blog.html', label: 'Blog', key: 'blog' },
  { href: '/about.html', label: 'O mnie', key: 'about' },
  { href: '/contact.html', label: 'Kontakt', key: 'contact' },
];

// Nagłówek z logo + osobny, szklany pasek zakładek (`.tabbar`). Pasek jest rodzeństwem
// nagłówka, a nie jego dzieckiem: `.nav--scrolled` ma backdrop-filter, który zamyka
// elementy `position: fixed` w nagłówku, a na telefonie pasek jest przypięty do dołu ekranu.
// Świecąca linia z „górką” pod aktywną zakładką to SVG rysowany przez tabbar.js.
export function nav(active, site) {
  const items = NAV_ITEMS.map((item) => {
    const isActive = item.key === active;
    return `<li><a href="${item.href}" class="tabbar__item${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>
          <svg class="tabbar__icon" viewBox="0 0 24 24" aria-hidden="true">${NAV_ICONS[item.key]}</svg>
          <span class="tabbar__label">${item.label}</span>
        </a></li>`;
  }).join('\n      ');

  return `
  <header class="nav" id="nav">
    <a href="/index.html" class="nav__logo">
      <img src="/assets/images/brand/logo.png" alt="" class="nav__logo-mark">
      <span class="nav__logo-text">${site.name}</span>
    </a>
  </header>
  <nav class="tabbar" id="tabbar" aria-label="Menu główne">
    <svg class="tabbar__glow" aria-hidden="true"></svg>
    <ul class="tabbar__list">
      ${items}
    </ul>
  </nav>`;
}

export function footer(site) {
  return `
  <footer class="footer">
    <span>© ${new Date().getFullYear()} ${site.name} — ${site.author}</span>
    <div class="footer__social">
      ${site.social.instagram ? `<a href="${site.social.instagram}" target="_blank" rel="noopener">Instagram</a>` : ''}
      ${site.social.facebook ? `<a href="${site.social.facebook}" target="_blank" rel="noopener">Facebook</a>` : ''}
    </div>
  </footer>`;
}

const attr = (value) => String(value).replace(/"/g, '&quot;');

// JSON-LD trafia do <script>, więc "<" musi być zakodowane, żeby treść nie zamknęła tagu.
const jsonLdScript = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

export function layout({
  title,
  description,
  active,
  site,
  bodyHtml,
  bodyClass = '',
  image,
  path = '/',
  ogType = 'website',
  jsonLd,
  noindex = false,
  publishedTime,
}) {
  const ogDescription = attr(description || site.description);
  const ogImage = image ? `${site.url}${image}` : `${site.url}/assets/images/brand/logo.png`;
  const canonicalUrl = `${site.url}${path}`;
  const pageTitle = attr(title === site.name ? site.name : `${title} — ${site.name}`);
  const indexing = noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonicalUrl}">`;
  const articleMeta = publishedTime
    ? `<meta property="article:published_time" content="${publishedTime}">
<meta property="article:author" content="${attr(site.author)}">`
    : '';
  const structuredData = jsonLd ? jsonLdScript(jsonLd) : '';
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${pageTitle}</title>
<meta name="description" content="${ogDescription}">
${indexing}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${attr(site.name)}">
<meta property="og:locale" content="pl_PL">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${ogDescription}">
<meta property="og:image" content="${ogImage}">
<meta property="og:url" content="${canonicalUrl}">
${articleMeta}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${pageTitle}">
<meta name="twitter:description" content="${ogDescription}">
<meta name="twitter:image" content="${ogImage}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/images/brand/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/images/brand/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/images/brand/apple-touch-icon.png">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css">
<link rel="stylesheet" href="/assets/css/components.css">
<link rel="stylesheet" href="/assets/css/animations.css">
<!-- Cloudflare Web Analytics -->
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "75721d278b7e4c30a4142826cccc31b71"}'></script>
<!-- Koniec Cloudflare Web Analytics -->
${structuredData}
</head>
<body class="${bodyClass}">
${nav(active, site)}
${bodyHtml}
${footer(site)}
<script src="/assets/js/core.js" defer></script>
<script src="/assets/js/tabbar.js" defer></script>
<script src="/assets/js/animations.js" defer></script>
<script src="/assets/js/gallery.js" defer></script>
<script src="/assets/js/timeline.js" defer></script>
<script src="/assets/js/banner.js" defer></script>
</body>
</html>`;
}

// Scroll-scrubbing video banner (canvas plays a WebP frame sequence driven by scroll
// position — see assets/js/banner.js). Reusable across pages: each call produces a
// self-contained instance configured entirely through data-* attributes, so multiple
// banners with different frame sequences can coexist site-wide without touching the JS.
export function scrollBanner({
  framePrefix,
  frameCount,
  frameDigits = 4,
  scrubEnd = 0.65,
  revealEnd = 0.8,
  eyebrow,
  title,
  subtitle,
  motionNotice,
  scrollCueText = 'Przewiń',
}) {
  return `
  <section class="hero scroll-banner" data-scroll-banner
    data-frame-prefix="${framePrefix}" data-frame-count="${frameCount}" data-frame-digits="${frameDigits}"
    data-scrub-end="${scrubEnd}" data-reveal-end="${revealEnd}">
    <div class="hero__sticky scroll-banner__sticky">
      <canvas class="scroll-banner__canvas"></canvas>
      <div class="scroll-banner__scrim"></div>
      <div class="hero__content" data-scroll-banner-fade>
        <span class="eyebrow">${eyebrow}</span>
        <h1>${title}</h1>
        <p style="margin: 0 auto; max-width: 46ch; font-size: 1.15rem;">${subtitle}</p>
        ${motionNotice ? `<p class="hero__motion-notice">${motionNotice}</p>` : ''}
      </div>
      <div class="hero__scroll" data-scroll-banner-cue>${scrollCueText}</div>
      <div class="scroll-banner__loader">
        <div class="scroll-banner__loader-fill"></div>
      </div>
    </div>
  </section>`;
}

export function timeline(items) {
  return `
      <div class="timeline">
        <div class="timeline__line" aria-hidden="true"></div>
        ${items.map(timelineItem).join('\n')}
      </div>`;
}

function timelineItem(entry) {
  const hasMore = Boolean(entry.quote) || (entry.fullDescription && entry.fullDescription.length > 0);
  return `
        <div class="timeline__item" data-reveal>
          <span class="timeline__dot" aria-hidden="true"></span>
          <span class="timeline__year">${entry.year}</span>
          <div class="timeline__content">
            <button type="button" class="timeline__toggle" aria-expanded="false" ${hasMore ? '' : 'disabled'}>
              <span class="timeline__toggle-text">
                <span class="timeline__category">${entry.category}</span>
                <h3 class="timeline__name">${entry.name}</h3>
              </span>
              ${hasMore ? '<span class="timeline__chevron" aria-hidden="true"></span>' : ''}
            </button>
            <p class="timeline__desc">${entry.description}</p>
            ${
              hasMore
                ? `<div class="timeline__full">
              <div class="timeline__full-inner">
                ${entry.quote ? `<p class="timeline__quote">„${entry.quote}”</p>` : ''}
                ${(entry.fullDescription || []).map((p) => `<p>${p}</p>`).join('\n                ')}
              </div>
            </div>`
                : ''
            }
          </div>
        </div>`;
}

// Post titles may contain "|" to mark intended line breaks in the large post-page <h1>.
// Everywhere else (meta tags, card titles, alt text) that marker is just a space.
export function plainTitle(title) {
  return title.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
}

export function postCard(post) {
  const date = new Date(post.date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  const title = plainTitle(post.title);
  return `
      <a class="post-card" href="/blog/${post.slug}.html" data-reveal>
        <div class="post-card__media">
          <img src="${post.cover}" alt="${title}" loading="lazy">
        </div>
        <span class="post-card__date">${date}</span>
        <h3 class="post-card__title">${title}</h3>
        <p class="post-card__excerpt">${post.excerpt}</p>
      </a>`;
}

export function gearCard(item) {
  return `
      <div class="gear-card" data-reveal>
        <div class="gear-card__media">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
        </div>
        ${item.credit ? `<span class="gear-card__credit">${item.credit}</span>` : ''}
        <span class="gear-card__category">${item.category}</span>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
      </div>`;
}

export function carousel({ id, items, extraClass = '', extraAttrs = '' }) {
  return `
    <div class="carousel">
      <button class="carousel__arrow carousel__arrow--prev" data-carousel-prev aria-label="Poprzednie zdjęcia">‹</button>
      <div class="gallery-grid ${extraClass}" id="${id}" ${extraAttrs}>
        ${items.map(galleryItem).join('\n')}
      </div>
      <button class="carousel__arrow carousel__arrow--next" data-carousel-next aria-label="Następne zdjęcia">›</button>
    </div>`;
}

export function masonryGrid({ id, items, extraAttrs = '' }) {
  return `
    <div class="gallery-grid gallery-grid--masonry" id="${id}" ${extraAttrs}>
      ${items.map(galleryItem).join('\n')}
    </div>`;
}

export function galleryItem(photo) {
  return `
      <div class="gallery-item" data-reveal data-category="${photo.category}" data-full="${photo.src}" data-caption="${photo.caption}" data-alt="${photo.alt}">
        <img src="${photo.src}" alt="${photo.alt}" loading="lazy">
        <div class="gallery-item__caption">${photo.caption}</div>
      </div>`;
}

export function lightboxMarkup() {
  return `
  <div class="lightbox" id="lightbox" aria-hidden="true">
    <button class="lightbox__prev" id="lightboxPrev" aria-label="Poprzednie zdjęcie">‹</button>
    <figure class="lightbox__figure">
      <img id="lightboxImage" src="" alt="">
      <figcaption class="lightbox__caption" id="lightboxCaption"></figcaption>
    </figure>
    <button class="lightbox__next" id="lightboxNext" aria-label="Następne zdjęcie">›</button>
    <button class="lightbox__close" id="lightboxClose" aria-label="Zamknij">✕</button>
  </div>`;
}

export function contactForm(site) {
  // Wiadomość wysyła hosting/kontakt.php na serwerze Hostingera (lokalny podgląd `serve` nie uruchamia PHP).
  // Po błędzie skrypt wraca na /contact?blad=1 i wtedy pokazujemy komunikat.
  return `
      <form class="form" name="contact" method="POST" action="/kontakt.php">
        <p class="form__error" id="formError" hidden>Nie udało się wysłać wiadomości. Sprawdź pola i spróbuj jeszcze raz.</p>
        <script>if (new URLSearchParams(location.search).has('blad')) document.getElementById('formError').hidden = false;</script>
        <p class="form__honeypot">
          <label>Nie wypełniaj tego pola: <input name="company" tabindex="-1" autocomplete="off"></label>
        </p>
        <div class="form__field">
          <label for="name">Imię</label>
          <input type="text" id="name" name="name" required>
        </div>
        <div class="form__field">
          <label for="email">E-mail</label>
          <input type="email" id="email" name="email" required>
        </div>
        <div class="form__field">
          <label for="message">Wiadomość</label>
          <textarea id="message" name="message" required></textarea>
        </div>
        <button type="submit" class="btn btn--primary">Wyślij wiadomość</button>
      </form>`;
}
