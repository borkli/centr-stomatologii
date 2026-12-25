(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatRub = (n) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0₽`;

  const buildDots = (count, labelPrefix, onSelect) => {
    const nav = document.createElement('div');
    nav.className = 'dc-carousel-dots';
    nav.setAttribute('role', 'tablist');
    const dots = [];
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dc-carousel-dot' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('aria-label', `${labelPrefix} ${i + 1} из ${count}`);
      btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      btn.addEventListener('click', () => onSelect(i));
      nav.appendChild(btn);
      dots.push(btn);
    }
    const setActive = (idx) => {
      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };
    return { nav, setActive };
  };

  const bindScrollDots = (track, slides, setActive) => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const trackLeft = track.getBoundingClientRect().left;
      let bestIdx = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      setActive(bestIdx);
    };
    track.addEventListener('scroll', () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    }, { passive: true });
  };

  // 0. Smooth noticeable per-block scroll reveal (triggers when block enters viewport)
  if (!prefersReduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('dc-reveal-ready');
    const isNarrow = window.matchMedia('(max-width: 640px)').matches;
    const revealTargets = document.querySelectorAll(
      '.dc-section__title, .dc-offer-flagship, .dc-offer-row, .dc-services-explorer, .dc-installment-panel, .dc-about-copy, .dc-about-media, .dc-doctors-grid, .dc-faq-board, .dc-booking-card'
    );

    // Assign subtle stagger delays to sibling cards inside grids
    document.querySelectorAll('.dc-offers-stack, .dc-doctors-grid').forEach((group) => {
      Array.from(group.children).forEach((child, idx) => {
        if (child.matches('.dc-offer-row, .dc-doc-card')) {
          child.style.setProperty('--dc-delay', `${idx * 95}ms`);
        }
      });
    });

    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: isNarrow ? 0.08 : 0.14, rootMargin: isNarrow ? '0px 0px -24px 0px' : '0px 0px -48px 0px' }
    );
    revealTargets.forEach((el) => {
      el.classList.add('dc-reveal');
      revObs.observe(el);
    });
  }

  // Context-aware booking banner: clicking a doctor or offer pre-fills context in #booking
  const bookingCard = document.getElementById('booking');
  const setBookingContext = (label) => {
    if (!bookingCard || !label) return;
    let banner = bookingCard.querySelector('.dc-booking-context');
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'dc-booking-context';
      const lead = bookingCard.querySelector('.dc-booking-lead');
      if (lead && lead.nextSibling) {
        lead.parentNode.insertBefore(banner, lead.nextSibling);
      } else {
        bookingCard.appendChild(banner);
      }
    }
    banner.innerHTML = '';
    const txt = document.createElement('span');
    txt.textContent = label;
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'dc-booking-context__clear';
    clearBtn.setAttribute('aria-label', 'Убрать выбор');
    clearBtn.textContent = '×';
    clearBtn.addEventListener('click', () => {
      banner.remove();
      const hidden = bookingCard.querySelector('input[name="dc_booking_context"]');
      if (hidden) hidden.value = '';
    });
    banner.appendChild(txt);
    banner.appendChild(clearBtn);

    const form = bookingCard.querySelector('form');
    if (form) {
      let hidden = form.querySelector('input[name="dc_booking_context"]');
      if (!hidden) {
        hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = 'dc_booking_context';
        form.appendChild(hidden);
      }
      hidden.value = label;
    }
  };

  // Toggle mobile/tablet burger button: handle pointerdown BEFORE WP focusout closes & re-opens on click
  document.addEventListener(
    'pointerdown',
    (e) => {
      const openBtn = e.target.closest('.dc-nav .wp-block-navigation__responsive-container-open');
      if (!openBtn) return;
      const nav = openBtn.closest('.dc-nav');
      const modal = nav && nav.querySelector('.wp-block-navigation__responsive-container.is-menu-open');
      if (!modal) {
        delete openBtn.dataset.dcClosing;
        return;
      }
      openBtn.dataset.dcClosing = '1';
      e.preventDefault();
    },
    true
  );
  document.addEventListener(
    'click',
    (e) => {
      const openBtn = e.target.closest('.dc-nav .wp-block-navigation__responsive-container-open');
      if (!openBtn) return;
      const nav = openBtn.closest('.dc-nav');
      const modal = nav && nav.querySelector('.wp-block-navigation__responsive-container.is-menu-open');
      if (!modal && openBtn.dataset.dcClosing !== '1') return;
      delete openBtn.dataset.dcClosing;
      e.preventDefault();
      e.stopImmediatePropagation();
      const closeBtn = (modal || nav).querySelector('.wp-block-navigation__responsive-container-close');
      if (closeBtn && modal) closeBtn.click();
    },
    true
  );

  // Smart anchor navigation: #top scrolls to 0; sections center in viewport (or align cleanly below header)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href*="#"]');
    if (!link) return;
    if (link.dataset.bookingContext) {
      setBookingContext(link.dataset.bookingContext);
    }
    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const norm = (p) => p.replace(/\/index\.html$/, '').replace(/\/+$/, '');
    if (norm(url.pathname) !== norm(window.location.pathname)) return;

    const id = url.hash.slice(1);
    if (!id || id === 'top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', window.location.pathname);
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();

    const sec = target.closest('.dc-section') || target;
    sec.querySelectorAll('.dc-reveal').forEach((el) => el.classList.add('is-visible'));
    if (sec.classList.contains('dc-reveal')) sec.classList.add('is-visible');

    const header = document.querySelector('.dc-header');
    const headerH = header ? header.getBoundingClientRect().height : 73;
    const availH = window.innerHeight - headerH;
    const cs = getComputedStyle(target);
    const padTop = parseFloat(cs.paddingTop) || 0;
    const padBot = parseFloat(cs.paddingBottom) || 0;
    const rect = target.getBoundingClientRect();
    const contentTop = rect.top + window.scrollY + padTop;
    const contentH = Math.max(0, rect.height - padTop - padBot);

    let destY;
    if (contentH > 0 && contentH <= availH - 32) {
      destY = contentTop - headerH - Math.round((availH - contentH) / 2);
    } else {
      destY = contentTop - headerH - 24;
    }

    window.scrollTo({
      top: Math.max(0, Math.round(destY)),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    history.replaceState(null, '', `#${id}`);
  });

  // 0b. Mobile navigation drawer: append phone + CTA & auto-close on anchor click
  const navContent = document.querySelector('.dc-nav .wp-block-navigation__responsive-container-content');
  if (navContent && !navContent.querySelector('.dc-mobile-menu-footer')) {
    const foot = document.createElement('div');
    foot.className = 'dc-mobile-menu-footer';
    foot.innerHTML = `
      <a class="dc-mobile-menu-phone" href="tel:+78432072752">+7 843 207 27 52</a>
      <a class="dc-mobile-menu-cta" href="#booking">Записаться на приём</a>
    `;
    navContent.appendChild(foot);
  }
  document.addEventListener('click', (e) => {
    const openMenu = document.querySelector('.dc-nav .wp-block-navigation__responsive-container.is-menu-open');
    if (!openMenu) return;
    const closeBtn = openMenu.querySelector('.wp-block-navigation__responsive-container-close');
    if (!closeBtn) return;
    // Close on anchor link click OR outside click (ignoring the burger button itself)
    const clickedAnchor = e.target.closest('.dc-nav .is-menu-open a[href^="#"], .dc-nav .is-menu-open a[href^="/#"]');
    const clickedInsideMenu = e.target.closest('.dc-nav .wp-block-navigation__responsive-container');
    const clickedBurger = e.target.closest('.dc-nav .wp-block-navigation__responsive-container-open');
    if (clickedAnchor || (!clickedInsideMenu && !clickedBurger)) {
      closeBtn.click();
    }
  });

  // 1. Services Explorer: desktop 2-col sticky + mobile stutter-free inline accordion
  const explorer = document.querySelector('.dc-services-explorer');
  if (explorer) {
    const items = Array.from(explorer.querySelectorAll('.dc-service-item'));
    const listCol = document.createElement('div');
    listCol.className = 'dc-services-list-col';
    const detailCol = document.createElement('aside');
    detailCol.className = 'dc-service-detail-col';
    detailCol.setAttribute('aria-live', 'polite');

    items.forEach((item) => {
      const head = item.querySelector('.dc-service-head');
      const body = item.querySelector('.dc-service-body');
      if (head) {
        head.setAttribute('role', 'button');
        head.setAttribute('tabindex', '0');
        head.setAttribute('aria-expanded', item.classList.contains('is-open') ? 'true' : 'false');
      }
      if (body) {
        const inner = document.createElement('div');
        inner.className = 'dc-service-body__inner';
        while (body.firstChild) inner.appendChild(body.firstChild);
        body.appendChild(inner);
      }
      listCol.appendChild(item);
    });

    explorer.appendChild(listCol);
    explorer.appendChild(detailCol);
    explorer.classList.add('is-enhanced');

    const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;
    const renderDesktop = (item) => {
      const inner = item.querySelector('.dc-service-body__inner');
      if (!inner) return;
      detailCol.innerHTML = `<div class="dc-service-detail__body">${inner.innerHTML}</div>`;
    };
    const syncAria = () => {
      items.forEach((it) => {
        const h = it.querySelector('.dc-service-head');
        if (h) h.setAttribute('aria-expanded', it.classList.contains('is-open') ? 'true' : 'false');
      });
    };
    if (items[0]) renderDesktop(items[0]);

    const activate = (item) => {
      if (!isMobile()) {
        items.forEach((it) => it.classList.toggle('is-open', it === item));
        renderDesktop(item);
        syncAria();
        return;
      }

      // Mobile/tablet single-open: collapse upper item instantly + lock clicked card viewport Y (0px jump)
      const prevOpen = listCol.querySelector('.dc-service-item.is-open');
      if (prevOpen === item) {
        item.classList.remove('is-open');
        syncAria();
        return;
      }

      if (prevOpen) {
        const collapseAbove = items.indexOf(prevOpen) < items.indexOf(item);
        const topBefore = collapseAbove ? item.getBoundingClientRect().top : 0;
        if (collapseAbove) prevOpen.classList.add('is-instant-close');
        prevOpen.classList.remove('is-open');
        if (collapseAbove) {
          const delta = item.getBoundingClientRect().top - topBefore;
          if (delta !== 0) {
            const root = document.documentElement;
            const prevBehavior = root.style.scrollBehavior;
            root.style.scrollBehavior = 'auto';
            window.scrollBy(0, delta);
            root.style.scrollBehavior = prevBehavior;
          }
          requestAnimationFrame(() => prevOpen.classList.remove('is-instant-close'));
        }
      }

      item.classList.add('is-open');
      syncAria();
    };

    items.forEach((item) => {
      const head = item.querySelector('.dc-service-head');
      if (!head) return;
      head.addEventListener('click', () => activate(item));
      head.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(item);
        }
      });
    });
  }

  // 2. Installment 0% Calculator with smooth value bump & aria-pressed
  const calcMount = document.querySelector('.dc-calc-mount');
  if (calcMount) {
    calcMount.innerHTML = `
      <div class="dc-calc-ui">
        <div class="dc-calc-presets" role="group" aria-label="Быстрый выбор суммы">
          <button class="dc-preset-btn" type="button" data-sum="15000" aria-pressed="false"><span>Лечение</span><b>15\u00A0000\u00A0₽</b></button>
          <button class="dc-preset-btn is-active" type="button" data-sum="22800" aria-pressed="true"><span>Имплант</span><b>22\u00A0800\u00A0₽</b></button>
          <button class="dc-preset-btn" type="button" data-sum="60000" aria-pressed="false"><span>Коронки</span><b>60\u00A0000\u00A0₽</b></button>
        </div>
        <div>
          <div class="dc-calc-row">
            <label for="dc-calc-range">Сумма лечения</label>
            <strong data-calc-sum>22\u00A0800\u00A0₽</strong>
          </div>
          <input id="dc-calc-range" type="range" min="3000" max="150000" step="200" value="22800">
        </div>
        <div class="dc-calc-months" role="group" aria-label="Срок рассрочки">
          <button class="dc-month-btn" type="button" data-months="6" aria-pressed="false">6 месяцев</button>
          <button class="dc-month-btn is-active" type="button" data-months="12" aria-pressed="true">12 месяцев</button>
        </div>
        <div class="dc-calc-output">
          <span>Ориентировочный платёж</span>
          <strong data-calc-monthly>1\u00A0900\u00A0₽ / мес</strong>
          <small>Переплата 0\u00A0₽ \u00B7 точный график после составления плана лечения</small>
        </div>
      </div>
    `;
    const range = calcMount.querySelector('#dc-calc-range');
    const sumEl = calcMount.querySelector('[data-calc-sum]');
    const monthlyEl = calcMount.querySelector('[data-calc-monthly]');
    const presets = calcMount.querySelectorAll('.dc-preset-btn');
    const monthsBtns = calcMount.querySelectorAll('.dc-month-btn');
    let months = 12;
    let bumpTimer = 0;

    const update = () => {
      const sum = Number(range.value);
      sumEl.textContent = formatRub(sum);
      monthlyEl.textContent = `${formatRub(sum / months)} / мес`;
      if (!prefersReduced) {
        monthlyEl.classList.add('is-bump');
        clearTimeout(bumpTimer);
        bumpTimer = setTimeout(() => monthlyEl.classList.remove('is-bump'), 160);
      }
    };
    range.addEventListener('input', () => {
      presets.forEach((b) => {
        const active = Number(b.dataset.sum) === Number(range.value);
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      update();
    });
    presets.forEach((b) => {
      b.addEventListener('click', () => {
        range.value = b.dataset.sum;
        presets.forEach((p) => {
          const active = p === b;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        update();
      });
    });
    monthsBtns.forEach((b) => {
      b.addEventListener('click', () => {
        months = Number(b.dataset.months);
        monthsBtns.forEach((m) => {
          const active = m === b;
          m.classList.toggle('is-active', active);
          m.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        update();
      });
    });
  }

  // 3. Clinic Gallery -> desktop stage + pagination dots + thumbs; mobile/tablet scroll-snap carousel + dots
  const gallery = document.querySelector('.dc-clinic-gallery');
  if (gallery) {
    const figures = Array.from(gallery.querySelectorAll('.wp-block-image'));
    if (figures.length > 0) {
      const stage = document.createElement('figure');
      stage.className = 'dc-gallery-stage';
      const stageImg = document.createElement('img');
      const stageCap = document.createElement('figcaption');
      stage.appendChild(stageImg);
      stage.appendChild(stageCap);

      const carouselWrap = document.createElement('div');
      carouselWrap.className = 'dc-gallery-carousel-wrap';
      const carouselTrack = document.createElement('div');
      carouselTrack.className = 'dc-gallery-carousel';
      const slides = figures.map((fig) => {
        const img = fig.querySelector('img');
        const cap = fig.querySelector('figcaption');
        const slide = document.createElement('figure');
        slide.className = 'dc-gallery-slide';
        const sImg = document.createElement('img');
        sImg.src = img ? (img.currentSrc || img.src) : '';
        sImg.alt = img ? (img.alt || '') : '';
        sImg.loading = 'lazy';
        sImg.decoding = 'async';
        const sCap = document.createElement('figcaption');
        sCap.textContent = cap ? cap.textContent : (img ? img.alt : '');
        slide.appendChild(sImg);
        slide.appendChild(sCap);
        carouselTrack.appendChild(slide);
        return slide;
      });

      const showDesktop = (idx) => {
        const fig = figures[idx];
        const img = fig ? fig.querySelector('img') : null;
        const cap = fig ? fig.querySelector('figcaption') : null;
        if (!img) return;
        stageImg.src = img.currentSrc || img.src;
        stageImg.alt = img.alt || '';
        stageCap.textContent = cap ? cap.textContent : img.alt || '';
        figures.forEach((f, i) => f.classList.toggle('is-active', i === idx));
      };

      const mobileDots = buildDots(slides.length, 'Фото клиники', (i) => {
        const target = slides[i];
        if (!target) return;
        const padLeft = parseFloat(getComputedStyle(carouselTrack).paddingLeft) || 0;
        carouselTrack.scrollTo({
          left: target.offsetLeft - carouselTrack.offsetLeft - padLeft,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
        mobileDots.setActive(i);
      });
      bindScrollDots(carouselTrack, slides, mobileDots.setActive);

      carouselWrap.appendChild(carouselTrack);
      carouselWrap.appendChild(mobileDots.nav);

      gallery.parentNode.insertBefore(stage, gallery);
      gallery.parentNode.insertBefore(carouselWrap, stage);
      gallery.classList.add('is-thumbs');

      showDesktop(0);
      figures.forEach((fig, idx) => {
        fig.setAttribute('role', 'button');
        fig.setAttribute('tabindex', '0');
        fig.addEventListener('click', () => showDesktop(idx));
        fig.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            showDesktop(idx);
          }
        });
      });
    }
  }

  // 3b. Doctors mobile carousel pagination dots
  const doctorsGrid = document.querySelector('.dc-doctors-grid');
  if (doctorsGrid) {
    const cards = Array.from(doctorsGrid.querySelectorAll('.dc-doc-card'));
    if (cards.length > 1) {
      const docDots = buildDots(cards.length, 'Врач', (i) => {
        const card = cards[i];
        if (!card) return;
        doctorsGrid.scrollTo({
          left: card.offsetLeft - doctorsGrid.offsetLeft - 18,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
        docDots.setActive(i);
      });
      docDots.nav.classList.add('dc-doctors-dots');
      doctorsGrid.parentNode.insertBefore(docDots.nav, doctorsGrid.nextSibling);
      bindScrollDots(doctorsGrid, cards, docDots.setActive);
    }
  }

  // 3c. FAQ single-open accordion with 0px viewport anchor lock (desktop & mobile)
  const faqBoard = document.querySelector('.dc-faq-board');
  if (faqBoard) {
    const faqItems = Array.from(faqBoard.querySelectorAll('details.dc-faq-item'));
    faqItems.forEach((item) => {
      const summary = item.querySelector('summary');
      if (!summary) return;
      summary.addEventListener('click', (e) => {
        if (item.open) return; // let native toggle close the currently open item
        const prevOpen = faqItems.find((other) => other !== item && other.open);
        if (!prevOpen) return;
        e.preventDefault();
        const collapseAbove = faqItems.indexOf(prevOpen) < faqItems.indexOf(item);
        const topBefore = collapseAbove ? item.getBoundingClientRect().top : 0;
        prevOpen.open = false;
        if (collapseAbove) {
          const delta = item.getBoundingClientRect().top - topBefore;
          if (delta !== 0) {
            const root = document.documentElement;
            const prevBehavior = root.style.scrollBehavior;
            root.style.scrollBehavior = 'auto';
            window.scrollBy(0, delta);
            root.style.scrollBehavior = prevBehavior;
          }
        }
        item.open = true;
      });
    });
  }

  // 4. Replace native OS <select> in WPForms with compact brand-styled day chips
  const dayField = document.querySelector('.dc-field-day');
  if (dayField) {
    const select = dayField.querySelector('select');
    if (select) {
      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'dc-day-chips';
      chipsWrap.setAttribute('role', 'group');
      chipsWrap.setAttribute('aria-label', 'Удобный день приёма');
      Array.from(select.options).forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dc-day-chip' + (opt.selected ? ' is-active' : '');
        btn.setAttribute('aria-pressed', opt.selected ? 'true' : 'false');
        btn.textContent = opt.textContent;
        btn.addEventListener('click', () => {
          select.value = opt.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          chipsWrap.querySelectorAll('.dc-day-chip').forEach((c) => {
            const active = c === btn;
            c.classList.toggle('is-active', active);
            c.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
        chipsWrap.appendChild(btn);
      });
      select.parentNode.insertBefore(chipsWrap, select.nextSibling);
    }
  }

  // 5. Auto lazy-load interactive 2GIS organization map via IntersectionObserver (zero competitor ads)
  // Single lazy mechanism (no iframe.loading='lazy') + explicit container height for Safari/WebKit.
  const mapFrame = document.querySelector('.dc-map-frame');
  if (mapFrame) {
    const mountMap = () => {
      if (mapFrame.dataset.loaded) return;
      mapFrame.dataset.loaded = '1';
      const rect = mapFrame.getBoundingClientRect();
      const iframe = document.createElement('iframe');
      iframe.src =
        'https://widgets.2gis.com/widget?type=firmsonmap&options=%7B%22pos%22%3A%7B%22lat%22%3A55.78533358789559%2C%22lon%22%3A49.19624090194703%2C%22zoom%22%3A16%7D%2C%22opt%22%3A%7B%22city%22%3A%22kazan%22%7D%2C%22org%22%3A%2270000001034032104%22%7D';
      iframe.title = 'Карта 2ГИС: Центр стоматологии, Казань, проспект Камалеева, 34';
      if (rect.width > 0) iframe.width = String(Math.round(rect.width));
      iframe.height = String(Math.max(300, Math.round(rect.height || 440)));
      mapFrame.appendChild(iframe);
    };
    if ('IntersectionObserver' in window) {
      const mapObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            mountMap();
            mapObs.disconnect();
          }
        },
        { rootMargin: '600px 0px' }
      );
      mapObs.observe(mapFrame);
    } else {
      mountMap();
    }
  }
  // 6. Licenses page: 3-card carousel with pagination dots + fullscreen zoom lightbox
  const licGallery = document.querySelector('.dc-licenses-gallery');
  if (licGallery) {
    const figures = Array.from(licGallery.querySelectorAll('.wp-block-image'));
    if (figures.length > 0) {
      const wrap = document.createElement('div');
      wrap.className = 'dc-licenses-wrap alignwide';
      licGallery.parentNode.insertBefore(wrap, licGallery);
      wrap.appendChild(licGallery);
      licGallery.classList.add('is-carousel');

      const scrollToIdx = (idx) => {
        const clamped = Math.max(0, Math.min(figures.length - 1, idx));
        const target = figures[clamped];
        if (!target) return;
        const padLeft = parseFloat(getComputedStyle(licGallery).paddingLeft) || 0;
        licGallery.scrollTo({
          left: target.offsetLeft - licGallery.offsetLeft - padLeft,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
        licDots.setActive(clamped);
      };

      const licDots = buildDots(figures.length, 'Документ', scrollToIdx);
      let currentCarouselIdx = 0;
      const syncActive = (i) => {
        currentCarouselIdx = i;
        licDots.setActive(i);
      };
      bindScrollDots(licGallery, figures, syncActive);

      const navRow = document.createElement('div');
      navRow.className = 'dc-licenses-nav';
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'dc-licenses-arrow';
      prevBtn.setAttribute('aria-label', 'Предыдущий документ');
      prevBtn.textContent = '‹';
      prevBtn.addEventListener('click', () => scrollToIdx(currentCarouselIdx - 1));

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'dc-licenses-arrow';
      nextBtn.setAttribute('aria-label', 'Следующий документ');
      nextBtn.textContent = '›';
      nextBtn.addEventListener('click', () => scrollToIdx(currentCarouselIdx + 1));

      navRow.appendChild(prevBtn);
      navRow.appendChild(licDots.nav);
      navRow.appendChild(nextBtn);
      wrap.appendChild(navRow);

      // Build fullscreen zoom lightbox
      const items = figures.map((fig) => {
        const img = fig.querySelector('img');
        const cap = fig.querySelector('figcaption');
        return {
          src: img ? (img.dataset.full || img.currentSrc || img.src) : '',
          alt: img ? (img.alt || '') : '',
          caption: cap ? cap.textContent.trim() : (img ? img.alt : ''),
        };
      });

      const lb = document.createElement('div');
      lb.className = 'dc-lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Просмотр документа');
      lb.hidden = true;
      lb.innerHTML = `
        <div class="dc-lightbox__toolbar">
          <button type="button" class="dc-lightbox__btn dc-lightbox__zoom" aria-label="Увеличить">+</button>
          <button type="button" class="dc-lightbox__btn dc-lightbox__close" aria-label="Закрыть">×</button>
        </div>
        <button type="button" class="dc-lightbox__btn dc-lightbox__prev" aria-label="Предыдущий документ">‹</button>
        <div class="dc-lightbox__stage"><img class="dc-lightbox__img" src="" alt=""></div>
        <button type="button" class="dc-lightbox__btn dc-lightbox__next" aria-label="Следующий документ">›</button>
        <div class="dc-lightbox__caption"></div>
      `;
      document.body.appendChild(lb);

      const lbStage = lb.querySelector('.dc-lightbox__stage');
      const lbImg = lb.querySelector('.dc-lightbox__img');
      const lbCap = lb.querySelector('.dc-lightbox__caption');
      const lbZoom = lb.querySelector('.dc-lightbox__zoom');
      let lbIdx = 0;

      const setZoom = (zoomed) => {
        lbStage.classList.toggle('is-zoomed', zoomed);
        lbZoom.textContent = zoomed ? '−' : '+';
        lbZoom.setAttribute('aria-label', zoomed ? 'Уменьшить' : 'Увеличить');
      };

      const openLb = (idx) => {
        lbIdx = (idx + items.length) % items.length;
        const it = items[lbIdx];
        lbImg.src = it.src;
        lbImg.alt = it.alt;
        lbCap.textContent = `${lbIdx + 1} / ${items.length} · ${it.caption}`;
        setZoom(false);
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
      };

      const closeLb = () => {
        lb.hidden = true;
        document.body.style.overflow = '';
        setZoom(false);
      };

      figures.forEach((fig, idx) => {
        fig.setAttribute('role', 'button');
        fig.setAttribute('tabindex', '0');
        fig.addEventListener('click', () => openLb(idx));
        fig.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLb(idx);
          }
        });
      });

      lbZoom.addEventListener('click', () => setZoom(!lbStage.classList.contains('is-zoomed')));
      lbImg.addEventListener('click', () => setZoom(!lbStage.classList.contains('is-zoomed')));
      lb.querySelector('.dc-lightbox__close').addEventListener('click', closeLb);
      lb.querySelector('.dc-lightbox__prev').addEventListener('click', () => openLb(lbIdx - 1));
      lb.querySelector('.dc-lightbox__next').addEventListener('click', () => openLb(lbIdx + 1));
      lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target === lbStage) closeLb();
      });
      document.addEventListener('keydown', (e) => {
        if (lb.hidden) return;
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft') openLb(lbIdx - 1);
        else if (e.key === 'ArrowRight') openLb(lbIdx + 1);
      });
    }
  }
})();
