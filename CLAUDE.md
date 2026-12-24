# PhotoCzarnik — portfolio fotografii i podróży

Statyczna strona portfolio zbudowana własnym, lekkim generatorem stron (bez frameworków frontendowych, bez bazy danych). Treść trzymana jest jako pliki w repozytorium — edytujesz plik, budujesz stronę, wypychasz na GitHub, a GitHub Actions buduje stronę i wysyła ją na serwer Hostingera (od 2026-11-12; wcześniej Netlify).

## Ścieżka projektu na dysku — od 2026-10-23 główna kopia robocza

```
/Users/robertczarnik/Projekty-claude/fotoczarnik-portfolio
```

To klon `github.com/czarnikrobert/fotoczarnik-portfolio` (2026-10-23), w nim się pracuje. Autor commitów ustawiony lokalnie w repo: `czarnikrobert <czarnikrobert@wp.pl>` (jak w całej historii; globalnego `git config` na tym Macu nie ma).

Starsza kopia z gitem nadal leży w iCloud: `/Users/robertczarnik/Library/Mobile Documents/com~apple~CloudDocs/Documents/PROJEKTY_CLAUDE/photo-travel-portfolio` (wcześniej, do 2026-09-15, pod `/Users/robertczarnik/Documents/PROJEKTY_CLAUDE/photo-travel-portfolio`, zanim macOS przeniósł „Dokumenty” do iCloud Drive). Nie edytuj jej równolegle. Jeśli trzeba ją użyć, zrób najpierw `git pull`, bo zmiany wypchnięte z `Projekty-claude` jej nie dotyczą.

## Struktura

```
content/
  site.json           ← nazwa strony, autor, e-mail, social media
  pages/               ← treść stron: home.md, about.md, contact.md, analog.md
  blog/                ← wpisy blogowe (jeden plik .md = jeden wpis)
  gallery.json         ← zdjęcia do portfolio (kategorie, podpisy, adresy plików)
  gear-timeline.json   ← oś czasu sprzętu na stronie „O mnie” (rok, kategoria, opis, cytat, pełny opis)
  analog-gear.json     ← karty sprzętu na stronie Analog (realne zdjęcia — patrz sekcja „Strona Analog” o statusie praw autorskich)
  analog-gallery.json  ← galeria zdjęć z filmu na stronie Analog (9 realnych skanów od 2026-10-09 — patrz „Strona Analog”)
assets/
  css/                 ← main.css (tokeny/reset), components.css (komponenty), animations.css (animacje)
  js/                  ← core.js (stan nagłówka przy przewijaniu), tabbar.js (świecąca linia menu — patrz „Menu: szklany pasek zakładek”), animations.js (reveal/parallax), gallery.js (lightbox/tilt/filtry/karuzela), timeline.js (rozwijanie osi czasu), banner.js (scroll-scrubbing baner — multi-instance, patrz sekcja niżej)
  images/
    brand/logo.png     ← logo w nawigacji (też źródło faviconu — favicon-32.png, favicon-16.png, apple-touch-icon.png w tym samym katalogu, wygenerowane z logo.png przez `sips`, podpięte w `layout()` w templates.js)
    hero/               ← zdjęcie hero na stronie głównej (nieużywane — patrz sekcja o banerze)
    portrait/           ← portret autora (strona główna + „O mnie”)
    blog/                ← okładki wpisów blogowych
    gallery/krajobraz/  ← 18 realnych zdjęć krajobrazowych (Chorwacja, Czechy, Polska)
    gallery/dron/       ← 8 realnych zdjęć z drona (Bogdanówka, Kazimierz Dolny, Kołobrzeg, Kraków, Zamek Tenczyn)
    banner/             ← 130 klatek WebP (frame-001.webp…frame-130.webp, 1920×1080) — scroll-scrubbing baner na stronie głównej
    banner-analog/      ← 85 klatek WebP (frame-001.webp…frame-085.webp, 1920×1080, kaseta filmu 35mm) — scroll-scrubbing baner na stronie Analog
build/
  build.js             ← generator: content/ + assets/ → public/
  templates.js          ← szablony HTML (nawigacja, karty, lightbox, formularz, oś czasu, `carousel()`, `scrollBanner()`, `gearCard()`)
public/                ← WYGENEROWANE — nie edytuj ręcznie, nie jest w repo (.gitignore)
```

## Ważne: dwa różne układy galerii — Portfolio to Masonry, „Wybrane kadry” to karuzela

Strona Portfolio (`/portfolio.html`) i sekcja „Wybrane kadry” na stronie głównej **celowo używają różnych układów** — to nie przeoczenie, tylko świadoma decyzja z 2026-08-23.

- **Portfolio** — `.gallery-grid--masonry`, renderowana przez `masonryGrid()` w `templates.js`. Pionowa siatka wielokolumnowa (CSS `column-count`, 1→4 kolumn w zależności od szerokości ekranu), zdjęcia w naturalnych proporcjach (`aspect-ratio: auto`), bez strzałek/przewijania w bok.
- **„Wybrane kadry” (strona główna)** — `.gallery-grid` bez modyfikatora, wciąż **pozioma, ręcznie przewijana karuzela** (`display:flex`, `overflow-x:auto`, `scroll-snap-type`), renderowana przez `carousel()`, który owija `galleryItem()` w `.carousel` z przyciskami strzałek (`[data-carousel-prev/next]`). Logika przewijania i wyłączania strzałek na krańcach jest w `gallery.js`.

Obie używają tego samego `galleryItem()` i tych samych danych z `gallery.json` — różni je tylko wrapper i klasa CSS. Filtry kategorii na Portfolio nadal działają tak samo (pokazują/ukrywają elementy przez `display:none`); reset przewijania (`grid.scrollTo`) i `updateArrows()` w `gallery.js` uruchamiają się tylko, gdy element jest częścią karuzeli (`grid.closest('.carousel')`), więc na Portfolio są pomijane.

## Menu: szklany pasek zakładek (od 2026-12-14)

Robert przysłał film z menu „Glassy Navigation Tabs” i poprosił o takie samo. Zastąpiło dawne linki tekstowe i menu hamburger.

- **Markup** (`nav()` w `templates.js`): `<header class="nav">` z samym logo oraz osobny `<nav class="tabbar">` z 6 zakładkami (ikona SVG + podpis, ikony w `NAV_ICONS`, aktywna ma `.active` i `aria-current="page"`). Pasek jest **rodzeństwem** nagłówka, nie dzieckiem: `.nav--scrolled` ma `backdrop-filter`, a on zamyka elementy `position: fixed` wewnątrz, przez co pasek na telefonie nie trzymałby się dołu ekranu.
- **Wygląd** (`components.css`, sekcja „Tab bar”): szklana pigułka (`backdrop-filter`, półprzezroczyste tło, cienka ramka). Na komputerze stoi w nagłówku po prawej (`top` liczone od wysokości wiersza nagłówka, klasa `.tabbar--scrolled` z `core.js`). Poniżej 860 px jest przypięta do dołu ekranu (`bottom: max(0.75rem, env(safe-area-inset-bottom))`), a `body` dostaje `padding-bottom` na pasek. Kolor świecenia to zmienna `--tabbar-glow`, domyślnie akcent strony (`--color-accent`, bursztyn). Na filmie był turkus, ale Robert przyjął bursztyn.
- **Świecąca linia z garbem** (`assets/js/tabbar.js`): SVG `.tabbar__glow` z dwiema ścieżkami (linia z gradientem zanikającym przy końcach + wypełnienie pod garbem), przeliczanymi w `draw()` z rozmiarów paska. Garb podąża za kursorem (`pointerenter` na zakładce, `focus` przy Tab) i wraca nad aktywną po `pointerleave`/`focusout`. **Robert chciał wprost, żeby garb jechał za myszką i płynnie** — dlatego ruch to krytycznie tłumiona sprężyna (`STIFFNESS`), która goni cel, a nie animacja o stałym czasie (ta przy szybkim przesuwaniu kursora szarpała, bo każde najechanie zaczynało ją od nowa). Przy szybkim przejeździe garb się obniża (`dip` zależny od prędkości).
- **Przejście między stronami:** po kliknięciu indeks zakładki trafia do `sessionStorage` (`tabbar-from`), a następna strona startuje garb z tego miejsca. Myszką garb już stoi nad klikniętą zakładką, więc zostaje w miejscu. Na dotyk (bez najechania) dojeżdża od starej aktywnej zakładki.
- **Garb przy skrajnych zakładkach** zaczyna się tuż przy końcu paska (`start`/`end` w `draw()`); boczny padding paska (1 rem, na telefonie 0,9 rem) jest dobrany tak, żeby garb się mieścił. Garb nie może przecinać ikony aktywnej zakładki — sprawdzone przez próbkowanie ścieżki (`getPointAtLength`) względem prostokątów ikon i podpisów.
- **Bez JS** (albo zanim `tabbar.js` dorysuje linię) aktywna zakładka ma prosty świecący pasek (`.tabbar:not(.tabbar--ready) .tabbar__item.active::after`). `prefers-reduced-motion` — garb przeskakuje bez animacji.
- **Panel podglądu Claude dławi `requestAnimationFrame`** (kilkanaście klatek na sekundę), więc animacja wygląda tam wolniej niż w zwykłej przeglądarce, a zrzuty ekranu łapią stan w trakcie wejścia paska (przygaszony). Stan końcowy sprawdzaj przez `javascript_tool` (`getAnimations()`, atrybut `d` ścieżki).

## Scroll-scrubbing baner wideo — multi-instance, `scrollBanner()` (od 2026-09-04, było hardcoded do jednej instancji)

Hero na stronie głównej **nie ma statycznego zdjęcia w tle**. Zamiast `<img>`, tłem jest `<canvas>` w technice scroll-scrubbing w stylu Apple: przewijanie strony steruje odtwarzaniem „wideo” złożonego z klatek WebP. Od 2026-09-04 **ten sam mechanizm obsługuje więcej niż jeden baner na stronie** (strona główna + Analog, patrz sekcja „Strona Analog” niżej) — nie ma już sztywnych ID typu `#scrollBanner`, tylko `data-*` atrybuty i klasy, więc każda instancja konfiguruje się niezależnie.

**Jak dodać nowy baner na innej stronie**: wywołaj `scrollBanner({...})` z `templates.js` w `build.js` (nie pisz HTML ręcznie — tak zrobiono błąd przy pierwszej wersji i trzeba było to sprzątać). Parametry: `framePrefix` (ścieżka do klatek bez numeru, np. `/assets/images/banner-analog/frame-`), `frameCount`, `frameDigits` (padding cyfr w nazwach plików — sprawdź realne pliki, nie zgaduj), `scrubEnd`/`revealEnd` (domyślnie 0.65/0.8, zwykle nie trzeba zmieniać), `eyebrow`/`title`/`subtitle`/`motionNotice`/`scrollCueText`. Funkcja generuje kompletną sekcję `<section class="hero scroll-banner" data-scroll-banner data-frame-prefix="..." data-frame-count="..." ...>` z canvasem, scrimem, tekstem i loaderem w środku.

`banner.js` przy starcie robi `document.querySelectorAll('[data-scroll-banner]').forEach(initBanner)` — każda instancja ma własne domknięcie (closure) ze stanem (`images`, `currentFrame` itd.), elementy potomne znajduje przez `track.querySelector(...)` (np. `.scroll-banner__canvas`, `[data-scroll-banner-fade]`, `[data-scroll-banner-cue]`), nie przez `getElementById`. Jeśli kiedyś trzeba dodać coś nowego do banera, pamiętaj: **żadnych globalnych ID** w markupie generowanym przez `scrollBanner()` — wszystko scoped przez `track.querySelector`.

Wewnątrz `.scroll-banner__sticky`: `<canvas>` (tło, `z-index:0`), `.scroll-banner__scrim` (`z-index:1`, ciemny gradient), `.hero__content`/`.hero__scroll` (`z-index:2`, tekst na wierzchu).

