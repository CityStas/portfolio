/* ============================================================
   Рендер портфолио из assets/data/projects.js. Без зависимостей.
   ============================================================ */
(function () {
  'use strict';

  var S = window.SITE || {};
  // Отдельная страница-срез (например /games/): window.PAGE_THEME задаёт тему,
  // и на страницу попадают только проекты с этой темой (kind или themes[]).
  // Фильтры на такой странице не рисуются - фильтровать нечего.
  var PAGE_THEME = window.PAGE_THEME || '';
  var P = (window.PROJECTS || []).slice();
  if (PAGE_THEME) {
    // Пути к превью в данных - от корня сайта ('assets/...'). На странице-срезе
    // вида /games/ они разрешались бы в /games/assets/... и давали битые кадры,
    // поэтому относительные пути получают префикс до корня ('../').
    var fixAsset = function (u) {
      return (u && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(u)) ? '../' + u : u;
    };
    P = P.filter(function (p) {
      var ts = (p.themes && p.themes.length) ? p.themes : (p.kind ? [p.kind] : []);
      return ts.indexOf(PAGE_THEME) !== -1;
    }).map(function (p) {
      var q = {};
      Object.keys(p).forEach(function (k) { q[k] = p[k]; });
      ['shot', 'clip', 'clipWebm', 'clipPoster'].forEach(function (k) {
        if (q[k]) q[k] = fixAsset(q[k]);
      });
      if (q.shots) q.shots = q.shots.map(function (s) {
        if (typeof s === 'string') return fixAsset(s);
        if (s && typeof s === 'object') {
          var o = {};
          Object.keys(s).forEach(function (k) { o[k] = s[k]; });
          ['clip', 'webm', 'poster'].forEach(function (k) { if (o[k]) o[k] = fixAsset(o[k]); });
          return o;
        }
        return s;
      });
      return q;
    });
  }

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function svg(path) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = path;
    return s;
  }

  // Описание проекта в данных - обычная строка. Пустая строка разделяет абзацы,
  // а абзац, начинающийся со «*», считается сноской: он рисуется мельче и глуше
  // (см. .card__note). Однострочное описание ведёт себя ровно как раньше -
  // один абзац без обёрток, так что старые данные ничего не замечают.
  // Одиночный \n внутри абзаца остаётся в тексте как есть и рисуется переносом
  // строки за счёт white-space:pre-line у .card__note. Разбивать на абзац
  // (\n\n) ради переноса не надо: вышел бы второй <small> и лишний зазор.
  function descParts(desc) {
    var out = [];
    String(desc == null ? '' : desc).split(/\n\s*\n/).forEach(function (part) {
      var t = part.trim();
      if (t) out.push({ text: t, note: t.charAt(0) === '*' });
    });
    return out;
  }

  var I = {
    out:   '<path d="M7 17 17 7M9 7h8v8"/>',
    store: '<path d="M4.5 8h15l-1 11.4a2 2 0 0 1-2 1.9H7.5a2 2 0 0 1-2-1.9L4.5 8z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.2 2.4 3.4 5.3 3.4 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.4-5.3-3.4-8.5S9.8 5.9 12 3.5z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6M11 8.5v5M8.5 11h5"/>',
    code: '<path d="m9 18-6-6 6-6M15 6l6 6-6 6"/>',
    tg:   '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    // ВК нарисован литерами, а не фирменным знаком: остальные иконки набора
    // тоже контурные (GitHub, Telegram, почта), заливка выбивалась бы из ряда.
    vk:   '<path d="M2.5 7 7 17l4.5-10M14.5 7v10M14.5 12l6-5M14.5 12l6 5"/>',
    gh:   '<path d="M9 19c-4 1.2-4-2.2-5.5-2.8M15 21v-3.4c0-1 .1-1.4-.5-2 2.4-.3 4.4-1.2 4.4-5a3.9 3.9 0 0 0-1.1-2.7 3.6 3.6 0 0 0-.1-2.7s-.9-.3-2.9 1.1a10 10 0 0 0-5.2 0C7.6 4.5 6.7 4.8 6.7 4.8a3.6 3.6 0 0 0-.1 2.7A3.9 3.9 0 0 0 5.5 10.2c0 3.8 2 4.7 4.4 5-.6.6-.6 1.2-.5 2V21"/>',
    hh:   '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7M3 12h18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4.2 7.6 7 4.9a2 2 0 0 0 2.3 0l7-4.9"/>',
    cv:   '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'
  };

  /* ---------- Тексты из данных ---------- */
  function fillSite() {
    $$('[data-site]').forEach(function (n) {
      var v = S[n.getAttribute('data-site')];
      if (v) n.textContent = v;
    });
    // Ссылки из данных: иконки Telegram/GitHub в шапке ведут туда же, куда
    // контакты в «О себе» — адрес берём из SITE, а не дублируем в разметке.
    $$('[data-site-link]').forEach(function (n) {
      var v = S[n.getAttribute('data-site-link')];
      if (v) n.setAttribute('href', v);
    });
  }

  /* ---------- О себе ---------- */
  function renderAbout() {
    var box = $('#aboutTxt');
    // Абзац, начинающийся со «*», выводится сноской - тот же приём, что в
    // описаниях карточек (descParts): мельче и глуше основного текста.
    // Абзац без «*» остаётся ровно одним <p>, как было.
    if (box && S.about) S.about.forEach(function (p) {
      var parts = descParts(p);
      if (!parts.length) parts = [{ text: p == null ? '' : p, note: false }];
      parts.forEach(function (d) {
        box.appendChild(el(d.note ? 'small' : 'p', d.note ? 'about__note' : null, d.text));
      });
    });

    // Контакты перенесены из отдельной секции «03 Контакты» (удалена) сюда,
    // в текст «О себе». GitHub скрыт - выводятся только Telegram и HH.
    // Стиль .about__links - в style.css рядом с .about.
    if (box) {
      var links = [];
      if (S.telegram) links.push({ label: 'Telegram', href: S.telegram });
      if (S.email)    links.push({ label: 'Почта',    href: 'mailto:' + S.email });
      if (S.hh)       links.push({ label: 'Резюме на HH', href: S.hh });
      if (links.length) {
        var p = el('p', 'about__links');
        p.appendChild(document.createTextNode('Связь: '));
        links.forEach(function (c, i) {
          if (i) p.appendChild(document.createTextNode('  ·  '));
          var a = el('a', null, c.label);
          a.href = c.href;
          if (/^https?:/.test(c.href)) { a.target = '_blank'; a.rel = 'noopener'; }
          p.appendChild(a);
        });
        box.appendChild(p);
      }
    }

    var dl = $('#facts');
    if (dl) {
      (S.facts || []).forEach(function (row) {
        var w = el('div', 'facts__row');
        w.appendChild(el('dt', null, row[0]));
        w.appendChild(el('dd', null, row[1]));
        dl.appendChild(w);
      });
      // Факты убраны из данных - <dl> остаётся в разметке (он держит вторую
      // колонку грида, текст «О себе» не растягивается на всю ширину), но
      // пустым не рисуется: .facts:empty { display: none } в style.css.
    }
  }

  /* ---------- Проекты ---------- */
  var STATUS = {
    live:     ['live',     'в сети'],
    wip:      ['wip',      'в разработке'],
    archived: ['archived', 'архив']
  };

  // Кадры проекта. Обычный проект - один shot; если задан shots, это галерея,
  // и она же служит источником для лайтбокса. shot при этом остаётся превью
  // карточки, поэтому «на карточке кадр 2, в просмотре кадр 1» задаётся
  // просто: shot - второй, shots - [первый, второй].
  function shotsOf(p) {
    if (p.shots && p.shots.length) return p.shots.slice();
    return p.shot ? [p.shot] : [];
  }

  // Элемент галереи - строка (путь к картинке) или объект-клип
  // { clip, webm, poster }. Клип внутри shots - третий вид медиа в полоске:
  // в превью он показан постером с кнопкой play, в основном окне играет видео
  // с управлением. Строки обрабатываются ровно как раньше, поэтому старые
  // данные ничего не замечают.
  function isClipShot(s) { return !!s && typeof s === 'object' && !!s.clip; }
  function shotPoster(s) { return isClipShot(s) ? (s.poster || '') : (s || ''); }

  /* ---------- Клип в карточке ---------- */

  // Тип источника выводим из расширения, а не из имени поля: если в clip положить
  // webm, а объявить его как mp4, декодер откажется его играть - и молча, потому
  // что play() при этом отработает без ошибки.
  function srcType(url, fallback) {
    var m = /\.([a-z0-9]+)(?:[?#]|$)/i.exec(String(url || ''));
    var ext = m ? m[1].toLowerCase() : '';
    if (ext === 'webm') return 'video/webm';
    if (ext === 'mp4' || ext === 'm4v') return 'video/mp4';
    if (ext === 'ogv' || ext === 'ogg') return 'video/ogg';
    return fallback;
  }

  // Источники в порядке предпочтения: webm легче, mp4 играет везде. Браузер берёт
  // первый, который умеет, - отдельная проверка поддержки не нужна.
  function videoSources(v, p) {
    // Смена <source> у элемента, который уже что-то загрузил, выбор ресурса не
    // перезапускает: без load() в лайтбоксе продолжал бы играть прежний клип -
    // у проекта с двумя клипами это видно сразу. У свежего элемента
    // networkState = NETWORK_EMPTY, там выбор запускается сам, и лишний load()
    // вреден: он бы дёрнул сеть у карточки с preload="none", а в jsdom его нет
    // вовсе - смоук-тест счёл бы это ошибкой страницы.
    var loaded = !!(v.currentSrc || v.networkState);
    v.textContent = '';
    if (p.clipWebm) {
      var w = document.createElement('source');
      w.src = p.clipWebm; w.type = srcType(p.clipWebm, 'video/webm');
      v.appendChild(w);
    }
    // Пустой clip - это не источник, а команда очистить: <source src=""> ушёл бы
    // запросом на саму страницу.
    if (!p.clip) return;
    var m = document.createElement('source');
    m.src = p.clip; m.type = srcType(p.clip, 'video/mp4');
    v.appendChild(m);
    if (loaded) v.load();
  }

  // Отпускаем видео целиком: пауза, снятые источники, убранный постер. Одно место
  // на закрытие лайтбокса и на переключение на проект без клипа.
  function clearVideo(v) {
    if (!v) return;
    pauseVideo(v);
    v.hidden = true;
    v.textContent = '';
    v.removeAttribute('poster');
  }

  function clipVideo(p, poster) {
    var v = document.createElement('video');
    v.className = 'card__clip';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    // muted и playsinline нужны именно атрибутами: по одному свойству Safari
    // автоплей не разрешает. Остальные браузеры лишнее молча игнорируют.
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.preload = 'none';                    // сеть трогаем только когда карточка на экране
    v.setAttribute('aria-hidden', 'true'); // кнопка вокруг уже подписана текстом
    if (poster) v.poster = poster;
    if (p.shotPos) v.style.objectPosition = p.shotPos;
    videoSources(v, p);
    return v;
  }

  // play() возвращает промис, который браузер вправе отклонить: энергосбережение,
  // фоновый таб, запрет автоплея. Это не ошибка страницы - остаёмся на постере.
  function playVideo(v) {
    try {
      var r = v.play();
      if (r && r.catch) r.catch(function () {});
    } catch (e) {}
  }

  // Пауза нужна только играющему клипу: у стоящего она ничего не меняет, а jsdom
  // на такой вызов пишет «Not implemented» в консоль - смоук-тест считает это ошибкой.
  function pauseVideo(v) {
    if (!v || v.paused) return;
    try { v.pause(); } catch (e) {}
  }

  // Играют только клипы, попавшие в окно. Иначе все карточки разом уходят в сеть
  // и держат декодеры, пока страница просто открыта.
  function initClips() {
    var vids = $$('.card__clip');
    if (!vids.length) return;
    if (!('IntersectionObserver' in window)) return;

    // Просили меньше движения - клип не запускаем совсем, остаётся постер.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (e.target.preload === 'none') e.target.preload = 'auto';
          playVideo(e.target);
        } else {
          pauseVideo(e.target);
        }
      });
    }, { rootMargin: '200px 0px', threshold: .25 });

    vids.forEach(function (v) { io.observe(v); });
  }

  function card(p, i) {
    var a = el('article', 'card reveal');

    // --- превью ---
    // Клип идёт поверх постера: если видео не проиграется или в системе попросили
    // меньше движения, под ним остаётся статичный кадр, а не пустое место.
    // Превью - именно shot, а не первый кадр галереи: у проекта может быть задано
    // «на карточке кадр 2, в просмотре кадр 1». shotsOf() тут только подстраховка
    // для проекта, у которого shot не задан вовсе.
    var poster = p.clipPoster || p.shot || shotPoster(shotsOf(p)[0]);
    if (poster || p.clip) {
      var shot = el('button', 'card__shot');
      shot.type = 'button';
      shot.setAttribute('aria-label', 'Показать превью: ' + p.title);

      if (p.clip) shot.appendChild(clipVideo(p, poster));

      if (poster) {
        var img = document.createElement('img');
        img.src = poster;
        img.alt = 'Превью проекта ' + p.title;
        img.loading = i < 2 ? 'eager' : 'lazy';   // первые две карточки - сразу, остальные по скроллу
        img.decoding = 'async';
        // Размеры нужны только для запаса под CLS: сама рамка задана
        // aspect-ratio, поэтому картинка не дёргает раскладку.
        img.width = 1280;
        img.height = 800;
        // Карточка 16:9, кадры шире - cover обрезает по бокам. Если важное в кадре
        // смещено (враг справа), проект задаёт shotPos, куда сдвинуть окно.
        if (p.shotPos) img.style.objectPosition = p.shotPos;
        // shotAspect - если кадр надо показать ЦЕЛИКОМ, а не обрезать под 16:9.
        // Рамка карточки становится той же пропорции, что и файл, и cover
        // перестаёт что-либо резать: 1891x904 влезает как есть.
        if (p.shotAspect) {
          shot.style.aspectRatio = String(p.shotAspect);
          img.height = Math.round(img.width / p.shotAspect);
        }
        shot.appendChild(img);
      }

      var hint = el('span', 'card__hint');
      hint.appendChild(svg(I.zoom));
      hint.appendChild(document.createTextNode('Увеличить'));
      shot.appendChild(hint);

      shot.addEventListener('click', function () { openLb(i); });
      a.appendChild(shot);
    } else {
      var ph = el('div', 'card__shot card__shot--empty');
      var inner = el('div', 'ph');
      inner.appendChild(el('span', 'ph__mark', (p.title || '?').trim().charAt(0).toUpperCase()));
      inner.appendChild(el('span', 'ph__note', 'превью не снято'));
      ph.appendChild(inner);
      a.appendChild(ph);
    }

    // --- тело ---
    var body = el('div', 'card__body');

    var meta = el('div', 'card__meta');
    // Бейдж рисуем только для исключений. «в сети» - состояние по умолчанию,
    // зелёный кружок на каждой карточке ничего не сообщает и только шумит.
    if (p.status && p.status !== 'live') {
      var st = STATUS[p.status] || STATUS.archived;
      var b = el('span', 'badge badge--' + st[0]);
      b.appendChild(el('i'));
      b.appendChild(document.createTextNode(st[1]));
      meta.appendChild(b);
    }
    if (p.kind) meta.appendChild(el('span', 'card__kind', p.kind));
    if (p.year) meta.appendChild(el('span', 'card__year', p.year));
    body.appendChild(meta);

    body.appendChild(el('h3', 'card__t', p.title));

    // Сноска идёт отдельным элементом, а не частью абзаца: ей нужен свой кегль.
    var parts = descParts(p.desc);
    if (!parts.length) parts = [{ text: p.desc == null ? '' : p.desc, note: false }];
    parts.forEach(function (d) {
      body.appendChild(el(d.note ? 'small' : 'p', d.note ? 'card__note' : 'card__d', d.text));
    });

    if (p.tags && p.tags.length) {
      var tags = el('div', 'card__tags');
      p.tags.forEach(function (t) { tags.appendChild(el('span', 'tag', t)); });
      body.appendChild(tags);
    }

    var L = p.links || {};
    if (L.demo || L.repo || L.web || L.tg || L.vk) {
      var links = el('div', 'card__links');
      if (L.demo) {
        var d = el('a', 'is-primary');
        d.href = L.demo; d.target = '_blank'; d.rel = 'noopener';
        d.appendChild(svg(L.demoIcon === 'store' ? I.store : I.out));
        d.appendChild(document.createTextNode(L.demoLabel || 'Открыть сайт'));
        // Ссылка остаётся ссылкой: при открытом демо-окне клик перехватываем,
        // во всех остальных случаях работает обычный переход в новую вкладку.
        d.addEventListener('click', function (e) { demoClick(e, p); });
        links.appendChild(d);
      }
      if (L.web) {
        var w = el('a');
        w.href = L.web; w.target = '_blank'; w.rel = 'noopener';
        w.appendChild(svg(I.globe));
        w.appendChild(document.createTextNode('Веб-версия'));
        links.appendChild(w);
      }
      if (L.tg) {
        var tg = el('a');
        tg.href = L.tg; tg.target = '_blank'; tg.rel = 'noopener';
        tg.appendChild(svg(I.tg));
        tg.appendChild(document.createTextNode(L.tgLabel || 'Telegram-бот'));
        links.appendChild(tg);
      }
      if (L.vk) {
        var vk = el('a');
        vk.href = L.vk; vk.target = '_blank'; vk.rel = 'noopener';
        vk.appendChild(svg(I.vk));
        vk.appendChild(document.createTextNode('ВКонтакте'));
        links.appendChild(vk);
      }
      if (L.repo) {
        var r = el('a');
        r.href = L.repo; r.target = '_blank'; r.rel = 'noopener';
        // Значок GitHub, а не «</>»: подпись «GitHub» с иконкой кода читалась бы
        // как две разные ссылки. Тот же значок стоит у GitHub в контактах.
        r.appendChild(svg(I.gh));
        r.appendChild(document.createTextNode('GitHub'));
        links.appendChild(r);
      }
      body.appendChild(links);
    }

    a.appendChild(body);
    a.appendChild(el('div', 'card__glow'));

    // подсветка под курсором
    a.addEventListener('mousemove', function (e) {
      var r = a.getBoundingClientRect();
      a.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      a.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    return a;
  }

  function renderProjects() {
    var box = $('#grid');
    if (!box) return;
    P.forEach(function (p, i) { box.appendChild(card(p, i)); });
  }

  /* ---------- Фильтр по тематике ---------- */
  // Первый чип называется «Топ» (раньше «Все»): показывает всё, кроме
  // hiddenInAll-карточек, которые живут только в своих тематических чипах.
  var ALL = 'Топ';
  var activeTheme = ALL;

  // Ярлык чипа называет группу, а не тип одной карточки: «Игры», не «Игра»,
  // «Инструменты», не «Инструмент». Строка нужна и для новых типов: без неё
  // чип получил бы подпись в единственном числе.
  var THEME_LABEL = {
    'Игра': 'Игры',
    'Сайт': 'Сайты',
    'AI-продукт': 'AI-проекты',
    'Расширение': 'Расширения',
    'Инструмент': 'Инструменты'
  };
  function themeLabel(t) { return THEME_LABEL[t] || t; }

  // Тема проекта - это kind. Проект может лежать сразу в нескольких темах
  // (игра + AI-инструмент) - тогда он задаёт themes массивом, и попадёт в оба чипа.
  function themesOf(p) {
    if (p.themes && p.themes.length) return p.themes.slice();
    return p.kind ? [p.kind] : [];
  }

  // hiddenInAll: карточка живёт только в своём чипе-теме и не показывается
  // на главной сетке «Топ». В самом чипе она участвует в раскладке как обычно.
  function matches(p) {
    if (PAGE_THEME) return true;   // на странице-срезе показаны все её проекты
    if (activeTheme === ALL) return !p.hiddenInAll;
    return themesOf(p).indexOf(activeTheme) !== -1;
  }

  // Темы, реально встречающиеся в данных, в порядке карточек.
  function themesInUse() {
    var out = [];
    P.forEach(function (p) {
      themesOf(p).forEach(function (t) { if (out.indexOf(t) === -1) out.push(t); });
    });
    return out;
  }

  // Порядок чипов задаётся списком THEME_ORDER в данных, а не порядком карточек:
  // карточки переставляются (флагман идёт первым), а ряд фильтров должен стоять
  // стабильно. Темы, которых в списке нет, дописываются в конец - новый тип
  // проекта попадёт в фильтр сам, но привычный порядок не сломает. Если списка
  // в данных нет, поведение прежнее: порядок = порядок карточек.
  function themeList() {
    var used = themesInUse();
    var out = [];
    (window.THEME_ORDER || []).forEach(function (t) {
      if (used.indexOf(t) !== -1 && out.indexOf(t) === -1) out.push(t);
    });
    used.forEach(function (t) { if (out.indexOf(t) === -1) out.push(t); });
    return out;
  }

  // Карточки не пересобираются, а прячутся: так сохраняются и уже загруженные
  // превью, и подписка на появление в кадре (скрытая карточка не пересекается
  // с окном, поэтому is-in она получит ровно тогда, когда её покажут).
  //
  // Ширина карточки (span) считается по номеру СРЕДИ ВИДИМЫХ, а не по позиции в
  // разметке: скрытая карточка остаётся в DOM, и :nth-child продолжал бы её
  // считать - ряд рвался. Так было на фильтре «Игры»: DedSpace (четвёртая в DOM)
  // получала span 7 и уезжала одна в строку, а две другие вставали под ней.
  // Раскладка ряда: пары (6,6) и (5,7) чередуются - в каждом ряду ровно 12 колонок,
  // правый край сетки ровный. Нечётное число карточек - последняя остаётся одна
  // и занимает 7 колонок (как LILCRAFT 3D в фильтре «Игры»).
  //
  // В паре (5,7) половины разные, и по умолчанию широкая достаётся правой
  // карточке. Флаг wide в данных переносит акцент на выбранную: она берёт 7,
  // соседняя - 5 (DedSpace 2D против SPLITTER, 2026-10-31). Сумма пары от этого
  // не меняется, поэтому ряд не может развалиться ни на одном фильтре; в паре
  // (6,6) флаг ничего не делает - половины там равные. Если флаг стоит у обеих
  // карточек пары, работает поведение по умолчанию.
  function applyFilter() {
    var cards = $$('#grid .card');
    // Порядок видимых: индексы проектов, а не элементы - по ним видно всю пару.
    var visIdx = [];
    cards.forEach(function (c, i) { if (matches(P[i])) visIdx.push(i); });
    var total = visIdx.length;
    // Сколько карточек стоит в полных рядах: при нечётном total последняя - одиночка.
    var paired = total % 2 ? total - 1 : total;
    cards.forEach(function (c) { c.hidden = true; });
    visIdx.forEach(function (pi, vis) {
      var span = 6;
      if (vis >= paired) span = 7;                 // одиночка в последнем ряду
      else if (Math.floor(vis / 2) % 2) {          // пара (5,7): половины разные
        var first = P[visIdx[vis - vis % 2]] || {};
        var second = P[visIdx[vis - vis % 2 + 1]] || {};
        // wideFirst - акцент на левой карточке пары. Флаг у обеих не в счёт.
        var wideFirst = !!first.wide && !second.wide;
        span = ((vis % 2 === 0) === wideFirst) ? 7 : 5;
      }
      // Явный span в данных сильнее авторасчёта: нужен, когда пара должна быть
      // равной (6/6), а не 5/7 - например Amalia и Dubbed.
      if (P[pi] && P[pi].span) span = P[pi].span;
      cards[pi].hidden = false;
      cards[pi].setAttribute('data-span', String(span));
    });
  }

  function setTheme(t) {
    activeTheme = t;
    $$('#filters .fchip').forEach(function (b) {
      var on = b.getAttribute('data-th') === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    applyFilter();
  }

  function renderFilters() {
    var box = $('#filters');
    if (!box) return;
    if (PAGE_THEME) { box.hidden = true; return; }
    var list = themeList();
    // Один тип проектов - фильтровать нечего: ряд чипов только займёт строку.
    if (list.length < 2) { box.hidden = true; return; }

    [ALL].concat(list).forEach(function (t) {
      var b = el('button', 'fchip');
      b.type = 'button';
      b.setAttribute('data-th', t);
      b.textContent = themeLabel(t);
      b.addEventListener('click', function () { setTheme(t); });
      box.appendChild(b);
    });
    setTheme(activeTheme);
    box.hidden = false;
  }

  /* ---------- Контакты ---------- */
  // Секция «03 Контакты» удалена из HTML. Кнопки перенесены в «О себе»
  // (renderAbout). Функция оставлена для совместимости, но не вызывается:
  // контейнер #links больше не существует, return на первой строке.
  function renderContacts() {
    var box = $('#links');
    if (!box) return;
    var items = [];
    // Четвёртый элемент - подпись-домен рядом с названием. Она необязательна:
    // у Telegram и HH дублирует то, что уже написано в названии и в адресе,
    // и только удлиняет кнопку. Понадобится - добавить четвёртым элементом.
    if (S.telegram) items.push(['tg', 'Telegram', S.telegram]);
    if (S.email)    items.push(['mail', 'Почта', 'mailto:' + S.email, S.email]);
    if (S.hh)       items.push(['hh', 'Резюме на HH', S.hh]);
    if (S.github)   items.push(['gh', 'GitHub',   S.github]);
    // PDF-резюме убрано совсем: ни файла, ни ссылки. Вернуть - прописать cv в SITE.

    items.forEach(function (it) {
      var a = el('a', 'link');
      a.href = it[2];
      // mailto: открывает почтовый клиент - ни новой вкладки, ни скачивания.
      if (/^https?:/.test(it[2])) { a.target = '_blank'; a.rel = 'noopener'; }
      else if (!/^mailto:/.test(it[2])) a.download = '';   // локальный файл отдаём на скачивание
      a.appendChild(svg(I[it[0]] || ''));
      a.appendChild(document.createTextNode(it[1]));
      if (it[3]) a.appendChild(el('span', null, it[3]));
      box.appendChild(a);
    });
  }

  /* ---------- Лайтбокс ---------- */
  var lbIdx = 0, lbLast = null;
  var lbShots = [], lbShot = 0;   // галерея текущего проекта и открытый кадр

  // Проекты, у которых есть что показать крупно: кадр или клип. Скрытые
  // фильтром сюда не попадают - иначе стрелки уводили бы на карточку, которой
  // на странице нет.
  function withMedia() {
    return P.map(function (p, i) {
      if (!matches(p)) return -1;
      return (shotsOf(p).length || p.clip) ? i : -1;
    }).filter(function (i) { return i !== -1; });
  }

  // Кадр галереи. Смена src у одного <img>, а не второй <img> в разметке:
  // так кадр не дублируется в DOM и не грузится дважды. Если кадр - клип,
  // играет <video>, а картинка убирается: держать её под видео незачем.
  function setShot(n) {
    if (!lbShots.length) return;
    var img = $('#lbImg'), vid = $('#lbVid');
    lbShot = (n + lbShots.length) % lbShots.length;
    var e = lbShots[lbShot];
    var p = P[lbIdx] || {};

    if (isClipShot(e)) {
      if (vid) {
        videoSources(vid, { clip: e.clip, clipWebm: e.webm || '' });
        var cp = e.poster || p.clipPoster || p.shot || '';
        if (cp) vid.poster = cp; else vid.removeAttribute('poster');
        vid.hidden = false;
        playVideo(vid);
      }
      if (img) { img.hidden = true; img.removeAttribute('src'); }
    } else {
      clearVideo(vid);
      if (img) {
        img.hidden = false;
        img.src = e;
        img.alt = 'Превью проекта ' + (p.title || '');
      }
    }

    $$('#lbShots .lb__shot').forEach(function (b, i) {
      var on = i === lbShot;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  // Полоска превью. Один кадр - полоски нет, лишний ряд кнопок ни о чём не сообщает.
  function renderShots() {
    var box = $('#lbShots');
    if (!box) return;
    box.textContent = '';
    if (lbShots.length < 2) { box.hidden = true; return; }

    lbShots.forEach(function (e, n) {
      var clip = isClipShot(e);
      var b = el('button', 'lb__shot' + (clip ? ' lb__shot--clip' : ''));
      b.type = 'button';
      b.setAttribute('aria-label', (clip ? 'Клип ' : 'Кадр ') + (n + 1) + ' из ' + lbShots.length);
      var src = clip ? (e.poster || '') : e;
      if (src) {
        var im = document.createElement('img');
        im.src = src;
        im.alt = '';
        im.loading = 'lazy';
        im.decoding = 'async';
        b.appendChild(im);
      }
      // Клип помечаем значком play: по постеру иначе не понять, что за ним видео.
      if (clip) {
        var play = el('span', 'lb__play');
        play.appendChild(svg('<path d="M8 5v14l11-7z"/>'));
        b.appendChild(play);
      }
      b.addEventListener('click', function () { setShot(n); });
      box.appendChild(b);
    });
    box.hidden = false;
  }

  function openLb(i) {
    var lb = $('#lb');
    if (!lb || !P[i] || !(shotsOf(P[i]).length || P[i].clip)) return;

    lbLast = document.activeElement;
    lbIdx = i;

    var p = P[i];
    var img = $('#lbImg');
    var vid = $('#lbVid');
    // Постер нужен только клипу. Кадру он не нужен: кадр и есть кадр.
    var poster = p.clipPoster || p.shot || shotPoster(shotsOf(p)[0]);

    // Галерея собирается до показа кадра: setShot ищет кнопки в разметке.
    // Проект с одним лишь clip (без shots) - это галерея из одного клипа:
    // полоска не рисуется (один элемент), просмотр открывает видео с управлением.
    lbShots = p.clip ? [{ clip: p.clip, webm: p.clipWebm, poster: poster }] : shotsOf(p);
    renderShots();

    // Кадр открытия задаёт shotOpen (по умолчанию первый). Карточка могла
    // показывать другой кадр, но в просмотре логично начинать не с середины.
    if (lbShots.length) {
      var start = Math.min(Math.max(p.shotOpen || 0, 0), lbShots.length - 1);
      setShot(start);
    } else {
      clearVideo(vid);
      if (img) { img.hidden = false; img.removeAttribute('src'); img.alt = ''; }
    }

    $('#lbTitle').textContent = p.title;

    // #lbDesc - это <p>, поэтому абзацы внутри него разделяются <br>, а не
    // вложенными <p>. Сноска - <small>, ей хватает display:block из .card__note.
    var lbDesc = $('#lbDesc');
    lbDesc.textContent = '';
    descParts(p.desc).forEach(function (d, n) {
      if (n && !d.note) lbDesc.appendChild(document.createElement('br'));
      lbDesc.appendChild(el(d.note ? 'small' : 'span', d.note ? 'card__note' : '', d.text));
    });

    // Кнопка лайтбокса - та же главная ссылка, что и на карточке. Если демо нет,
    // но есть репозиторий, ведём в него: иначе у проекта, который живёт только
    // исходниками, в просмотре не осталось бы ни одной ссылки.
    var go = $('#lbGo');
    var L = p.links || {};
    var gt = $('#lbGoTxt');
    if (L.demo) {
      go.href = L.demo;
      go.hidden = false;
      if (gt) gt.textContent = L.demoLabel || 'Открыть сайт';
    } else if (L.repo) {
      go.href = L.repo;
      go.hidden = false;
      if (gt) gt.textContent = 'GitHub';
    } else {
      go.hidden = true;
    }

    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    var x = $('.lb__x', lb);
    if (x) x.focus();
  }

  function closeLb() {
    var lb = $('#lb');
    if (!lb || lb.hidden) return;
    // Клип гасим и отпускаем источники: под закрытой модалкой он иначе продолжает
    // играть и держит декодер. Разметку всё равно пересоберёт следующий openLb.
    clearVideo($('#lbVid'));
    // И кадр возвращаем в нейтральное состояние: закрытый лайтбокс не должен
    // держать ничьё состояние - оба медиа-элемента пустые и в исходной видимости.
    var img = $('#lbImg');
    if (img) {
      img.hidden = false;
      img.removeAttribute('src');
    }
    // Полоску превью отпускаем вместе с кадром: закрытая модалка не должна
    // держать в разметке и в памяти десяток картинок.
    var shots = $('#lbShots');
    if (shots) { shots.textContent = ''; shots.hidden = true; }
    lbShots = [];
    lbShot = 0;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lbLast && lbLast.focus) lbLast.focus();
  }

  function stepLb(dir) {
    var list = withMedia();
    if (list.length < 2) return;
    var at = list.indexOf(lbIdx);
    openLb(list[(at + dir + list.length) % list.length]);
  }

  // Видимые и фокусируемые элементы внутри контейнера.
  // offsetParent здесь не годится: .lb позиционирован fixed, у детей он тоже null.
  function focusables(root) {
    return $$('a[href], button:not([disabled]), iframe, input, select, textarea, [tabindex]', root)
      .filter(function (n) {
        if (n.hidden || n.getAttribute('aria-hidden') === 'true') return false;
        var r = n.getBoundingClientRect();
        return !!(r.width || r.height);
      });
  }

  // Фокус не выпускаем за пределы диалога: иначе Tab уводит клавиатурного
  // пользователя на страницу под модалкой, которая перекрыта.
  function trapFocus(e, root) {
    var f = focusables(root);
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    var outside = !root.contains(a);
    if (e.shiftKey) {
      if (a === first || outside) { e.preventDefault(); last.focus(); }
    } else if (a === last || outside) {
      e.preventDefault(); first.focus();
    }
  }

  function initLb() {
    var lb = $('#lb');
    if (!lb) return;

    $$('[data-lb-close]', lb).forEach(function (n) { n.addEventListener('click', closeLb); });
    var prev = $('#lbPrev'), next = $('#lbNext');
    if (prev) prev.addEventListener('click', function () { stepLb(-1); });
    if (next) next.addEventListener('click', function () { stepLb(1); });

    // Кнопка в лайтбоксе - та же ссылка на демо, что и на карточке.
    var go = $('#lbGo');
    if (go) go.addEventListener('click', function (e) { demoClick(e, P[lbIdx]); });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      // Поверх лайтбокса может быть открыто демо - тогда клавиши его, а не наши.
      var demo = $('#demo');
      if (demo && !demo.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLb(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLb(1); }
      else if (e.key === 'Tab') trapFocus(e, lb);
    });
  }

  /* ---------- Демо в окне монитора ---------- */
  /* Рамка нарисована на CSS, игра идёт в iframe внутри неё. Константы размера
     дублируют формулу из .demo__screen в style.css - там по ним же считается
     ширина стекла. Меняешь в одном месте - поменяй и в другом. */
  var MON_CAP = 1280;        // потолок 720p: больше пикселей на кадр игре не нужно
  var MON_VW = .92;          // доля ширины окна
  var MON_RESERVE = 198;     // полоса панели управления (78) + низ (16) + рамка и подставка (104), px
  var MON_MIN = 430;         // уже стекло бесполезно: ссылка уходит в новую вкладку

  var demoLast = null, demoTimer = 0;

  // Ширина стекла при текущем окне. Считаем на каждый клик, а не один раз:
  // окно могли перетащить на другой монитор или повернуть экран.
  function monScreen() {
    return Math.min(MON_CAP,
                    window.innerWidth * MON_VW,
                    (window.innerHeight - MON_RESERVE) * 16 / 9);
  }

  // Единая точка входа для клика по ссылке на демо.
  function demoClick(e, p) {
    var L = (p && p.links) || {};
    if (!L.demo || !L.demoEmbed || monScreen() < MON_MIN) return;   // обычный переход в новую вкладку
    e.preventDefault();
    demoOpen(p);
  }

  function demoOpen(p) {
    var box = $('#demo'), screen = $('#demoScreen'), mon = $('#demoMon');
    var L = (p && p.links) || {};
    if (!box || !screen || !L.demo) return;

    demoLast = document.activeElement;

    $('#demoTitle').textContent = p.title;
    $('#demoExt').href = L.demo;
    var failLink = $('#demoFailLink');
    if (failLink) failLink.href = L.demo;

    // Кадр создаём заново на каждое открытие, а на закрытии удаляем: иначе игра
    // продолжает крутиться в фоне и держит GPU с памятью.
    var old = $('#demoFrame');
    if (old) old.remove();

    var fr = document.createElement('iframe');
    fr.id = 'demoFrame';
    fr.title = 'Демо: ' + p.title;
    // pointer-lock нужен двум играм из трёх (обзор мышью), fullscreen - кнопке
    // движка, autoplay - звуку после первого клика. Лишние токены браузер молча
    // игнорирует, поэтому перечисляем весь набор сразу.
    fr.setAttribute('allow', 'fullscreen; autoplay; gamepad; pointer-lock');
    fr.setAttribute('allowfullscreen', '');
    fr.src = L.demo;
    screen.appendChild(fr);

    if (mon) mon.classList.remove('is-ready');   // индикатор янтарный, пока грузится
    var fail = $('#demoFail');
    if (fail) fail.hidden = true;
    clearTimeout(demoTimer);
    demoTimer = setTimeout(function () { if (fail && !box.hidden) fail.hidden = false; }, 12000);

    fr.addEventListener('load', function () {
      clearTimeout(demoTimer);
      if (fail) fail.hidden = true;
      if (mon) mon.classList.add('is-ready');
      // Управление должно работать без лишнего клика: клавиатуру слушает документ
      // внутри кадра, значит фокус обязан уехать туда.
      try { fr.focus(); } catch (e) {}
    });

    box.hidden = false;
    document.body.style.overflow = 'hidden';
    var x = $('.demo__x', box);
    if (x) x.focus();
  }

  function demoClose() {
    var box = $('#demo');
    if (!box || box.hidden) return;
    clearTimeout(demoTimer);
    var fr = $('#demoFrame');
    if (fr) fr.remove();                 // гасим игру, а не прячем её
    box.hidden = true;
    var mon = $('#demoMon');
    if (mon) mon.classList.remove('is-ready');
    // Под демо может оставаться открытый лайтбокс - тогда прокрутку не снимаем.
    var lb = $('#lb');
    document.body.style.overflow = (lb && !lb.hidden) ? 'hidden' : '';
    if (demoLast && demoLast.focus) demoLast.focus();
  }

  function initDemo() {
    var box = $('#demo');
    if (!box) return;
    $$('[data-demo-close]', box).forEach(function (n) { n.addEventListener('click', demoClose); });

    // Escape сработает, пока фокус в самой странице. Как только он уехал внутрь
    // кадра, клавиши достаются игре - там остаётся крестик и клик по фону.
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); demoClose(); }
      else if (e.key === 'Tab') trapFocus(e, box);
    });
  }

  /* ---------- Меню по структуре сайта ---------- */
  // На узком экране живёт под кликом по имени в шапке. На широком пункты
  // стоят в шапке открыто (CSS, min-width: 901px), а клик по имени уводит
  // наверх - выпадающего списка там нет.
  function initMenu() {
    var btn = $('#logoBtn'), nav = $('#navMenu');
    if (!btn || !nav) return;

    var wide = window.matchMedia ? window.matchMedia('(min-width: 901px)') : null;
    function isWide() { return !!(wide && wide.matches); }

    function setOpen(open) {
      nav.hidden = !open;
      if (isWide()) return;              // aria-expanded у не-меню кнопки только путает
      btn.setAttribute('aria-expanded', String(open));
    }

    // Границу отслеживаем, а не читаем размер окна на лету: без сброса меню,
    // открытое на узком экране, осталось бы раскрытым и вылезло поверх шапки
    // после расширения окна.
    function syncWide() {
      if (isWide()) {
        setOpen(false);
        btn.removeAttribute('aria-expanded');
        btn.removeAttribute('aria-controls');
        btn.title = 'О себе';
      } else {
        btn.setAttribute('aria-controls', 'navMenu');
        btn.setAttribute('aria-expanded', String(!nav.hidden));
        btn.title = 'Меню разделов';
      }
    }

    btn.addEventListener('click', function (e) {
      // На широком экране имя - такой же якорь, как пункт меню «О себе»: это
      // подпись автора, а не кнопка «наверх». Раньше клик уводил к началу
      // страницы, и рядом с пунктом «О себе» читалось как две разные кнопки
      // с одним смыслом.
      if (isWide()) {
        var about = document.getElementById('about');
        if (about) about.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      e.stopPropagation();               // иначе клик тут же закроет меню обработчиком ниже
      setOpen(nav.hidden);
    });

    // переход по якорю - меню закрываем, дальше работает обычный скролл
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', function (e) {
      if (nav.hidden) return;
      if (nav.contains(e.target) || btn.contains(e.target)) return;
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !nav.hidden) { setOpen(false); btn.focus(); }
    });

    if (wide) {
      if (wide.addEventListener) wide.addEventListener('change', syncWide);
      else if (wide.addListener) wide.addListener(syncWide);   // Safari до 14
    }
    syncWide();

    // подсветка текущего раздела
    var links = $$('a[href^="#"]', nav);
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    if (!('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle('is-active', secs[i] === e.target); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) io.observe(s); });
  }

  /* ---------- Прогресс, появление ---------- */
  function initChrome() {
    // Шапка в разметке - header.hdr#top. Раньше здесь стоял $('#hdr'), такого id нет,
    // поэтому класс is-stuck (нижняя рамка при прокрутке) не включался никогда.
    var hdr = $('header.hdr'), bar = $('#progressBar');
    function onScroll() {
      if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8);
      if (bar) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (h > 0 ? Math.min(window.scrollY / h, 1) * 100 : 0) + '%';
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    var top = $('#totop');
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    var y = $('#year');
    if (y) y.textContent = new Date().getFullYear();

    var targets = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var ro = new IntersectionObserver(function (es, obs) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    targets.forEach(function (n) { ro.observe(n); });
  }

  /* ---------- Печатная машинка в hero ---------- */
  // Сценарий: набирается «AI / Engineer /», затем в строке роли печатается
  // «Vibe Co», автор «передумывает» — текст стирается по буквам до пустого,
  // и только потом набирается «AI-First Developer». Курсор-блок едет за
  // последней набранной буквой, в паузах мигает, в конце остаётся мигать.
  //
  // Разметка остаётся прежней: буквы — спаны внутри .tw-w (слово целиком, чтобы
  // перенос строки не рвал слова), пробелы и <br> на месте. «Vibe Co» живёт
  // отдельным скрытым <p class="hero__vibe"> (position:absolute поверх строки
  // роли), поэтому .hero__role.textContent чист и равен SITE.role. Без JS и при
  // ошибке всё статично: vibe скрыт атрибутом hidden, финальный текст на месте.
  //
  // prefers-reduced-motion здесь намеренно не проверяется: панель предпросмотра
  // WorkBuddy (Electron) отдаёт reduce, и печать с кареткой в ней пропадали.
  // Анимации для .tw-* в reduced-motion возвращены в style.css.
  function initTypewriter() {
    var host = $('[data-typewriter]');
    if (!host || !$('h1', host)) return;

    var caret = el('span', 'tw-caret');
    caret.setAttribute('aria-hidden', 'true');
    var h1 = $('h1', host);
    var role = $('.hero__role', host);
    var vibe = $('.hero__vibe', host);

    // Текстовые узлы блока -> слова .tw-w и буквы .tw-ch; возвращает буквы по порядку.
    function splitBlock(block) {
      if (!block) return [];
      var chars = [];
      var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null, false);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var word = el('span', 'tw-w');
          for (var i = 0; i < part.length; i++) {
            var ch = el('span', 'tw-ch', part.charAt(i));
            word.appendChild(ch);
            chars.push(ch);
          }
          frag.appendChild(word);
        });
        node.parentNode.replaceChild(frag, node);
      });
      return chars;
    }

    var h1Chars, roleChars, vibeChars;
    try {
      h1Chars = splitBlock(h1);
      roleChars = splitBlock(role);
      vibeChars = splitBlock(vibe);
    } catch (e) {
      // Если разбивка сорвалась на середине — показываем всё, что успели спрятать.
      $$('.tw-ch', host).forEach(function (c) { c.classList.add('is-on'); });
      return;
    }
    if (!h1Chars.length) return;

    // Очередь шагов: { wait, fn }. wait — пауза перед шагом, fn — что сделать.
    var steps = [];
    function step(wait, fn) { steps.push({ wait: wait, fn: fn || function () {} }); }
    function typeStep(ch, wait) {
      step(wait, function () {
        ch.classList.add('is-on');
        ch.parentNode.insertBefore(caret, ch.nextSibling);
        caret.classList.add('is-solid');
      });
    }
    function eraseStep(ch, wait) {
      step(wait, function () {
        ch.classList.remove('is-on');
        ch.parentNode.insertBefore(caret, ch);   // курсор встаёт на место стёртой буквы
        caret.classList.add('is-solid');
      });
    }
    function typeLine(chars, base, jitter) {
      chars.forEach(function (ch) {
        var d = base + Math.random() * jitter;
        if (ch.textContent === ' ') d += 45;     // пробел — короткая пауза
        typeStep(ch, d);
      });
    }

    // 1. Заголовок: «AI» -> «Engineer /».
    typeStep(h1Chars[0], 280);
    h1Chars.slice(1).forEach(function (ch) {
      var d = 58 + Math.random() * 20;
      if (ch.textContent === ' ') d += 55;
      if (ch.textContent === '/') d += 90;      // после «/» — вдох
      typeStep(ch, d);
    });

    if (vibeChars.length && roleChars.length) {
      // 2. «Vibe Co» в строке роли (поверх невидимой финальной строки).
      step(320, function () {
        vibe.hidden = false;
        vibeChars[0].parentNode.insertBefore(caret, vibeChars[0]);
        caret.classList.remove('is-solid');     // курсор мигает перед первой буквой
      });
      typeLine(vibeChars, 46, 16);
      // 3. Передумал: пауза с мигающим курсором, затем стираем всё до пустого.
      step(620, function () { caret.classList.remove('is-solid'); });
      for (var v = vibeChars.length - 1; v >= 0; v--) eraseStep(vibeChars[v], 32 + Math.random() * 12);
      step(320, function () {
        // Строка снова пуста: курсор в начало финальной роли, vibe прячем.
        roleChars[0].parentNode.insertBefore(caret, roleChars[0]);
        vibe.hidden = true;
        caret.classList.remove('is-solid');
      });
      // 4. Финальная строка: «AI-First Developer».
      typeLine(roleChars, 32, 16);
    } else {
      // Разметка без vibe: печатаем роль как раньше.
      step(320);
      typeLine(roleChars, 40, 22);
    }

    // Курсор стартует перед первой буквой заголовка и мигает в ожидании.
    h1Chars[0].parentNode.insertBefore(caret, h1Chars[0]);

    function next() {
      var s = steps.shift();
      if (!s) { caret.classList.remove('is-solid'); return; }   // конец — курсор мигает
      setTimeout(function () { s.fn(); next(); }, s.wait);
    }
    next();
  }

  // После полной загрузки страницы догружаем постеры всех карточек, включая
  // скрытые в других чипах: loading="lazy" у них срабатывает только в момент
  // показа, и переключение чипа/скролл ловили пустые места. Постеры небольшие
  // (суммарно ~0.5 МБ) и оседают в кэше (GitHub Pages max-age=600), зато чипы
  // открываются мгновенно. Запускаем после load, чтобы не отбирать канал у
  // CSS/шрифтов/первого экрана.
  function prefetchPosters() {
    if (typeof Image === 'undefined') return;
    var seen = {};
    P.forEach(function (p) {
      var u = p.clipPoster || p.shot || shotPoster(shotsOf(p)[0]);
      if (!u || seen[u]) return;
      seen[u] = 1;
      var im = new Image();
      im.decoding = 'async';
      im.src = u;
    });
  }

  function init() {
    fillSite();
    renderAbout();
    renderProjects();
    renderFilters();
    // Спаны карточек расставляет applyFilter, а renderFilters выходит раньше, если
    // фильтровать нечего (один тип проекта) - без этого вызова сетка осталась бы
    // без data-span.
    applyFilter();
    initMenu();
    initLb();
    initDemo();
    initClips();
    initTypewriter();
    initChrome();
    if (document.readyState === 'complete') setTimeout(prefetchPosters, 0);
    else window.addEventListener('load', function () { setTimeout(prefetchPosters, 0); }, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