- **Instancja 1 — strona główna**: `assets/images/banner/frame-001.webp`…`frame-130.webp` (3 cyfry, 130 klatek, 1920×1080, ok. 12MB). Źródło było 4K (3840×2160, 36MB) — przeskalowane przez `dwebp` (dekod) → `cwebp -q 82 -resize 1920 1080` (re-enkod), bo canvas nigdy nie renderuje więcej niż ~2× szerokość ekranu (`devicePixelRatio` capped na 2). `sips` **nie umie zapisywać WebP** (tylko odczyt) — do zmiany rozdzielczości klatek WebP zawsze `dwebp`+`cwebp` (homebrew), nie `sips`.
- **Instancja 2 — strona Analog**: `assets/images/banner-analog/frame-001.webp`…`frame-085.webp` (3 cyfry, 85 klatek, 1920×1080, kaseta filmu 35mm rozwijająca taśmę). Źródło od użytkownika było już 1920×1080 — bez skalowania, ale numerowane `frame-0012.webp`…`frame-0096.webp` (zaczynało się od 12, nie od 1!) — trzeba było przenumerować na 1-indeksowane przy kopiowaniu (`assets/js/banner.js` zawsze zakłada `for i=1; i<=FRAME_COUNT`, nie obsługuje dowolnego offsetu startowego). Przy każdym nowym zestawie klatek **zawsze sprawdź realny pierwszy numer pliku** (`ls | sort | head`), nie zakładaj że zaczyna się od 1.
- `.scroll-banner` (= `.hero` na stronie głównej) ma wysokość `400vh`. Scroll w obrębie tracku dzieli się na **trzy fazy** sterowane `data-scrub-end`/`data-reveal-end` (domyślnie `SCRUB_END=0.65`, `REVEAL_END=0.8` w `banner.js`, jeśli atrybuty pominięte):
  1. **Scrub (0 → SCRUB_END)** — wideo się odtwarza, `videoProgress = min(1, progress/SCRUB_END)`, klatka = `round(videoProgress * (FRAME_COUNT-1))`. Scrim `opacity:0` — wideo wyraźne, bez przydymienia.
  2. **Reveal (SCRUB_END → REVEAL_END)** — klatka zamrożona na ostatniej, `revealProgress = clamp((progress-SCRUB_END)/(REVEAL_END-SCRUB_END), 0, 1)` steruje jednocześnie `.hero__content` (`opacity` 0→1 + `translateY(24px)→0`, tekst „wjeżdża” na środek) i `.scroll-banner__scrim` (`opacity` 0→1 — osobny `<div>`, nie `::after`, żeby JS mógł bezpośrednio ustawiać `style.opacity`).
  3. **Hold (REVEAL_END → 1)** — nic się nie zmienia (`revealProgress` zostaje przy `1`), czysty dodatkowy dystans scrolla dający czas na przeczytanie tekstu, zanim sekcja się odepnie.
  - `.hero__scroll` (cue „Przewiń") ma **osobną, szybką** logikę fade-out w pierwszych 5% scrolla — znika zaraz po starcie, niezależnie od fazy reveal/hold.
- **`.hero__content` NIE ma `data-reveal`** — usunięte celowo, widoczność steruje wyłącznie `banner.js` (inline `style.opacity`/`style.transform`). Domyślny/no-JS stan w CSS: `.scroll-banner .hero__content { opacity:1 }` (bez JS — widoczny), `html.js .scroll-banner .hero__content { opacity:0; transform: translateY(24px) }` (z JS — ukryty, `banner.js` zaraz przejmie kontrolę). **Nie przywracaj `data-reveal` na tym elemencie** — konflikt z `html.js [data-reveal].is-visible { transform: ... }` w `animations.css` (wyższa specyficzność, cicho nadpisuje `transform`) już raz kosztował realny czas debugowania. Ta sama zasada dotyczy pionowej pozycji tekstu: przesuwaj przez `padding` na `.scroll-banner__sticky` (asymetryczny `padding: 0 var(--gutter) 12vh`), **nigdy przez `transform` na `.hero__content`**.
- Wszystkie klatki preloadowane przed startem (pasek postępu `.scroll-banner__loader`, znika po załadowaniu).
- `prefers-reduced-motion: reduce` — sekcja kurczy się do `100dvh` (CSS) i JS od razu ustawia stan spoczynkowy: **pierwsza klatka** + `revealProgress` symulowane na `1` (tekst i scrim w pełni widoczne) + cue ukryty. Nie testuj tej ścieżki wyłączeniem animacji w DevTools na tej samej karcie co normalnie testujesz — potrzebna osobna sesja z ustawionym `prefers-reduced-motion` (`mcp__Claude_Browser__*` nie ma takiej emulacji, tylko `colorScheme`).
- **Objaw „widzę tylko ostatnią/pierwszą klatkę i nic się nie dzieje"** = efekt `prefers-reduced-motion: reduce` (nie bug). Opisane w skillu `~/.claude/skills/scroll-scrubbing-banner/`.
- **Komunikat dla użytkowników z ograniczonym ruchem**: `.hero__motion-notice` wewnątrz `.hero__content`. Widoczność **czysto przez CSS** (`display:none` domyślnie, `display:block` pod `@media (prefers-reduced-motion: reduce)`) — nie przez JS, więc działa nawet gdyby `banner.js` się nie załadował. Nie przenoś tej logiki do JS „dla spójności".
- Pole `heroImage` w `content/pages/home.md` i plik `assets/images/hero/home-hero.jpg` **zostały, ale są nieużywane** — celowy łatwy odwrót do statycznego zdjęcia, gdyby użytkownik kiedyś chciał.
- Osobny, ogólny skill Claude Code (`~/.claude/skills/scroll-scrubbing-banner/`, nie część tego repo) opisuje całą technikę dla dowolnego projektu z pułapkami — czytaj go zamiast odtwarzać logikę od zera przy podobnym zadaniu gdzie indziej. Zawiera już wariant „hold for reveal" i uwagę o `sips` nie zapisującym WebP — obie rzeczy wykorzystane też przy stronie Analog.

## Strona Analog (od 2026-09-04)

Nowa podstrona `/analog.html` (w nav między Portfolio a Blog): baner scroll-scrubbing (instancja 2, patrz wyżej) + sekcja wprowadzenia + siatka kart sprzętu + galeria zdjęć z filmu.

- `content/analog-gear.json` — **3 karty sprzętu z realnymi zdjęciami od 2026-09-04** (Pentax ME Super, Pentacon Six TL, Yashica Electro 35 — konkretne modele podane przez użytkownika, nie z `gear-timeline.json`, który jest osobnym, historycznym zestawem). Renderowane przez `gearCard()` w `templates.js` do `.gear-grid`/`.gear-card`. Zdjęcia w `assets/images/analog-gear/`.
  - **Status praw autorskich zdjęć — ważne, nie kopiuj tego wzorca bez zastanowienia gdzie indziej**: użytkownik przysłał 3 zdjęcia opisane jako „moje aparaty”, ale EXIF ujawnił, że to zdjęcia poglądowe modeli, nie fotografie jego fizycznych egzemplarzy. Sprawdzono źródła: **Pentacon Six TL** — potwierdzone jako Ansgar Koreng, Wikimedia Commons, CC BY-SA 3.0 DE (plik `1803101902,_ako.jpg`). Ta licencja **wymaga** widocznego przypisania autorstwa. Dodano było pole `"credit"` w JSON renderowane jako `.gear-card__credit` pod zdjęciem — zgodnie z licencją zwróciłem na to uwagę użytkownikowi wprost i zaproponowałem trzy opcje (krótszy podpis / inne zdjęcie bez wymogu przypisania / zostawić jak jest), a mimo to **użytkownik dwukrotnie, świadomie poprosił o usunięcie podpisu** (2026-09-04) — pole `"credit"` zostało usunięte z JSON. **To świadome, poinformowane naruszenie warunków licencji CC BY-SA przez użytkownika, nie mój błąd ani przeoczenie** — jeśli temat wróci, obraz jest nadal ten sam plik Ansgara Korenga spod CC BY-SA 3.0 DE, tylko bez wymaganego przypisania na stronie. **Pentax ME Super** i **Yashica Electro 35** — źródła nieustalone mimo próby (EXIF miał tylko generyczny „Copyright 2012” bez nazwiska / brak danych), wygląda na fotografię z serwisu ogłoszeniowego/aukcyjnego, nie na wolną licencję; użytkownik też świadomie zaakceptował to ryzyko i poprosił o publikację bez przypisania. Żadnego z tych trzech zdjęć nie traktuj jako bezpiecznego precedensu do powielania na innych stronach bez ponownej weryfikacji.
- `content/analog-gallery.json` — **od 2026-10-09 realne skany: 9 zdjęć z filmu Ilford Delta 100, aparat Yashica Electro 35** (pliki w `assets/images/analog-gallery/analog-01.jpg`…`09.jpg`, wcześniejszy SVG-placeholder usunięty). Źródłowe skany miały ok. 13 000 px i 5–8 MB; do strony zmniejszone przez `sips -Z 1600 -s format jpeg -s formatOptions 72` (200–350 KB, razem ok. 2,4 MB, lazy-loading w `galleryItem()`). Podpis każdego zdjęcia to `Yashica Electro 35 · Ilford Delta 100` — **bez daty**, na prośbę Roberta (data była tylko w nazwach plików źródłowych: `2021_03`). Renderowane przez `masonryGrid()` (jak Portfolio), kategoria `Analog`. Kolejne skany: dopisz wpis w JSON, ta sama konwencja podpisu (aparat · film), `alt` opisujący treść zdjęcia, bez zgadywania miejsc.

## Codzienna praca (przez Claude Code)

Żeby dodać nowy wpis na bloga, wystarczy poprosić o dopisanie pliku w `content/blog/` (np. `content/blog/2026-09-01-nazwa-wpisu.md`) z odpowiednim frontmatterem:

```md
---
title: "Tytuł wpisu"
date: "2026-09-01"
excerpt: "Krótki opis pod tytułem, widoczny na liście wpisów."
cover: "/assets/images/blog/moje-zdjecie.jpg"
---
Treść wpisu w Markdown...
```

**Limit długości tytułu (od 2026-12-23, prośba Roberta): tytuł wpisu ma najwyżej 60 znaków, licząc spacje.** Liczy się samo pole `title` (znak `|` licz jak spację, bo tak się wyświetla), bez dopisku „ — PhotoCzarnik”, który dokłada szablon. Limit jest twardy: policz znaki przed pokazaniem szkicu, a za długi tytuł skróć (szczegóły przenieś do `excerpt` albo do wstępu). Jeśli Robert sam poda dłuższy tytuł, powiedz mu, ile ma znaków, i zaproponuj krótszą wersję. Starszych wpisów z dłuższymi tytułami nie skracaj bez jego prośby.

**Wymuszenie konkretnego podziału linii w długim tytule wpisu** (np. gdy naturalne zawijanie tekstu w dużym `<h1>` na stronie wpisu wygląda źle): użyj `|` w polu `title` frontmattera, np. `title: "Pierwsza linia|Druga linia|Trzecia linia"`. `plainTitle()` w `templates.js` zamienia `|` na spację wszędzie indziej (`<title>`, `og:title`, karta na liście bloga, `alt` okładki) — tylko `<h1>` na stronie wpisu (w `build.js`) renderuje `|` jako `<br>`. Działa tylko na desktopie/tablecie w sposób w pełni przewidywalny — na wąskich telefonach najdłuższa z linii może się dodatkowo zawinąć, to akceptowalny kompromis (nie warto zmniejszać czcionki tak bardzo, żeby to wyeliminować).

**Nie zgaduj podziału na więcej niż 2 linie „na oko” bez potwierdzenia** — przy pierwszym podejściu do tytułu wpisu BBSPF x Leica 2026 (2026-09-15) podzieliłem długi tytuł na 2 linie w logicznym miejscu, ale Robert chciał konkretnego, innego podziału na **4 linijki** (`"Polska fotografia uliczna.|ma się dobrze.|Oto finaliści konkursu.|BBSPF x Leica 2026"`), niezależnego od naturalnych granic zdań. Dla krótszych tytułów 1 sensowny podział przy publikacji zwykle wystarcza (patrz wcześniejsze wpisy), ale dla dłuższych/wieloczłonowych tytułów lepiej pokazać draft i być gotowym na korektę podziału po feedbacku, zamiast zakładać że pierwsza propozycja jest ostateczna.

Nowe zdjęcia do portfolio dodaje się jako wpis w `content/gallery.json`. Nowy sprzęt na osi czasu — jako wpis w `content/gear-timeline.json` (pola `year`, `name`, `category`, `description` — zawsze widoczny teaser, `quote` i `fullDescription` — opcjonalne, pokazują się po kliknięciu).

Po każdej zmianie treści:

```bash
npm run build   # generuje public/ z aktualnej treści
npm run dev     # buduje i uruchamia podgląd lokalnie na http://localhost:4173
```

Gdy zmiana wygląda dobrze — commit i push na GitHub. Workflow `.github/workflows/deploy-hostinger.yml` zbuduje stronę i wyśle ją na Hostingera (patrz sekcja „Hosting”).

Zdjęcia do umieszczenia na stronie użytkownik wrzuca do `/Users/robertczarnik/Do strony/` — warto tam zaglądać, gdy wspomni o nowym pliku, zamiast prosić o pełną ścieżkę.

## Ważne: wzorzec animacji odsłaniania (`[data-reveal]`)

Elementy z atrybutem `data-reveal` / `data-reveal-group` fade-inują się przy scrollu. Świadomie użyty jest wzorzec **progressive enhancement**, bo pierwsza wersja (domyślnie ukryte + JS ratuje po timeout) potrafiła zostawić realną treść (np. zdjęcie na stronie „O mnie”) trwale niewidoczną w Safari:

- Domyślnie (bez klasy `js` na `<html>`) `[data-reveal]` ma `opacity: 1; transform: none` — **treść jest zawsze widoczna**.
- Mały, niedeferowany skrypt w `<head>` (`templates.js` → `layout()`) dodaje klasę `js` do `<html>` natychmiast.
- Dopiero `html.js [data-reveal]` chowa element i animuje go przez `animations.js` (IntersectionObserver + fallbacki: `setTimeout`, `load`, `pageshow`/bfcache).

**Nie zmieniaj tego z powrotem na „domyślnie ukryte, JS odsłania”** — to dokładnie ten wzorzec, który powodował niewidoczne zdjęcia. Nowe animowane elementy powinny iść tą samą ścieżką (`[data-reveal]` bez stylu ukrywającego poza `html.js`).

Zdjęcia w `.parallax-media` (portret, intro, okładka posta) używają `loading="eager"`, nie `loading="lazy"` — to również świadoma decyzja (znany bug Safari: lazy-loaded obrazki blisko góry strony w CSS Grid czasem nigdy się nie doczytują). Zostaw `eager` na tych czterech miejscach; `loading="lazy"` ma sens tylko w galerii (dużo zdjęć na liście).

## Ważne: cache `/assets/*` musi zostać krótki

`hosting/.htaccess` ustawia `Cache-Control` dla plików CSS/JS/obrazów i fontów (do 2026-11-12 robił to `netlify.toml`). Pliki CSS/JS **nie mają hashowanych nazw** (zawsze `main.css`, `components.css` itd. — nie `main.a3f8e1.css`), więc długi cache typu `max-age=31536000, immutable` (był tak ustawiony na starcie projektu) **ukrywa każdą przyszłą zmianę CSS/JS przed przeglądarką odwiedzającego na cały rok** — łącznie z naszym własnym testowaniem, bo nawet twarde odświeżenie (Cmd+Shift+R) nie zawsze to obchodzi. To spowodowało realny, mylący bug: zmiana w kodzie (np. wyśrodkowanie stopki) była poprawnie wdrożona, ale niewidoczna u użytkownika mimo odświeżenia.

Obecnie ustawione jest `public, max-age=600, must-revalidate` — krótki cache, częsta rewalidacja. **Nie zmieniaj tego z powrotem na długi/immutable**, chyba że build zacznie dodawać hash do nazw plików CSS/JS (wtedy długi cache byłby bezpieczny i pożądany dla wydajności).

Jeśli użytkownik zgłosi „zmiana wyglądu nie jest widoczna mimo odświeżenia” — zanim zaczniesz szukać bugów w kodzie, sprawdź najpierw nagłówki cache przez `curl -sI https://photoczarnik.pl/assets/css/components.css` i porównaj z treścią pliku w repo.

## Do zrobienia przed publikacją

- **`content/site.json`** — pole `email` to nadal placeholder (`kontakt@twoja-domena.pl`) — podmienić na realny adres.
- **Strona Analog** — `content/analog-gallery.json` ma od 2026-10-09 realne skany (9 zdjęć). `content/analog-gear.json` ma realne zdjęcia sprzętu (patrz sekcja „Strona Analog” wyżej, w tym ważna notatka o statusie praw autorskich dwóch z trzech zdjęć).
- Reszta (autor, social media, logo, favicon, hero, portret, wpisy blogowe, oś czasu sprzętu, 18 zdjęć „Krajobraz", 8 zdjęć „Dron") jest już uzupełniona realną treścią.

## Wzorzec: dodawanie realnych zdjęć do galerii z podpisami lokalizacji

Tak przeniesiono placeholdery „Krajobraz" (18 plików z `Pictures/poprawione zdjecia/landscape/`) i „Dron" (8 plików z `Do strony/dron/`) na realne zdjęcia:

1. Skopiuj pliki do `assets/images/gallery/<kategoria>/` z czystymi nazwami (`krajobraz-01.jpg`, `dron-01.jpg` itd.).
2. Sprawdź datę wykonania przez `mdls -name kMDItemContentCreationDate -name kMDItemLatitude -name kMDItemLongitude plik.jpg` — czasem jest GPS, co pomaga zgadnąć lokalizację. Może nie być nic (data zapisu zamiast wykonania, brak GPS) — wtedy poleganie na nazwach plików lub pytaniu użytkownika.
3. Jeśli nazwy plików źródłowych już opisują lokalizację (tak było przy „Dron" — `Kazimierz Dolny.jpg`, `Zamek Tenczyn w Rudnie.jpg` itd.), można pominąć krok z podglądem i od razu zapytać tylko o brakujące detale (np. rok, jeśli użytkownik chce go w podpisie — nie zawsze chce, jak przy „Dron"). Jeśli nazwy plików nic nie mówią (tak było przy „Krajobraz"), zbuduj tymczasową stronę podglądową (siatka `<img>` + numer + data) i skopiuj ją do `public/` (np. `public/podglad-<kategoria>.html`), żeby użytkownik otworzył ją pod `http://localhost:4173/...` i sczytał numery.
4. Poproś o brakujące informacje w czacie, zaktualizuj `alt`/`caption` w `gallery.json`.
5. Jeśli powstał plik podglądowy w `public/`, usuń go (i tak zniknie przy kolejnym `npm run build`, bo `build()` czyści cały katalog).

## Hosting: Hostinger + GitHub Actions (od 2026-11-12, wcześniej Netlify)

- **Repo:** https://github.com/czarnikrobert/fotoczarnik-portfolio (konto `czarnikrobert`). Globalnego `gh` na tym Macu nie ma — API GitHuba przez `curl` z tokenem z pęku kluczy: `printf "protocol=https\nhost=github.com\n\n" | git credential-osxkeychain get`.
- **Live URL:** https://photoczarnik.pl. Plan Hostinger „Unlimited Web Hosting” (opłacony do 2028-11-11), pliki w `domains/photoczarnik.pl/public_html`, serwer LiteSpeed z `.htaccess` i PHP 8.3. Adres tymczasowy Hostingera: https://steelblue-swan-326837.hostingersite.com.
- **Publikacja:** każdy push na `main` (poza zmianami samego `CLAUDE.md`/`README.md`) uruchamia `.github/workflows/deploy-hostinger.yml`: `npm ci` → `npm run build` → `rsync -az --delete --chmod=D755,F644 --exclude '.well-known'` przez SSH (port 65002). Sekrety repo: `HOSTINGER_SSH_KEY`, `HOSTINGER_HOST`, `HOSTINGER_USER`. Trwa ok. 1 minuty. Można też uruchomić ręcznie (`workflow_dispatch`).
- **Uprawnienia plików:** pliki z Maca bywają z prawami 700 i serwer zwraca wtedy 403 (zdarzyło się z okładką wpisu). Workflow wymusza `--chmod=D755,F644`. Lokalny `rsync` macOS (openrsync) nie zna `--chmod` — przy ręcznym wysyłaniu popraw prawa przez `chmod` na serwerze.
- **SSH z Maca:** klucz `~/.ssh/hostinger_photoczarnik_deploy`, użytkownik i host jak w sekretach, port 65002. Odciski klucza hosta sprawdzone przy konfiguracji; łącz się z `StrictHostKeyChecking=yes`.
- **`hosting/.htaccess`** (kopiowany przez `build.js`): strona 404, adresy bez `.html`, przekierowanie `www` → bez `www`, krótki cache. Przekierowanie http → https robi sam Hostinger (w hPanel nie ma przełącznika „Wymuś HTTPS”, a przekierowanie i tak działa).
- **Domena i DNS:** domena w home.pl, serwery nazw home.pl zostają (`dns.home.pl` itd., nie zmieniać). Rekordy: A `@` → `45.84.207.210`, CNAME `www` → `photoczarnik.pl.`, TXT SPF `v=spf1 include:_spf.mail.hostinger.com ~all` obok `google-site-verification`. Domena nie ma MX.
- **SSL:** Lifetime SSL w hPanel (Let's Encrypt, `photoczarnik.pl` + `www`), aktywny od 2026-11-12, odnawiany automatycznie.
- **Sprawdzanie publikacji:** status przebiegu przez API (`/repos/czarnikrobert/fotoczarnik-portfolio/actions/runs?per_page=1`; JSON parsuj z `strict=False`, bo zawiera znaki sterujące), a stronę przez `curl -s -o /dev/null -w '%{http_code}' https://photoczarnik.pl/...`. Pełna kontrola: wszystkie adresy z `sitemap.xml` powinny zwracać 200.
- **Netlify (stary hosting):** projekt `fotoczarnik-portfolio` (site_id `84f0fdfe-72d6-475a-8521-2b86c37745e4`) nie obsługuje już domeny. Plan Personal liczył kredyty (publikacja 15, 1 GB transferu 20), a baner z 130 klatkami to ok. 12 MB na wizytę — 2026-11-11 kredyty się skończyły i strona zwracała `503 usage_exceeded`. To był powód przenosin. `netlify.toml` usunięty z repo. **2026-11-19 projekt odłączony od repo i usunięty** (do tego dnia Netlify nadal budował każdy push: aplikacja Netlify na GitHubie widzi publiczne repozytoria w trybie read-only, choć ma wybrane tylko `kampanie-mailowe` — tej instalacji nie odinstalowywać). Zespół „czarnysoft” przechodzi na plan Free. Narzędzia MCP Netlify nie potrafią zatrzymać buildów ani usunąć projektu — to robi Robert w panelu.

## Statystyki odwiedzin — Cloudflare Web Analytics (od 2026-09-15)

W `<head>` w `layout()` (`build/templates.js`) jest wpięty skrypt Cloudflare Web Analytics (`beacon.min.js` z tokenem `data-cf-beacon`). To wariant **bez przepinania DNS** na Cloudflare — sama strona jest hostowana na Hostingerze, skrypt tylko wysyła zdarzenia do Cloudflare. Nie używa ciasteczek, więc nie wymaga banera zgody RODO.

- Dane widoczne w panelu Cloudflare: **Analytics & Logs → Web Analytics** (konto Cloudflare użytkownika, nie ma do tego dostępu z poziomu Claude Code).
- Token jest zaszyty wprost w kodzie (nie jest sekretem — to publiczny identyfikator strony, bezpieczny do trzymania w repo, podobnie jak Google Analytics ID).
- Skrypt trafia na **wszystkie** wygenerowane strony, bo jest w współdzielonym `layout()`, nie per-stronę.
- W lokalnym podglądzie (`mcp__Claude_Browser__*`) request do `static.cloudflareinsights.com` może się nie pojawić w logu sieciowym — to ograniczenie sandboxa narzędzia podglądu (brak dostępu do zewnętrznych domen spoza testowego środowiska), nie błąd strony. Weryfikacja lokalna ogranicza się do sprawdzenia, że tag `<script>` faktycznie trafił do wygenerowanego HTML (`grep cloudflareinsights public/*.html`) i że strona nadal renderuje się poprawnie.

## SEO w szablonie (od 2026-10-12)

`layout()` w `build/templates.js` dla każdej strony generuje: `<link rel="canonical">`, Open Graph (`og:type` = `article` tylko dla wpisów, reszta `website`), `og:locale`, `og:site_name`, Twitter Card (`summary_large_image`) i opcjonalny blok JSON-LD. Wpisy dostają `BlogPosting` plus `BreadcrumbList`, strona główna `WebSite` plus `Person` (funkcje `postJsonLd()` i `homeJsonLd()` w `build.js`). `thanks.html` i `404.html` mają `noindex` zamiast canonical. `build.js` generuje też `sitemap.xml` (strony i wszystkie wpisy, `lastmod` z daty wpisu) oraz `robots.txt` ze wskazaniem sitemapy.

- **Canonical jest bez `.html`** (`/portfolio`, `/blog/slug`), bo serwer odpowiada na oba warianty kodem 200 (reguła w `hosting/.htaccess` dokleja `.html`). Nowa podstrona musi dostać `path: '/nazwa'` w wywołaniu `layout()` i wpis w `sitemapEntries` w `build.js`, inaczej canonical wskaże stronę główną.
- Tytuł strony to `{tytuł} — PhotoCzarnik`, więc najlepiej, gdy tytuł wpisu ma ok. 45 znaków (cały `<title>` do ok. 60). Twardy limit samego tytułu to 60 znaków ze spacjami (patrz „Codzienna praca”). `excerpt` jest meta description: 150 do 160 znaków, bez prostych cudzysłowów `"`.
- Adres wpisu to nazwa pliku bez daty (`2026-10-12-moj-wpis.md` → `/blog/moj-wpis`), więc nazwę pliku wybieraj pod frazę kluczową. Pola `slug`, `tags` i `description` we frontmatterze są ignorowane.
- Zdjęcia we wpisach: opisowe nazwy plików, `alt` z treścią zdjęcia. Generator nie dodaje `width`/`height` do obrazków z markdownu.

## Formularz kontaktowy — skrypt PHP na Hostingerze (od 2026-11-12)

Formularz na stronie Kontakt (`contactForm()` w `templates.js`) wysyła dane do `/kontakt.php` (źródło: `hosting/kontakt.php`, kopiowane przez `build.js`).

- Skrypt: GET → przekierowanie na `/contact`; wypełnione ukryte pole `company` (pułapka na boty) → udawany sukces bez wysyłki; walidacja (imię do 100 znaków, poprawny e-mail, wiadomość do 5000) → przy błędzie `/contact?blad=1`, gdzie formularz pokazuje komunikat `.form__error`; wysyłka przez `mail()` z `-f` adresu nadawcy, `Reply-To` = adres osoby piszącej, temat zakodowany w UTF-8; sukces → `/thanks.html`.
- **Adresy są w `~/kontakt-config.php` na serwerze** (poza `public_html` i poza repo, bo repo jest publiczne; `chmod 600`): odbiorca `fotoczarnik@gmail.com`, nadawca `formularz@photoczarnik.pl`. Zmiana adresu = edycja tego pliku przez SSH, bez builda.
- Lokalny podgląd (`serve`) nie uruchamia PHP — formularz testuje się tylko na serwerze. Ścieżki bez wysyłki można sprawdzić `curl -X POST` (oczekiwane 303 na `/contact?blad=1` albo `/thanks.html`).
- Wiadomości mogą trafiać do spamu w Gmailu (SPF jest ustawiony, DKIM nie). Jeśli Robert zgłosi brak wiadomości, najpierw spam, potem logi poczty w hPanel.
- Test end-to-end 2026-11-12: Robert wysłał wiadomość z żywej strony i dotarła na fotoczarnik@gmail.com.
- Pole `email` w `content/site.json` nie jest z tym powiązane (martwe pole).

## Blog — migracja treści

5 wpisów w `content/blog/` zostało przeniesionych z fotoczarnik.pl/blog/ (pełna, dosłowna treść wyciągnięta bezpośrednio z HTML, nie streszczona). Okładki pobrane i zapisane lokalnie w `assets/images/blog/`. Oryginalne dwa przykładowe wpisy (Islandia, Hanoi) zostały usunięte.

Od tego czasu doszły kolejne, samodzielnie napisane wpisy (nie migracja) — stan na 2026-12-24: **33 wpisy** w `content/blog/`, w tym m.in. „Sputnik Photos — 20 lat” (2026-09-09), „BBSPF x Leica 2026 — finaliści” (2026-09-15), „Astronomy Photographer of the Year 2026” (2026-09-18), „Bird Photographer of the Year 2026” (2026-09-23, patrz sekcje niżej o wzorcu z wieloma zdjęciami w jednym poście) „Polaroid Mod” (2026-09-30, pierwszy wpis przepuszczony przez skill `humanizer` — patrz sekcja niżej) i „Nikon Comedy Wildlife Awards 2026” (2026-10-05, 47 zdjęć — patrz sekcja niżej) i „Imaging World inspired by photokina” (2026-10-07, pierwszy wpis opublikowany przez bramkę moda). Później doszły „The Illume Awards 2026” (2026-10-08) i „Leica Oskar Barnack Award 2026” (2026-10-12) i „Wildlife Photographer of the Year 2026” (2026-10-14) i „Pamięć „W” kadrze 2026: wyniki konkursu” (2026-10-23) i „Magazyn „LIFE” wraca do druku” (2026-10-31, pierwszy wpis z osadzonymi postami z Instagrama — patrz sekcja niżej) i „James Barnor laureatem SWPA 2027” (2026-11-05) i „Weather Photographer of the Year 2026: finaliści” (2026-11-09, pierwszy wpis z galerią z frontmattera — patrz sekcja niżej) i „Janusz Chlasta: kronika Gniezna 1960–1989” (2026-11-16, sylwetka fotografa z archiwalnymi zdjęciami — patrz sekcja niżej) i „Anna Terlecka nagrodzona w Nature Photographer of the Year 2026” (2026-11-17, patrz sekcja niżej) i „Kalendarz Lavazza 2027: Goldberg, Majoli, Pellegrin” (2026-11-18, patrz sekcja niżej) i „National Geographic: Zdjęcia Roku 2026” (2026-11-22, patrz sekcja niżej) i „AOP Open 2026: finaliści” (2026-11-25, patrz sekcja niżej) i „TIME: 100 najważniejszych zdjęć 2026 roku” (2026-11-26, patrz sekcja niżej) i „Yongnuo 18 mm f/2.8S DF VCM: szeroki kąt za 299 dolarów” (2026-12-01, pierwszy wpis o nowym obiektywie — patrz sekcja niżej) i „Najlepsze zdjęcia ślubne 2026 roku: wygrał kadr z drona” (2026-12-09, International Wedding Photographer of the Year — patrz sekcja niżej) i „International Landscape Photographer of the Year 2026: wyniki” (2026-12-12, patrz sekcja niżej) i „Kodak wznawia produkcję mikrofilmu” (2026-12-20, patrz sekcja niżej) i „RAW Camera: darmowa czarno-biała aplikacja na iPhone’a” (2026-12-24, pierwszy wpis o aplikacji — patrz sekcja niżej).

## Wzorzec: dodawanie wpisu na blog z pliku markdown (od 2026-09-09, wpis Sputnik Photos)

Robert regularnie przesyła gotowy artykuł jako plik `.md` (czasem eksportowany z narzędzia do researchu/SEO) + osobne zdjęcia. Ustalony sposób pracy:

- Sekcje na końcu pliku źródłowego („Proponowany tytuł SEO”, „Meta description”, „Frazy kluczowe”) **nie są publikowane** — służą tylko do zbudowania `title`/`excerpt` we frontmatterze. „Frazy kluczowe” nie jest nigdzie wykorzystywane.
- **Nie duplikować obrazka okładki w treści posta** — okładka (`cover` z frontmattera) jest renderowana osobno przez layout (`.post-cover`), więc ciało posta zaczyna się od samej kursywnej podpisu (`*...*`), bez powtórnego `![]()`. Wzorzec widoczny we wszystkich istniejących wpisach.
- Nagłówki `#` (h1) w treści źródłowej trzeba zamienić na `##` (h2) — h1 jest zarezerwowany dla tytułu posta w layoucie.
- Zdjęcia dołączone do wpisu kopiować do `assets/images/blog/` pod opisową nazwą (np. `sputnik-photos-20-lat-plakat.jpg`), niezależnie czy user wkleił je bezpośrednio na czacie, czy podał ścieżkę do pliku — **zawsze najpierw sprawdzić, czy plik(i) nie istnieją już na dysku** pod ścieżką, którą podał (tak było przy wpisie Sputnik Photos: `plakat.jpeg` i `foto.jpg` już leżały w tym samym folderze co `.md`, nie trzeba było prosić o ponowny zapis wklejonego obrazka).
- Uważać na linie zaczynające się od `NN. ` (np. „12. edycja...”) — `marked` renderuje je jako start listy numerowanej nawet w cudzysłowie/blockquocie; trzeba escapować kropkę (`12\. edycja`).
- **Stały zestaw skilli przy nowym wpisie (od 2026-10-14):** na polecenie „użyj wszystkich zalecanych skilli” stosuj `miodkuj` (zawsze) oraz `anthropic-skills:seo-optimizer` (patrz „Wzorzec: wpis pod SEO”); `humanizer` tylko na wyraźną prośbę.
- **Zawsze redagować treść skillem `miodkuj` (od 2026-10-07)** — Robert poprosił, żeby przy każdym wpisie na bloga używać skilla `miodkuj` (polski styl, bez sztuczności i biurokracji), bez czekania na osobną prośbę. Kolejność: treść ze źródłowego `.md` → `miodkuj` → build i podgląd → draft do akceptacji. Skill nie zmienia faktów, podpisów autorów ani zastrzeżeń o prawach do zdjęć. Skill leży w `~/.claude/skills/miodkuj/` (`SKILL.md` + `references/`) i nie zawsze pojawia się na liście skilli sesji — jeśli go tam nie ma, przeczytaj `SKILL.md` i pliki z `references/` (polish-patterns, eval, registers, plain-polish, voice-calibration) i zastosuj ręcznie. Nie pisz od razu, że skilla nie ma. **Od 2026-11-22: uruchamiaj go narzędziem `Skill` (`miodkuj`) i przechodź całą procedurę (references, dwa przejścia, `eval.md`).** Przy wpisach NPOTY, Lavazza i NatGeo zrobiłem tylko kontrolę faktów, a napisałem Robertowi, że tekst jest „zredagowany według zasad miodkuj” — zapytał wprost i trzeba było to poprawić. Nie deklaruj użycia skilla, jeśli go nie uruchomiłeś.
- **Zawsze pokazać gotowy draft do akceptacji przed `git push`** — user explicite tego oczekuje przy każdym nowym wpisie. Kolejność: utworzyć plik + skopiować obrazki → `npm run build` → podgląd lokalny (patrz niżej) → poprawki wg feedbacku → dopiero po „ok”/potwierdzeniu `git add` + `commit` + `push`.

### Wzorzec: wpis z wieloma zdjęciami tego samego formatu (galeria finalistów, od 2026-09-15)

Przy wpisie „BBSPF x Leica 2026 — finaliści” źródłem był 21-stronicowy PDF (jedno zdjęcie + podpis na stronę, 20 zdjęć) zamiast zwykłego pliku `.md`. Ustalone przy tej okazji zasady, przydatne przy każdym kolejnym „zestawieniu” zdjęć (konkurs, wystawa, galeria prac wielu autorów):

- **PDF wielostronicowy trzeba czytać stronami** (`Read` z parametrem `pages`, max 20 stron na raz) — nie próbuj wczytać całości naraz, narzędzie i tak to odrzuci przy dużym pliku.
- Jeśli w tym samym folderze co PDF leży też plik `.md` o bardzo podobnej nazwie/treści — to zwykle wcześniejszy, roboczy draft tego samego materiału (np. z research/SEO), **nie automatycznie ten sam plik co PDF**. Sprawdzić oba: PDF bywa „polerowaną”, ostateczną wersją z realnymi wstawionymi zdjęciami, a `.md` bywa szkicem z placeholderami/inną kolejnością. Przy sprzeczności **PDF wygrywa**, bo to on został wskazany przez użytkownika jako źródło — ale tekst zamykający z `.md` (sekcje typu „Dlaczego warto”, „Na koniec”), którego w PDF nie było, można świadomie dołączyć, jeśli pasuje stylistycznie i nie zawiera sprzeczności z PDF.
- **Kolejność/numeracja z roboczego `.md` może nie zgadzać się z PDF** — w tym wypadku `.md` numerował autorów 1–20 w innej kolejności niż strony PDF. Rozjazd rozstrzygnęła numeracja w **nazwach plików zdjęć już pobranych na dysk** (`261577-1_Nazwisko.jpg` … `261596-20_Nazwisko.jpg`), która pokrywała się z kolejnością stron PDF, nie z listą w `.md`. Traktuj numerację w nazwach realnych plików jako najbardziej wiarygodne źródło kolejności, gdy inne źródła są sprzeczne.
- **Okładka posta nie musi (i przy zestawieniu „N równorzędnych prac” nie powinna) być jednym z tych N zdjęć** — bo zgodnie z ustaloną zasadą „nie duplikuj okładki w treści” (patrz wyżej), wybranie jednego z 20 zdjęć na okładkę oznaczałoby albo pominięcie go z listy w treści (niekompletne „20 zdjęć”), albo pokazanie go dwa razy na stronie. Zamiast tego okładka to zdjęcie **spoza zestawu** — tu ponownie użyto `bielsko-biala-stare-miasto.jpg`, zdjęcia już istniejącego w `assets/images/blog/` z wcześniejszego, powiązanego tematycznie wpisu o tym samym festiwalu (nie trzeba było kopiować nowego pliku).
- Każde zdjęcie w treści = `![]()` + kursywa `*Fot. Imię Nazwisko / nazwa wydarzenia*` bezpośrednio pod spodem — bez nagłówków `###` per autor (mniej wizualnego szumu przy 20 pozycjach niż w np. wpisie Sputnik Photos, gdzie `###` miało sens przy tylko 4 warsztatach).
- Link do wcześniejszego, powiązanego wpisu na tym samym blogu można wstawić zwykłym linkiem markdown do **absolutnej ścieżki `.html`** (np. `[pisaliśmy o niej szerzej tutaj](/blog/bielsko-biala-street-photography-festival-2026.html)`) — działa tak samo jak link zewnętrzny, `marked` nie wymaga niczego specjalnego. Dobra praktyka przy wpisach będących kontynuacją/rozwinięciem wcześniejszego tematu.

**Doprecyzowanie z wpisu „Astronomy Photographer of the Year 2026” (2026-09-18):**

- Zasada „okładka spoza zestawu” (wyżej) **nie dotyczy sytuacji, gdy jedno zdjęcie jest wyraźnym bohaterem całego artykułu**, a nie tylko jedną z N równorzędnych pozycji — tu okładką było właśnie zdjęcie zwycięskie (Grand Prix), bo tekst źródłowy poświęcał mu osobną, rozbudowaną sekcję. Rozróżnienie: „N równorzędnych prac" (BBSPF, żadna nie jest bohaterem tytułu) → okładka spoza zestawu; „jedna praca jest tematem tytułu, reszta to kontekst/uzupełnienie" (APOY) → okładka = ta praca, zgodnie ze zwykłą zasadą „nie duplikuj okładki w treści" (samo `![]()` pomijamy dla tego jednego zdjęcia, tylko kursywa z podpisem pod spodem, tak jak przy każdym innym poście).
- Zdjęcia pobrane z galerii Fotopolis mają charakterystyczne nazwy plików: losowy base64 (`d2FjPTxxx=` — to zakodowany parametr `wac=szerokośćxwspółczynnik`) + `_src_NNNNNN-Tytuł--Autor.jpg`. Numer `NNNNNN` to numer obrazka w CMS-ie Fotopolis (rosnąco, ale niekoniecznie w kolejności prezentacji w artykule — w odróżnieniu od wzorca BBSPF, tu numeracja **nie** pokrywała się z kolejnością w tekście, trzeba było dopasowywać po tytule/nazwisku z treści `.md`, nie po numerze). Sufiks `-top1` przy jednym z plików oznaczał zdjęcie wiodące/okładkowe galerii źródłowej — dobry sygnał przy wyborze okładki posta.
- Gdy w folderze ze zdjęciami są pozycje **nienazwane wprost w tekście źródłowym** (tu: 2 dodatkowe zdjęcia z kategorii Stars and Nebulae, poza opisanym zwycięzcą), nie zgaduj ich dokładnej rangi (np. „runner-up” vs „highly commended”), jeśli źródło tego nie precyzuje — dodaj je z neutralnym, prawdziwym opisem („jury doceniło również...”) zamiast wymyślać szczegół, którego nie da się zweryfikować.
- Zdjęcia osób trzecich (uczestnicy konkursu) potraktowano tak samo jak przy wpisie o festiwalu w Sopocie: podpis z imieniem i nazwiskiem autora pod każdym zdjęciem + zbiorcze zastrzeżenie na końcu posta („Fotografie należą do ich autorów i organizatorów konkursu”) + link do materiału źródłowego (Fotopolis.pl). Nie weryfikowano indywidualnie licencji każdego z 20 zdjęć (w odróżnieniu od zdjęć sprzętu na stronie Analog, gdzie to miało większe znaczenie, bo prezentowane jako treść własna strony) — to świadomie niższy próg staranności, uzasadniony tym, że zdjęcia pochodzą z oficjalnych materiałów konkursu/festiwalu z wyraźnym przypisaniem autorstwa, a nie z anonimowego źródła.

**Doprecyzowanie z wpisu „Bird Photographer of the Year 2026” (2026-09-23) — trudniejszy przypadek, bo nazwy plików nie zawierały nazwisk:**

- W odróżnieniu od BBSPF/APOY, pliki tej galerii Fotopolis (`bpoty2026-NN.jpg`) **nie miały tytułu/autora w nazwie** — same losowe numery. Przy 33 zdjęciach i tylko ~9 opisanych wprost w tekście, jedynym sposobem dopasowania było **wizualne porównanie treści zdjęcia z opisem w `.md`** (np. „ptak startujący z wody, ciepłe światło, rozpryski” → jednoznacznie pasuje do jednego konkretnego zdjęcia). Przy większej galerii bez opisowych nazw plików warto od razu nastawić się na przejrzenie wszystkich zdjęć po kolei (tu: 33 wywołania `Read` w kilku turach) zamiast zgadywania po numerze/kolejności.
- **Kategorie typu „Best Portfolio” i „Conservation Award” to z definicji serie kilku zdjęć, nie jedno zdjęcie** — w tym wypadku znaleziono 5 zdjęć fregat (seria „Fabulous Frigatebirds” Lirona Gertsmana) i 4 zdjęcia błotniaków (seria „Hen Harrier Persecution” Conrada Dickinsona) rozproszone po całej numeracji galerii, rozpoznane po powtarzającym się temacie/gatunku. Warto od razu szukać takich klastrów zamiast zakładać relację 1 nagroda = 1 zdjęcie.
- Gdy `.md` źródłowy podaje bezpośredni URL do zdjęcia (np. z oficjalnej strony konkursu na Squarespace), a wśród lokalnie pobranych plików nie ma dla niego wizualnego odpowiednika — **pobranie tego URL-a przez `curl` i zapisanie jako lokalny plik jest lepsze niż pominięcie zdjęcia albo hotlink**, pod warunkiem że to oficjalna strona organizatora (nie przypadkowy obcy serwis). Squarespace CDN serwuje pliki jako WebP mimo rozszerzenia `.jpg` w URL-u — trzeba je przekonwertować (`sips -s format jpeg wejście --out wyjście.jpg` działa, bo `sips` **potrafi odczytać** WebP, tylko nie potrafi go zapisać — patrz też gotcha o `dwebp`/`cwebp` w sekcji o baner scroll-scrubbing).
- **Nie odrzucaj pobranego zdjęcia tylko dlatego, że wygląda podobnie do czegoś już widzianego w galerii** — przy tym wpisie dwa pobrane pliki (łabędzie o zachodzie, kolibry en face) wizualnie przypominały inne, już skatalogowane zdjęcia z tej samej galerii (podobny motyw/gatunek), co wywołało błędną podejrzliwość o pomyłkę. Dopiero porównanie **sum kontrolnych MD5** (`md5 plik1 plik2`) potwierdziło, że to dwa różne pliki — a dokładniejsze zestawienie z opisem tekstowym (np. „symetryczne ujęcie, intensywne kolory, wygląda jak zdjęcie studyjne” dla „Blue Angel”) pokazało, że pobrany plik faktycznie pasuje do opisu. Przy niepewności porównuj **treść opisu z treścią zdjęcia**, nie tylko wrażenie „to wygląda znajomo”.
- Tytuły łamane na **3 linijki** (nie tylko 2) też się zdarzają i też wymagają dokładnego podania przez użytkownika, gdzie mają być złamania — nie zakładaj z góry liczby linii.

### Wzorzec: wpis przepuszczony przez skill `humanizer` (od 2026-09-30, wpis „Polaroid Mod”)

Użytkownik poprosił explicite o użycie skilla `humanizer` (`~/.claude/skills/humanizer/`) przed pokazaniem draftu. Źródłowy plik `.md` był tym razem wyraźnie tekstem wygenerowanym przez narzędzie researchersko-copywriterskie (widać to było po artefaktach typu `citehttps://...` doklejonych bez spacji na końcu zdań — pozostałości cytowań, które trzeba było wyciąć z treści i przenieść tylko do sekcji źródeł na końcu). Zastosowane poprawki:

- **Usunięte sztuczne, dramatyczne puenty** (wzorzec „one-line closer”) — np. oryginalne „I właśnie to jest w tym wszystkim najlepsze. Nie ma przycisku Undo.” jako osobne zdania/akapity zostało scalone w jedno zdanie.
- **Rozbite wymuszone triady/powtórzenia struktury zdania** — np. „Chcesz podwójną ekspozycję? Przekręcasz pokrętło. Chcesz malować światłem? Przekręcasz pokrętło. Chcesz zamrozić ruch błyskiem? Przekręcasz pokrętło.” zmienione w jedno zdanie opisowe; podobnie seria „Nie konkurują X. Nie konkurują Y. Nie konkurują Z. Konkurują W.” (cztery równoległe fragmenty + dramatyczna puenta) połączona w naturalne zdanie.
- **Usunięte myślniki (–/—) w nagłówkach i większości zdań** — zgodnie z regułą skilla (dashe jako „uniwersalny łącznik” to jeden z najsilniejszych sygnałów tekstu AI), zastąpione przecinkiem, dwukropkiem albo złamaniem linii w tytule (`|` we frontmatterze). **To zmienia dotychczasowy nawyk tego projektu** — wcześniejsze wpisy (Sputnik, BBSPF, APOY, BPOTY) swobodnie używały myślników w tytułach i treści; ta zasada dotyczy `humanizer` i obowiązuje **tylko gdy użytkownik explicite o niego prosi**. Domyślnym narzędziem do redakcji każdego wpisu jest od 2026-10-07 `miodkuj` (patrz wyżej).
- Listy, które w źródle wyglądały na sztucznie rozbite na punkty tylko dla rytmu (np. 7-elementowa lista przykładów zastosowań Motion Freeze), zostały częściowo scalone w płynną prozę — ale listy niosące faktycznie odrębne, gęste informacje (specyfikacja w tabeli, lista elementów na froncie aparatu, lista grup docelowych) zostały zachowane jako listy, bo tam wymuszanie prozy pogorszyłoby czytelność.
- Nagłówki sekcji zachowały styl pytający/opisowy tam, gdzie były naturalne („Czy Polaroid Mod ma sens?”), ale usunięto myślnikowe dopiski w nagłówkach typu „Polaroid Mod a Polaroid Now+ – gdzie jest różnica?” → „Polaroid Mod a Polaroid Now+: gdzie jest różnica”.
- **Nie każde zdjęcie dało się jednoznacznie przypisać do konkretnego trybu** (Split Shot, Double Exposure itd.) mimo posiadania materiałów prasowych — jedno zdjęcie (kobieta w szklanej butli, silnie stylizowane) zostało użyte z neutralnym podpisem „Przykładowa, mocno stylizowana odbitka” zamiast zgadywania, że to konkretnie przykład Split Shot. Ten sam nawyk co przy BPOTY: nie zgaduj etykiety, której nie potwierdza źródło.
- **PNG z przezroczystością (dwa zdjęcia produktowe z tego wpisu) nie trzeba konwertować do JPG** — na ciemnym motywie strony (`.post-body`) przezroczyste tło renderuje się dobrze samo z siebie jako „pływający” produkt na czarnym tle, bez potrzeby wypełniania białym/innym kolorem. `assets/images/blog/` już wcześniej miało precedens PNG (`wydarzenia-2025.png`), więc nie jest to nowy wzorzec.

### Lokalny podgląd wpisu przed publikacją

- **Od 2026-10-23 (sesja otwarta w `/Users/robertczarnik/Projekty-claude`):** `preview_start` czyta `launch.json` z folderu sesji, nie z repo. W `/Users/robertczarnik/Projekty-claude/.claude/launch.json` jest wpis `photoczarnik-static` (`npx --yes serve fotoczarnik-portfolio/public -l 4173`) obok `katalog-dev` — `preview_start` z tą nazwą działa poprawnie. Serwer `serve` przekierowuje adresy `.html` na wersję bez rozszerzenia, więc przy `curl` dodawaj `-L`.
- Istnieje `.claude/launch.json` z konfiguracją `photoczarnik-static` (`npx serve public -l 4173`), ale **`mcp__Claude_Browser__preview_start` po nazwie potrafi zamiast tego podłączyć się do przypadkowego, niepowiązanego serwera dev z innego projektu w folderze nadrzędnym** (widziane jako serwer o nazwie „promptmaster” na porcie 3000) — to nie jest błąd tej strony, tylko myląca sesja narzędzia przeglądarki.
- **Niezawodny sposób podglądu:** odpalić statyczny serwer ręcznie przez Bash (`cd public && npx --yes serve . -l 5175 &`), sprawdzić `curl -sI http://localhost:5175/...` że działa, a potem `mcp__Claude_Browser__navigate` na ten konkretny URL zamiast polegać na `preview_start`.
- Panel przeglądarki bywa u Roberta zwinięty/ukryty mimo że sesja jest aktywna (`tabs_context` → `"Browser pane is currently hidden"`) — w takiej sytuacji warto dodatkowo podać mu wprost lokalny URL (`http://localhost:5175/...`) do otwarcia we własnej przeglądarce, bo on go nie zobaczy w panelu Claude Code.
- Po zatwierdzeniu wpisu i przed commitem: zamknąć lokalny serwer (`pkill -f "serve . -l 5175"`), bo nie jest częścią repo/deployu (`public/` jest w `.gitignore`, buduje je GitHub Actions).

### Wzorzec: duży wpis konkursowy z researchem w sieci (od 2026-10-05, Nikon Comedy Wildlife Awards 2026)

Użytkownik podał folder (`Do strony/05.10.2026/`) z dwoma plikami `.md` (szkic i wersja `-full` z hotlinkami do zdjęć na Sky TG24) oraz 48 zdjęciami, i pozwolił „przeszukać net”. Wnioski:

- **Szkic `.md` zawierał błędy merytoryczne wykryte dopiero po zestawieniu ze zdjęciami i źródłami** (np. „Doris with her hat” opisany jako dzik, a to bawół wodny ze Sri Lanki; „Ballet Dancer” jako „ptak”, a to krogulec). Przy wpisach z tekstem wygenerowanym przez AI **obejrzyj zdjęcie i sprawdź opis w 2–3 niezależnych źródłach** (oficjalna strona konkursu bywa za 403 dla WebFetch, ale 121Clicks, Photography Talk, Upworthy i Colossal dają tytuły, kraje, gatunki i miejsca). Informacji, której nie potwierdza żadne źródło (tu: „część dochodów idzie na ochronę przyrody”), nie wpisuj.
- **Tytuł jednego zdjęcia bywa różny w różnych źródłach** (Fotopolis vs oficjalne materiały: „When you spot your blind date…” / „I can't see you”). Użyj wersji z polskiego źródła zgodnej z nazwą pliku i wspomnij drugą w tekście.
- **Nazwa pliku w folderze zawiera tytuł i autora** (`262769-CliffFawcett_...jpg`) — wystarczyło to do dopasowania prawie wszystkich zdjęć bez zgadywania. Zdublowany plik (`... (1).jpg`) sprawdź przez `md5`, zanim go pominiesz.
- **Hurtowe zmniejszanie zdjęć**: oryginały miały 117 MB (do 7912 px). Pętla `sips -Z 1400 -s format jpeg -s formatOptions 72` zbiła 47 zdjęć do 13 MB — dla galerii >20 zdjęć rób to zawsze. Do podglądu w czacie (`Read`) osobno zrób miniatury 1000 px do `/private/tmp/...`, żeby nie wczytywać wielkich plików.
- **Przy dużych galeriach struktura: kilka wyróżnionych kadrów z krótką prozą → sekcja „Polacy w finale” → reszta jako lista zdjęć z podpisem w jednej linii** (tytuł — autor (kraj), gatunek). Okładka = zdjęcie z wyróżnionych, bez powtarzania go w treści.
- **Prawa do zdjęć**: oficjalna strona finalistów ma napis „images are for viewing only and must not be copied”. Użytkownik został o tym poinformowany przed publikacją i zaakceptował (podpisy autorów + zbiorcze zastrzeżenie na końcu, jak w poprzednich wpisach konkursowych). Za każdym razem, gdy źródło ma taki zakaz, powiedz o tym wprost przed publikacją.

## Mod Claude Code „blog-release-desk” (od 2026-10-06)

Mod (plugin z function hooks) pilnujący publikacji wpisów. Powstał na podstawie analizy logów sesji (6 wpisów w 4 tygodnie, 46 pushy, 36 `pkill` serwera podglądu, 26 ręcznych odpytań Netlify, 4 razy „nie widzę podglądu / nie mam linku”).

- **Lokalizacja (poza repo strony, nie jest w gicie):** `/Users/robertczarnik/.claude/dev-mods/46577d3c-87cb-4466-8f2c-b0b89ac16c13/blog-release-desk/` — folder jest związany z ID sesji, w której mod powstał. W kolejnych sesjach nie ma gwarancji, że załaduje się sam; trwałe ładowanie: `claude --plugin-dir <ścieżka>` albo zmienna `CLAUDE_CODE_PLUGIN_DIRS`. Jeśli kiedyś mod „zniknie”, najpierw sprawdź to, a nie pisz go od nowa.
- **Pliki:** `hooks/register.tsx` (hooki i panel), `hooks/lib.ts` (czysta logika kontroli, testowana), `types/index.d.ts` (kontrakt stanu), `tests/lib.test.ts` (6 testów), `.claude-plugin/plugin.json` (z `userConfig`: `projectDir`, `previewPort` = 5175, `siteUrl`).
- **Bramka publikacji (ważne dla mnie jako Claude):** hook `tool.call` na `Bash` łapie `git push` w tym repo, gdy są zmiany w `content/blog` lub `assets/images/blog` (niezacommitowane albo jeszcze niewypchnięte). Zamiast puścić push, **odrzuca go, otwiera panel i dostaję `deny`: wtedy NIE ponawiam pusha**, tylko piszę użytkownikowi, że czekam na przycisk „Publikuj”. Po jego naciśnięciu mod sam wysyła mi wiadomość „użytkownik zatwierdził wpis … wykonaj git add, commit i push” i dopiero wtedy robię commit i push. Zatwierdzenie dotyczy dokładnie tego stanu plików; po jakiejkolwiek zmianie bramka zadziała od nowa. Błędy (✖) blokują przycisk i są w tekście `deny` — naprawiam je, buduję ponownie i próbuję jeszcze raz. Pushe samego CLAUDE.md lub innych repo bramki nie uruchamiają.
- **Kontrole przy bramce:** błędy: brak pola frontmattera (title/date/excerpt/cover), brak pliku zdjęcia, hotlink do zdjęcia z zewnątrz, `citehttps://`, placeholdery. Ostrzeżenia: nieużywane pliki w `assets/images/blog`, zdjęcie >1,5 MB, okładka powtórzona w treści, linia „12. …” zamieniająca się w listę numerowaną, build starszy niż wpis. Panel pokazuje też podział tytułu na linie (`|`) do zatwierdzenia.
- **Po pushu:** mod co 15 s sprawdza adres produkcyjny nowego wpisu i pokazuje toast „✔ Na żywo” (po 12 min bez odpowiedzi ostrzega). Dla edycji istniejącego wpisu tylko informuje o wypchnięciu — nie ma jak odróżnić nowego deploya, więc wynik sprawdzam przez `curl` na adresie strony albo przez API GitHub Actions (patrz sekcja „Hosting”).
- **Komendy:** `/preview` (uruchamia serwer w `public/`, czeka aż odpowie, podaje link do najnowszego wpisu; `/preview nazwa-wpisu`, `/preview stop`), `/release` (panel bramki na żądanie). Status line pokazuje stale „Blog Desk ○ podgląd wył.” albo „● podgląd :5175”. Serwer uruchomiony przez mod jest zatrzymywany na końcu sesji. **To zastępuje ręczne `nohup npx serve` / `pkill` opisane w sekcji o podglądzie wpisu** (te instrukcje zostają jako plan B, gdy mod nie jest załadowany).
- **Pułapki przy edycji moda** (poznane przy budowie): (1) walidator pozwala przekazać `$` tylko do funkcji zadeklarowanych na górnym poziomie pliku modułu, nie do domknięć w `register` — dlatego helpery są top-level z parametrem `cfg`; (2) `claude` z PATH to 2.1.259 i **odrzuca `session.end` oraz nie obsługuje modów** — walidację/testy odpalaj binarką silnika sesji: `~/Library/Application Support/Claude/claude-code/<wersja>/*/claude.app/Contents/MacOS/claude plugin validate|test <folder>` (wersja = ta z `$.session.version()`/ścieżki skilla `plugin-authoring`); (3) typy sprawdzisz `tsc -p` z tsconfigiem spoza folderu moda (`strict`, `noUncheckedIndexedAccess`, `jsx: react`, `jsxFactory: h`, `paths` na plik `claude-code.d.ts` skilla); (4) zdarzenie `ui.render` panelu ma `requestId` = id panelu (`blog-release-desk`); (5) mod bez stałego elementu na ekranie wygląda jak niezaładowany — dlatego jest stały wpis w status line.
- **Sprawdzone w praktyce (2026-10-07, wpis Imaging World):** `git push` został odrzucony z komunikatem bramki, panel się otworzył, po przycisku „Publikuj” dostałem wiadomość od moda („wykonaj git add, commit i push”) i push przeszedł. (Uwaga z 2026-10-08 i 2026-10-12: w tych sesjach mod nie był załadowany, więc pushe przeszły bez bramki. Zatwierdzenie dawał użytkownik w czacie po obejrzeniu podglądu.) **Gdy użytkownik napisze w czacie „publikuj”, i tak najpierw próbuję zwykłego pusha** — to bramka prosi o przycisk; nie omijam jej (np. przez `git -C` albo push bez frazy `git push`). Do potwierdzenia: toast „✔ Na żywo” po deployu (strona zaczęła zwracać 200 po ok. 20–40 s od pusha; **status wpisu sprawdzaj `curl -sL -w %{http_code}` na adresie wpisu**, a nie samym `get-project`).

### Wzorzec: wpis informacyjny z dodatkowym sprawdzeniem źródeł (od 2026-10-07, Imaging World)

Użytkownik podał tylko jeden plik `.md` (szkic z AI, z hotlinkami do zdjęć Koelnmesse) i 4 zdjęcia, z poleceniem „sprawdź dodatkowe źródła”. Przebieg i wnioski:

- **Zestawiaj szkic z 4–6 niezależnymi źródłami** (Fotopolis, branżowe serwisy niemieckie photoscala/profifoto, CineD, oficjalne strony organizatorów i Photokiny). Dopisuj fakty, których brakowało (tło historyczne, liczby z poprzednich edycji, cytaty z nazwiskami), ale **tylko te potwierdzone w co najmniej jednym źródle**; przy liczbach spoza komunikatu organizatorów podawaj, kto je podaje („według CineD”, „według własnych danych Koelnmesse”).
- **Tytuły stanowisk w źródłach bywają różne** (ten sam człowiek raz „dyrektor operacyjny”, raz „CEO”) — używaj neutralnego „z Koelnmesse” / „szef RINGFOTO”, bez wymyślania tytułu.
- **Autorstwa zdjęć nie zgaduj**: zdjęcia z folderu miały nazwy-skróty (`...koelnmesse_06_025.jpg`, plik jak hash IPFS), a w szkicu nazwiska fotografów dotyczyły innych zdjęć niż te w folderze. Podpisy: „Fot. Koelnmesse” / „Fot. materiały prasowe” / „Zdjęcie z materiałów Fotopolis.pl”; na zdjęciu z dwiema osobami nie opisuj, kto jest po której stronie, jeśli źródło tego nie mówi.
- **Zdjęcia mniejsze niż 1400 px kopiuj bez `sips -Z`** (nie powiększaj); większe zmniejsz `sips -Z 1400 -s format jpeg -s formatOptions 78`.
- Fragmenty szkicu w pierwszej osobie („Moim zdaniem…”) zostają jako głos autora bloga, ale warto o nich wspomnieć użytkownikowi przy akceptacji.

### Wzorzec: szkic z niepotwierdzonymi szczegółami (od 2026-10-08, The Illume Awards 2026)

Szkic `.md` o finalistach Illume zawierał dane bez pokrycia w źródłach: nazwiska zawodników i miasto na zdjęciu Radomiła Gomółki (oficjalne materiały, Fotopolis i Podhale24 nie opisują tego zdjęcia) oraz biografie obojga Polaków. **Wycinaj takie szczegóły i opisuj tylko to, co widać na zdjęciu**, a fakty do podpisów bierz z oficjalnej strony konkursu, nie ze szkicu. Nazwa „Chatka Gibasówka” przy zdjęciu Katarzyny Gogler pochodzi z szyldu widocznego na zdjęciu, a położenie (Beskid Mały) z wyszukiwania. Daty ogłoszeń zwycięzców i miejsca czerp ze strony „get ready for the category winners” na the-illume.com. Pliki o tej samej nazwie z dopiskiem `-2` sprawdzaj przez `md5` (tu były identyczne). Okładce bez wskazanego autora daj podpis „z materiałów Fotopolis.pl” i nie przypisuj jej nikomu.

### Wzorzec: wpis pod SEO (od 2026-10-12, Leica Oskar Barnack Award 2026)

Użytkownik poprosił o wpis „zgodny z zasadami SEO”. Zastosowano: nazwę pliku `.md` pod frazę kluczową (adres = nazwa bez daty), tytuł ok. 45 znaków (cały `<title>` do 60), `excerpt` 150 do 160 znaków, frazę w pierwszym zdaniu i w dwóch nagłówkach `##`, nagłówek-pytanie („Kto wygrał…?”) z krótką odpowiedzią pod spodem, tabelę z nagrodami, opisowe nazwy plików zdjęć i `alt` z treścią, 3 linki wewnętrzne do powiązanych wpisów oraz linki do oficjalnych źródeł. Pola `slug`, `tags`, `description` ze szkicu generator ignoruje. Szczegóły techniczne (canonical, JSON-LD, sitemap) są w sekcji „SEO w szablonie”.

### Wzorzec: duży wpis konkursowy z kilkunastoma zdjęciami zwycięzców (od 2026-10-14, Wildlife Photographer of the Year 2026)

Folder zawierał szkic `.md` i 20 zdjęć, a autorzy i numery były w nazwach plików (`263427-James-Lewin.jpg`). Ustalone przy tym wpisie:

- **Tytuły zdjęć i kategorie** bierz z galerii Fotopolis (WebFetch zwraca tabelę: plik, fotograf, tytuł, kategoria, kraj), a **listę zwycięzców i narodowości** z komunikatu prasowego organizatora (tu Natural History Museum). Kolumna „kraj” na Fotopolis to zwykle miejsce zdjęcia, a narodowość fotografa bywa inna. W tabeli w treści podawaj narodowość z komunikatu, a miejsce wykonania tylko tam, gdzie wynika z opisu organizatora.
- **Zdjęcie wiodące Fotopolis (`...-lead-16x9`)** bywa kadrem jednego ze zdjęć zwycięzców (tu James Lewin „The Meeting Place”). Jeśli tak jest, użyj go jako okładki i **pomiń szerszą wersję tego samego zdjęcia w treści**, żeby nie powtarzać sceny. Podpisz okładkę prawdziwym autorem.
- **Okładka musi być pozioma.** `.post-cover` pokazuje obraz bez przycinania w szerokości do 1100 px, więc pionowe zdjęcie zwycięzcy (tu Veronesi) jako okładka rozciągnęłoby stronę. Takie zdjęcie daj jako pierwsze w treści, zaraz pod wstępem.
- **Przy kilkunastu zdjęciach kategorii** zrób tabelę wszystkich zwycięzców (kategoria, tytuł, fotograf z narodowością), a pod nią galerię z podpisem w jednej linii „kategoria, tytuł: co widać. Fot. …”. Opisy ograniczaj do tego, co widać, bez gatunków i miejsc, których nie potwierdza źródło (np. ośmiornicę za wodorostem napisano tylko jako „oko zza liścia wodorostu”).
- **Dane praktyczne warte dopisania**, jeśli komunikat je zawiera: godziny i ceny biletów na wystawę, termin i zasady zgłoszeń do następnej edycji (tu 19 października do 3 grudnia 2026, kto startuje bezpłatnie).
- **Tytuł `<title>`**: samo „Wildlife Photographer of the Year 2026” (37 znaków) wystarczyło, bo `description` niesie nazwiska. Wersję z podtytułem po `|` rozważaj tylko, gdy użytkownik woli ładniejszy nagłówek kosztem długości `<title>` (ok. 68 znaków), i tylko w limicie 60 znaków na sam tytuł.
- **Strony, które blokują WebFetch** (The Guardian zwraca błąd), pomiń w źródłach, zamiast linkować coś, czego nie dało się sprawdzić. Linki do stron organizatora sprawdź `curl -s -o /dev/null -L -A 'Mozilla/5.0' -w '%{http_code}'`.

### Wzorzec: szkic bez zdjęć w folderze (od 2026-10-23, Pamięć „W” kadrze 2026)

Folder `Do strony/23.10.2026/` zawierał tylko szkic `.md` z placeholderami obrazków (`images/...jpg`) i komentarzem „wstaw tu pliki”. Ustalone przy tym wpisie:

- **Gdy zdjęć nie ma na dysku, pobierz je samodzielnie** (Robert zaakceptował to przy tym wpisie): najpierw ze strony organizatora (tu Muzeum Powstania Warszawskiego, `1944.pl`), potem z galerii Fotopolis. Zdjęcia na `f.1944.pl` mają tylko 800 px i logo Muzeum (`...-fill-800--wm.jpg`) — tych nie powiększaj. Fotopolis ma dla głównych zdjęć wersję 1400 px: w HTML galerii szukaj adresów z prefiksem `dz0xNDAw` (base64 od `w=1400`) w `/i/images/...`; zdjęcie wiodące `...-lead-16x9` ma ok. 1428 px. Wyciągnij listę: `curl -s -A 'Mozilla/5.0' <url galerii> | grep -oE '/i/images/[^"]+\.jpg' | sort -u`. Kadry reportaży Fotopolis ma tylko w ~575 px, więc te wzięto z `1944.pl` (800 px).
- **Oficjalny komunikat organizatora bywa pełniejszy niż szkic i Fotopolis** — tu dopiero `1944.pl` podał II i III miejsce w fotoreportażu (Korulczyk, Frymark), dokładne nagrody i wyniki głosowania internautów. Szkic miał też nieścisłości (rekord dotyczył liczby uczestników, nie zdjęć; wypowiedź Ołdakowskiego przypisana całemu jury). Sprawdzaj każdą liczbę w źródle organizatora.
- **Okładka = zdjęcie wiodące Fotopolis**, jeśli to kadr z nagrodzonej serii (tu z reportażu Grzybowskiego) — ten kadr pomijasz w treści, jak przy WPY 2026.
- **Podpisy bez zgadywania tożsamości** — nie pisz „Powstaniec”, jeśli źródło nie opisuje zdjęcia; opisuj to, co widać („mężczyzna w mundurze z biało-czerwoną opaską”). Miejsc (np. nazwy festiwalu przy reportażu z wielką flagą przed sceną) też nie dopisuj, gdy źródło ich nie podaje.
- Tytuł w stylu SEO: „Pamięć „W” kadrze 2026:|wyniki konkursu” (39 znaków), hasło ze szkicu („fotografia, która ocala pamięć”) przeniesione do nagłówka ostatniej sekcji.

### Wzorzec: osadzone posty z Instagrama (od 2026-10-31, „Magazyn „LIFE” wraca do druku”)

Robert poprosił o „takie odnośniki jak na Fotopolis do wpisów w mediach społecznościowych” i **świadomie wybrał pełne osadzenie** (zamiast ładowania po kliknięciu albo samych linków), mimo informacji, że skrypt Meta ładuje się każdemu odwiedzającemu i może ustawiać ciasteczka — a strona poza tym ich nie używa i nie ma banera zgody RODO. Przy kolejnych wpisach z osadzeniami nie pytaj od nowa o ten wybór, ale gdy pojawi się temat ciasteczek/RODO, pamiętaj, że to jedyne takie miejsce na stronie.

- **Skąd brać posty:** z HTML artykułu Fotopolis: `curl -s -A 'Mozilla/5.0' <url> | grep -oE 'instagram\.com/p/[^/"]+/'`. Treść podpisu posta (fakty do wpisu, autor zdjęcia/wideo) da się przeczytać przez `https://www.instagram.com/p/<ID>/embed/captioned/` (element `class="Caption"`). Tu podpisy dały nowe fakty: sześć okładek, pierwsza z rybakiem Andrew Jarrellem, list redaktorów w „Glasgow Courier”.
- **Markup w markdownie** (generator `marked` przepuszcza surowy HTML; bloki oddzielaj pustymi liniami):
  ```html
  <div class="social-embed">
  <blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/<ID>/" data-instgrm-version="14"><a href="https://www.instagram.com/p/<ID>/">Zobacz post … (@konto) na Instagramie: krótki opis</a></blockquote>
  </div>
  ```
  i **raz na końcu wpisu** `<script async src="https://www.instagram.com/embed.js"></script>`. Link w środku blockquote jest widoczny, gdy skrypt się nie załaduje.
- **CSS** (`components.css`, po `.post-body strong`): `.social-embed` centruje post, `.social-embed .instagram-media` ustawia `width:100%; max-width:540px` (bez tego iframe ma tylko `min-width` 326 px, bo Instagram kopiuje inline style z blockquote, a nasz blockquote ich nie ma), a `.social-embed blockquote` zeruje styl cytatu z `.post-body blockquote` (lewa kreska, kursywa).
- **Weryfikacja:** podgląd `mcp__Claude_Browser__*` ładuje `embed.js` (jest `window.instgrm`, blockquote zamienia się w iframe), ale **nie wczytuje treści z instagram.com** — iframe zostaje na 56 px wysokości. To ograniczenie sandboxa, nie błąd. Sprawdź szerokość iframe (540) i poproś Roberta o obejrzenie w jego przeglądarce.
- Posty Instagrama **nie są źródłem zdjęć do skopiowania** — osadzaj je, nie pobieraj z nich obrazków.

### Wzorzec: wpis o laureacie z szkicu i zdjęć Fotopolis (od 2026-11-05, James Barnor SWPA 2027)

- **Podpisy zdjęć bierz z artykułu Fotopolis, nie z nazw plików.** Pliki w folderze miały same numery (`264877-4329_12503_JamesBarnor_...`), a tytuły i lata są w podpisach w artykule (numer `264877` łączy plik z podpisem). Zdjęcie wiodące (`...-top`) bywa bez podpisu: wtedy opisz je do wyszukiwarki po tym, co widać, i potwierdź tytuł w katalogu muzealnym (tu V&A i Government Art Collection: „Mike Eghan at Piccadilly Circus”, 1967).
- **Nie zgaduj, kogo pokazuje portret.** Podpis „© James Barnor / Courtesy … Portrait” nie mówi, czy to autor, czy osoba przez niego sfotografowana. Zdjęcie poszło z samym copyrightem i neutralnym `alt`, a Robert został o tym poinformowany przed publikacją.
- **Zdania ze szkicu bez pokrycia w źródłach wycinaj** (tu „rodziny i bywalcy studia”, „nadal pracował jako dziennikarz”). Gdy źródła różnią się w dacie lub określeniu, pisz ostrożniej („na przełomie lat 60. i 70.”, „bywa nazywany pierwszym fotoreporterem”, organizator: „jeden z pierwszych”). Pozycję o niepewnej pisowni nazwiska (wystawa w Fondation Cartier, „Ibrahima Mahamy” w Fotopolis) pomiń i powiedz o tym.
- Terminy wystawy i gali: organizator (`worldphoto.org`) podaje daty wystawy, a datę gali Euronews i Graphic Online. Fotopolis podaje tylko „w kwietniu”.

### Galeria we wpisie: pole `gallery` we frontmatterze (od 2026-11-09, Weather Photographer of the Year 2026)

Robert poprosił, żeby zdjęcia z folderu, które nie trafią do treści, pokazać w „ładnej dla oka” galerii — i zaakceptował efekt bez poprawek. Mechanizm jest ogólny, do użycia w kolejnych wpisach:

- **We frontmatterze** lista `gallery:` z polami `src`, `caption`, `alt` (wszystkie w cudzysłowach YAML). W `caption` i `alt` **nie używaj prostego cudzysłowu `"`** — `galleryItem()` wstawia je do atrybutów HTML bez escapowania. Polskie „” i apostrof `'` są bezpieczne.
- **W treści** komentarz `<!-- galeria -->` w miejscu, gdzie ma stanąć galeria (zwykle pod nagłówkiem „Galeria …” i jednym zdaniem „Kliknij zdjęcie, żeby je powiększyć…”). Bez komentarza galeria trafia na koniec wpisu.
- **`build.js`** (pętla wpisów): renderuje `masonryGrid()` (ta sama siatka co Portfolio, `id="postGallery"`) w `<div class="post-gallery">` i dokłada `lightboxMarkup()` tylko do wpisów z galerią. `gallery.js` łapie pierwszą `.gallery-grid` na stronie, więc **jedna galeria na wpis**.
- **CSS** (`components.css`, po `.post-body img`): `.post-gallery` jest szersza niż kolumna tekstu (do 1100 px, jak `.post-cover`, przez `margin-left:50%` + `translateX(-50%)`), a `.post-gallery .gallery-item img` zeruje margines i zaokrąglenie z `.post-body img`. Kolumny wg istniejących media queries masonry: 1 / 2 (560 px) / 3 (900 px) / 4 (1300 px).
- **Podział zdjęć:** 6–8 najważniejszych w treści z opisem (`![]()` + kursywa), reszta w galerii; okładka (zdjęcie wiodące Fotopolis) nie powtarza się ani w treści, ani w galerii. Kolejność w galerii: najpierw kadry „piękne”, na końcu te o skutkach (susza, powodzie, pożary).
- **Zdjęcia do galerii** zmniejszaj jak przy dużych wpisach: `sips -Z 1400 -s format jpeg -s formatOptions 74` (29 zdjęć ≈ 7 MB, `loading="lazy"`).
- **`alt` sprawdzaj z miniaturą**, nie tylko z podpisu źródła — przy tym wpisie opis źródła („susza odsłoniła kościół”) nie zgadzał się z tym, co widać w kadrze (kościoła prawie nie widać), więc `alt` opisuje kadr, a fakt ze źródła został w podpisie.
- **Weryfikacja:** w podglądzie sprawdź przez `javascript_tool`, że jest `.post-gallery` z N `.gallery-item`, liczbę kolumn (różne `left`), brak poziomego przewijania na 375 px (`scrollWidth`) i że klik otwiera `#lightbox.is-open` z podpisem, a `#lightboxNext` zmienia podpis.
- **Oficjalna strona RMetS** (`rmets.org`) zwraca 403 dla WebFetch i weryfikację antybotową w przeglądarce — nie obchodź jej; podpisy i miejsca wzięto z 121clicks, My Modern Met i DPReview.

### Wzorzec: sylwetka fotografa z archiwalnymi zdjęciami (od 2026-11-16, Janusz Chlasta)

- **Pliki w folderze `Do strony` mogą być miniaturami Fotopolis przyciętymi do kwadratu** (`d2FjPTc1Nngx` = `wac=756x1`, czyli 756 px i proporcja 1:1). Nie publikuj ich: w HTML artykułu szukaj wersji `dz0yMDAwJmg9MjAwMA==` (base64 od `w=2000&h=2000`, wersja do powiększenia), np. `grep -oE '/i/images/[^"]*dz0yMDAw[^"]*' art.html`. Tu oryginały i tak były kwadratowe (średni format), ale miały 2000 px zamiast 756. Zmniejszone `sips -Z 1400 -s format jpeg -s formatOptions 78`.
- **Nazwa pliku a podpis w artykule bywają sprzeczne** (tu „Gniezno.” w nazwie pliku i „Września” w podpisie przy czynie społecznym z 1974 roku). Wtedy w podpisie pomiń sporny element (miasto) i powiedz o tym Robertowi. Gdy podpis w artykule jest krótszy od nazwy pliku, ale bez sprzeczności (Powidz, Września przy innych zdjęciach), miejsce z nazwy pliku można dodać.
- **Liczba zdjęć w galerii z frontmattera powinna dzielić się przez liczbę kolumn** (2 i 3 na typowych ekranach). Przy 4 kwadratowych zdjęciach w 3 kolumnach trzecia kolumna została pusta; 6 zdjęć daje równe rzędy. Sprawdź w podglądzie liczbę różnych `left` elementów `.gallery-item`.
- **Drugie źródło do sylwetki:** artykuł w Rzeczpospolitej (rp.pl daje się pobrać `curl` z nagłówkiem przeglądarki) dał fakty spoza Fotopolis i szkicu: liczbę filmów, daty współpracy, szczegóły albumu. Cytaty z wypowiedzi bohaterów zostawiaj dosłownie, z oryginalnymi myślnikami.
- Zdjęcia należą do spadkobierców fotografa, a szkic sam ostrzegał przed publikacją bez zgody. Robert został o tym poinformowany i opublikował wpis z podpisem „Fot. Janusz Chlasta” pod każdym zdjęciem i zastrzeżeniem na końcu, bez formalnej zgody.

### Wzorzec: wpis konkursowy z folderu scrapera (od 2026-11-17, Nature Photographer of the Year 2026)

- **Źródło może przyjść z `Projekty-claude/Scraping/output/<data>_fotopolis-pl_<slug>/`** (plik `.md` z artykułem + `images/NNN-...jpg` w kolejności artykułu). Numer `NNN` pokrywa się z kolejnością podpisów w `.md`, więc dopasowanie podpis–plik jest pewne. Zdjęcia mają 1280 px: kopiuj bez `sips`. Zdjęcie wiodące `...-lead-16x9` (1428 px) bywa kadrem jednego ze zdjęć galerii (tu „Bad place”) — w wersji 1428 px zastąpiło ten plik.
- **Oficjalna strona wyników NPOTY** (`naturephotographeroftheyear.com/npoty-2026-results/`) przez WebFetch zwraca głównie base64 obrazków; `curl` + wycięcie tagów daje czystą listę „Autor | Tytuł / Category Winner / Runner-Up”. Nagrody publiczności tam nie ma — podana „według Fotopolis”.
- **Tłumaczenia Fotopolis mieszają rodzaj gramatyczny w cytatach** (Ahonen jako „fotografka”, ale „nie widziałem”; Terlecka „nacisnąłem”). Płci nie zgaduj: o Hannu Ahonen tekst napisany bez form rodzajowych („przypadły Hannu Ahonen”, „w dorobku Hannu Ahonen”). Cytaty z błędami tłumaczenia streszczaj, w cudzysłowie zostaw krótki poprawny fragment.
- **Sprzeczne terminy** (Fotopolis: kolejna edycja „za kilka tygodni”, organizator: brak daty) — podaj stan według organizatora i powiedz o tym Robertowi.
- Układ: okładka = zdjęcie Polki (bohaterka tytułu), 7 zdjęć w treści, tabela zwycięzców 13 kategorii, galeria 18 zdjęć (dzieli się przez 2 i 3).

### Wzorzec: wpis o kalendarzu / projekcie marki z materiałów prasowych (od 2026-11-18, Kalendarz Lavazza 2027)

- **Folder scrapera miał zdjęcia 2000 px** (wersje `dz0yMDAw…` z Fotopolis) — zmniejszone `sips -Z 1400 -s format jpeg -s formatOptions 78` (25 zdjęć ≈ 8 MB).
- **Opisy poszczególnych kart kalendarza** są w pełnej włoskiej informacji prasowej (comunicaffe.it ma cały tekst z biogramami, zon.it ma zestawienie miesięcy). Strona `lavazza.it/it/calendario-2027` ma tylko wypowiedzi autorów. Komunikat na lavazzagroup.com zwracał 404. Biogramy fotografów: `magnumphotos.com/photographer/<imie-nazwisko>/` (curl działa).
- **Galeria = 12 miesięcy po kolei + zdjęcia z planu (18).** Masonry układa elementy kolumnami (CSS columns), więc przy 3 kolumnach wychodzi styczeń–czerwiec, lipiec–grudzień, kulisy — czytelnie bez zmian w kodzie.
- **Na zdjęciach z planu nie podpisuj, który fotograf robi zdjęcie** (źródło tego nie podaje); identyfikuj tylko osoby potwierdzone w komunikacie (Martin i Francesca Scorsese). Zdjęcia z planu bez czytelnej treści (ekipa na krzesłach, blenda) pominięte.
- Nie pisz „pierwszy raz trzech autorów” ani podobnych rekordów bez źródła; datę premiery podano jako „w listopadzie 2026”, bo relacje nie podają dnia pokazu wprost.

### Wzorzec: zestawienie redakcyjne z małą liczbą zdjęć (od 2026-11-22, National Geographic Pictures of the Year 2026)

- **Strona National Geographic renderuje treść JavaScriptem** — `curl` zwraca pusty szkielet. Pełne opisy 25 zdjęć (tytuł, miejsce, fotograf, podpis) dało dopiero `mcp__Claude_Browser__navigate` + przewinięcie strony w `javascript_tool` i odczyt `document.body.innerText`.
- **Fotopolis pomylił podpis:** plik `NG-okladka` stał przy akapicie o rekinie polarnym („zdjęcie wejściowe”), a to okładka grudniowego numeru z murenami. Zawsze obejrzyj miniaturę, zanim przypiszesz zdjęcie do akapitu. Rozbieżności w liczbach (9 miesięcy vs „setki godzin od 2023”) rozstrzygaj na korzyść organizatora/wydawcy; szczegóły tylko z Fotopolis oznaczaj „według Fotopolis”.
- **Tylko 5 zdjęć w folderze** → bez galerii; resztę zestawienia pokazuje tabela (25 wierszy: tytuł, fotograf, miejsce, co na zdjęciu) z linkiem do źródła. Okładka musi być pozioma, więc wzięto langury (Matada), a nie kwadratową solarigrafię ani pionowe kadry.
- **CSS tabel na telefonie (od tego wpisu):** w `components.css` przy `.post-body table` jest media query `max-width: 640px` z `display:block; overflow-x:auto` i `min-width` komórek — szeroka tabela przewija się w swoim pasku zamiast rozpychać stronę. Działa dla wszystkich wpisów z tabelami; na komputerze bez zmian.

### Wzorzec: finaliści konkursu z literówkami w źródle (od 2026-11-25, AOP Open 2026)

- **Strona finalistów AOP** (`aopawards.com/2026-aop-open-award-finalists-single-entries/`) daje się pobrać `curl` i ma na jednej stronie listy Single/Series/Moving, opisy filmów, terminy wystawy i wypowiedzi jury; zasady i nagrody są na `aopawards.com/aop-open/`. Osobnych podstron Series/Moving nie ma (404). AOP nie publikuje opisów serii — tematy serii wzięte z Fotopolis z dopiskiem „według Fotopolis”.
- **Fotopolis miał literówki w nazwiskach i tytułach** („Dame Judi Drench”, „Lauire Norris Broughtn”, „transofrms”) oraz inne liczby niż organizator (35 vs 36 finalistów, „20 lat” vs 16. edycja). Nazwiska i liczby sprawdzaj z listą organizatora; nazwy plików zdjęć Fotopolis zwykle mają poprawną pisownię.
- Folder miał 13 zdjęć (brakowało jednego finalisty) w rozmiarach do 3000 px: większe od 1400 px zmniejszone `sips -Z 1400`, reszta skopiowana. Układ: okładka (poziome zdjęcie wiodące Fotopolis), 6 zdjęć serii w treści z opisem tematu, 6 pozostałych w galerii.
- Skill `miodkuj` uruchomiony narzędziem `Skill` przed oddaniem szkicu (zgodnie z regułą z 2026-11-22).

### Wzorzec: zestawienie redakcyjne ze zdjęciami pobranymi ze strony wydawcy (od 2026-11-26, TIME Top 100 Photos of 2026)

- **Folder scrapera miał tylko kolaż Fotopolis**, więc Robert poprosił o zdjęcia prosto ze strony TIME („nie wszystkie 100”). Strona `time.com/article/...` daje się pobrać `curl` z nagłówkiem przeglądarki. Zdjęcia i podpisy są w znacznikach `<figure ...>` (część ma atrybuty, więc regex `<figure[^>]*>`). Adresy obrazków `static.time.com/v3/assets/...jpg` przyjmują parametry `?branch=production&width=1400&quality=82`, które zwracają gotowy JPEG 1400 px (bez `auto=webp`). Separatory `space2.jpg` pomijaj.
- **Podpisy TIME są pełne** (miejsce, data, kontekst, autor i agencja po „—”). Fakty do tekstu brane tylko z nich i ze wstępu Karla Vicka. Na stronie było 98 zdjęć plus otwierające (99), choć zestawienie nazywa się „Top 100”.
- **Podgląd wielu zdjęć naraz:** stronę-kontaktówkę (siatka `<img>` z nazwami) postawiłem w scratchpadzie na osobnym porcie `serve` i obejrzałem w panelu przeglądarki zamiast 29 wywołań `Read`. Miniatury `Read` tylko do zdjęć, przy których trzeba było sprawdzić `alt`.
- **Układ:** okładka = zdjęcie otwierające TIME (poziome), 10 zdjęć w treści pogrupowanych tematami (przykłady ze wstępu Vicka, wojny, USA, sport i kosmos), galeria 18. Zdjęcie Maduro (zrzut posta Trumpa) tylko wspomniane w tekście.
- **Prawa:** to zdjęcia agencji (AP, Getty, Reuters, NYT), a Fotopolis pokazał tylko jeden kolaż. Robert został o tym poinformowany przed publikacją i opublikował wpis z autorem i agencją pod każdym zdjęciem oraz zastrzeżeniem na końcu.

### Wzorzec: wpis o nowym sprzęcie (od 2026-12-01, Yongnuo 18 mm f/2.8S DF VCM)

- **Źródło Fotopolis jest krótkie** (dane producenta), więc dane uzupełnione z Camera Jabber (filtr, wymiary, skala, data i cena w Chinach), Photo Rumors (przedsprzedaż B&H) i Tech Times (porównanie z Samyangiem, brak licencji Sony, historia firmware'u Yongnuo). W dniu premiery zwykłe wyszukiwanie nic nie daje — od razu tryb `extended`. Strony pobierane `curl` z nagłówkiem przeglądarki.
- **Rozbieżności między źródłami pokazuj wprost** (tu: uszczelniony tubus według Fotopolis vs tylko uszczelka mocowania według Camera Jabber/Optical Limits), a dane spoza Fotopolis oznacz zdaniem pod tabelą, skąd pochodzą.
- **Zdjęcia przykładowe producenta nie mają EXIF w pliku, ale mają znak wodny z aparatem i ekspozycją.** Wycinek prawego dolnego rogu (`sips -c 230 640 --cropOffset <h-250> 1740`) wszystkich zdjęć na jednej stronie-kontaktówce pozwolił przepisać f/ISO/czas do podpisów. Miejsc (wyglądały na Lofoty, stadion na igrzyska w Mediolanie) nie podawano, bo nie potwierdza ich żadne źródło; obietnicy „18-promiennych gwiazdek” nie oceniano.
- **Układ:** tabela danych technicznych, okładka = poziome zdjęcie produktu (1276 px, na białym tle — w `.post-cover` wygląda dobrze), 2 kolejne zdjęcia produktu w treści, 5 zdjęć przykładowych z komentarzem, galeria 18. Zdjęcia 2400 px zmniejszone `sips -Z 1400 -s formatOptions 74`, 26 plików ≈ 6,3 MB. Zastrzeżenie: „materiały prasowe Yongnuo opublikowane przez Fotopolis.pl”.

### Wzorzec: konkurs z pionowym zdjęciem zwycięzcy (od 2026-12-09, International Wedding Photographer of the Year 2026)

- **Strona organizatora** `iwpoty.com/2026-winners-gallery/` daje się pobrać `curl` z nagłówkiem przeglądarki: Grand Winner i Runner Up z krajem i pełną wypowiedzią, zwycięzcy 12 kategorii z opisami. Zasady są w `/faq/` (startują zawodowcy i początkujący, 6 jurorów, średnia ocen — stopka strony mówi tylko o zawodowcach, FAQ jest dokładniejsze), nagrody w `/prizes/`, jury w `/judges/`, organizator w `/about/` (`/rules/` daje 404). Galerie finalistów (`/gallery/2026-<kategoria>-gallery`) nie podają krajów, więc zdania „brak Polaków” nie da się tam sprawdzić — podane „według Fotopolis”. Liczby zgłoszeń (2184 / 406 / 55) też są tylko w Fotopolis.
- **Jedno zdjęcie wygrało dwie kategorie** (Ben Lee: Emerging Artist i Single Capture — na stronie jest jeden plik `01-EA-…`). W tabeli dwa wiersze, w treści jedno zdjęcie z podpisem o obu kategoriach.
- **Pionowy zwycięzca (Payet) → pierwszy w treści pod wstępem, okładka = poziome drugie miejsce (Ariemma).** 11 zdjęć, wszystkie w treści pogrupowane tematycznie (para w krajobrazie / reportaż z wesela), bez galerii; tabela zwycięzców kategorii. Zdjęcia 1920 px zmniejszone `sips -Z 1400 -s formatOptions 78` (≈ 3,6 MB).
- **Własne opisy kadrów sprawdzaj z miniaturą przed oddaniem szkicu:** w pierwszej wersji sam dopisałem „długi welon” u Ariemmy, a welonu nie ma (suknia z odkrytymi plecami i trenem). Fotopolis opisał to zdjęcie poprawnie.

### Wzorzec: konkurs z nagrodą za portfolio i za pojedyncze zdjęcie (od 2026-12-12, International Landscape Photographer of the Year 2026)

- **Strona organizatora** `internationallandscapephotographer.com` daje się pobrać `curl` z nagłówkiem przeglądarki: wyniki z krajami są na stronie głównej, a reszta pod `/index.php/awards/` (`prizes`, `judging-process`, `about-the-awards`, `rulesall`, `faq` — tu dokładne zasady AI i montaży). Album Top 101 jest flipbookiem, a Top 202 to same obrazki bez nazwisk, więc obecności Polaków nie da się sprawdzić tekstowo — wpis o tym nie wspomina.
- **Miejsca wykonania zdjęć** nie są podane ani u organizatora, ani w Fotopolis; wzięte z artykułu na Yahoo (Alan Palazon). PetaPixel i kten.com blokują `curl` — pominięte.
- **Tytuły zdjęć** są w nazwach plików w linkach Fotopolis (`..._Endemic-Galaxy.jpg`), ale długie bywają ucięte. Gdy w nazwie jest samo miejsce (Al Ain, Ustiurt), podpisz zdjęcie miejscem, bez cudzysłowu.
- **Błędy Fotopolis:** Nic Stover podpisany jako 3. miejsce (zajął 2.), „Carl Thomas” bez nazwiska Loveall. Miejsca i nazwiska zawsze z listy organizatora.
- **Nie myl z brytyjskim „Landscape Photographer of the Year”** — to inny konkurs, w tytule zostaje „International”.
- **Układ:** okładka = zwycięskie pojedyncze zdjęcie (poziome 3:2), zdjęcia fotografa roku zaraz pod tabelą laureatów, 7 zdjęć w treści, galeria 12 (mieszane pionowe i poziome dobrze wyglądają w masonry). 20 plików 2000 px zmniejszone `sips -Z 1400 -s formatOptions 76` (≈ 7 MB).

### Wzorzec: news branżowy z jednym zdjęciem (od 2026-12-20, Kodak wznawia produkcję mikrofilmu)

- **Komunikat prasowy:** `investor.kodak.com` blokuje `curl` (403), ale pełna treść z Business Wire jest na `financialcontent.com` (`/article/bizwire-<data>-<slug>`). Dopiero tam była lista ośmiu produktów z formatami, z której powstała tabela.
- **Liczby w mediach sprawdzaj z komunikatem:** NBC News podał „80 produktów” zamiast 8. Rok wycofania się Kodaka z mikrofilmu źródła podają różnie (2011 / 2013), więc we wpisie są obie wersje z nazwą źródła.
- **Kursy akcji:** dzienne zamknięcia z `query1.finance.yahoo.com/v8/finance/chart/<SYMBOL>?range=1mo&interval=1d` (JSON, `curl` działa). Podawaj konkretne daty i kursy. Rekordów typu „najmocniejsze odbicie od 5 lat” nie powtarzaj bez sprawdzenia.
- **Kwadratowe zdjęcie na okładkę:** przycięte do 3:2 przez `sips -c 933 1400 --cropOffset 230 0`. To było jedyne zdjęcie w folderze (drugie to portret autora Fotopolis), więc w treści nie ma już obrazków, a strukturę trzymają nagłówki i tabela.

### Wzorzec: wpis o aplikacji mobilnej (od 2026-12-24, RAW Camera – black & white)

- **Dane z App Store jako JSON:** `https://itunes.apple.com/lookup?id=<ID>&country=pl` (`curl` działa) podaje datę premiery, datę i opis ostatniej wersji, języki, rozmiar, cenę i pełny opis. Porównaj datę ostatniej wersji z datą artykułu: tu wersja 1.3 wyszła wieczorem w dniu publikacji Fotopolis i dodała funkcję, której redakcji brakowało.
- **Liczby na stronie twórcy** bywają w atrybutach HTML (`data-odo="9"`), więc po usunięciu tagów znikają. Szukaj ich w surowym HTML, zanim uznasz, że źródła się różnią.
- **Zgodność z modelami** (iOS, ProRAW, 48 Mp) sprawdzaj na `support.apple.com`, bo twórcy piszą tylko „zależnie od iPhone'a”.
- **Udział AI w powstaniu aplikacji** był przypuszczeniem Fotopolis. We wpisie jest podany jako opinia redakcji, razem z tym, co firma sama pisze o swoich metodach.
- **Brak własnego testu** jest napisany wprost w treści. Jeśli Robert wypróbuje aplikację, dopisz jego wrażenia zamiast tego zdania.
- **Układ:** okładka = zrzut 1434×660 (w `.post-cover` i na karcie bloga przycina się dobrze), 4 zrzuty 1099×592 w treści bez zmniejszania, tabela zgodności, bez galerii.
