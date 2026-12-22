(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatRub = (n) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0₽`;

  // 1. Mobile drawer
  const toggleBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (toggleBtn && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      toggleBtn.setAttribute('aria-expanded', String(open));
    };
    toggleBtn.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));
    drawer.querySelectorAll('[data-drawer-link]').forEach((el) => {
      el.addEventListener('click', () => setOpen(false));
    });
  }

  // 2. Services Explorer
  const servicesData = {
    therapy: {
      tag: 'Терапия',
      title: 'Лечение кариеса и восстановление зубов',
      desc: 'Лечим поверхностный и глубокий кариес, восстанавливаем сколы и устанавливаем композитные виниры под местной анестезией.',
      items: ['Лечение поверхностного и глубокого кариеса', 'Восстановление анатомической формы зуба', 'Композитные виниры и замена старых пломб'],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Терапия',
    },
    endo: {
      tag: 'Эндодонтия',
      title: 'Лечение каналов под микроскопом',
      desc: 'Работаем с тонкими и сложными корневыми каналами под увеличением, чтобы сохранить зуб.',
      items: ['Пломбирование и перелечивание корневых каналов', 'Удаление штифтов и распломбирование', 'Лечение под стоматологическим микроскопом'],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Лечение каналов (эндодонтия)',
    },
    hygiene: {
      tag: 'Профилактика и гигиена',
      title: 'Профессиональная чистка и защита эмали',
      desc: 'Снимаем зубной камень и плотный налёт, полируем и укрепляем эмаль. Доступен комплекс «Всё включено» за 5 500 ₽.',
      items: ['Ультразвуковое снятие отложений и Air Flow', 'Полировка, фторирование и запечатывание фиссур', 'Бережное отбеливание зубов'],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Профчистка «Всё включено» (5 500 ₽)',
    },
    surgery: {
      tag: 'Хирургия',
      title: 'Бережное удаление и подготовка к имплантации',
      desc: 'Проводим удаление зубов и кист под местной анестезией, при необходимости возможно лечение под наркозом.',
      items: ['Удаление зубов и корней', 'Удаление кист и иссечение образований', 'Синус-лифтинг и костная пластика'],
      doctorName: 'Шарафуллин Ренат Мустафаевич',
      doctorImg: './assets/doctor-sharafullin.jpg',
      topic: 'Хирургия',
    },
    'ortho-prosthetics': {
      tag: 'Ортопедия',
      title: 'Коронки, виниры и протезирование',
      desc: 'Подбираем коронки, виниры и протезы под задачу и бюджет: металлокерамика, керамика или диоксид циркония.',
      items: ['Циркониевые и керамические коронки, металлокерамика', 'Керамические виниры', 'Съёмные и несъёмные протезы'],
      doctorName: 'Ибрагимова Лиана Ренатовна',
      doctorImg: './assets/doctor-ibragimova.jpg',
      topic: 'Ортопедия (коронки и протезирование)',
    },
    implant: {
      tag: 'Имплантология',
      title: 'Корейские импланты от 22 800 ₽',
      desc: 'Устанавливаем корейские импланты с пожизненной гарантией производителя и изготавливаем коронки.',
      items: ['Установка импланта с пожизненной гарантией', 'Временные и постоянные коронки на имплант', 'Доступна оплата частями 0%'],
      doctorName: 'Шарафуллин Ренат Мустафаевич',
      doctorImg: './assets/doctor-sharafullin.jpg',
      topic: 'Имплантация (от 22 800 ₽)',
    },
    orthodontics: {
      tag: 'Ортодонтия',
      title: 'Исправление прикуса для детей и взрослых',
      desc: 'Подбираем систему выравнивания зубов и сопровождаем до закрепления результата.',
      items: ['Брекеты, дуги и лигатуры', 'Каппы, ретейнеры, трейнеры и детские пластинки', 'Индивидуальный план коррекции прикуса'],
      doctorName: 'Латыпова Аделия Маратовна',
      doctorImg: './assets/doctor-latypova-current.webp',
      topic: 'Ортодонтия (исправление прикуса)',
    },
  };

  const explorer = document.querySelector('[data-services-explorer]');
  if (explorer) {
    const items = Array.from(explorer.querySelectorAll('[data-service-item]'));
    const tabs = explorer.querySelectorAll('[data-service-id]');
    const inner = explorer.querySelector('[data-detail-inner]');
    const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;

    // Hydrate inline mobile panels from single source of truth (servicesData)
    items.forEach((item) => {
      const id = item.dataset.serviceItem;
      const d = servicesData[id];
      const body = item.querySelector('[data-inline-body]');
      if (!d || !body) return;
      body.innerHTML = `
        <h3>${d.title}</h3>
        <p class="srv-desc">${d.desc}</p>
        <ul class="srv-points">${d.items.map((x) => `<li>${x}</li>`).join('')}</ul>
        <div class="srv-doctor">
          <img src="${d.doctorImg}" alt="${d.doctorName}" width="48" height="48">
          <div>
            <small>Профильный врач</small>
            <strong>${d.doctorName}</strong>
          </div>
        </div>
        <div class="srv-foot">
          <a class="btn btn-primary btn-sm" href="#booking" data-select-topic="${d.topic}">Записаться на приём</a>
          <a class="inline-link" href="#doctors">Все врачи →</a>
        </div>
      `;
    });

    const renderDesktop = (id) => {
      const d = servicesData[id];
      if (!d || !inner) return;
      inner.classList.add('is-switching');
      window.setTimeout(() => {
        explorer.querySelector('[data-detail-tag]').textContent = d.tag;
        explorer.querySelector('[data-detail-title]').textContent = d.title;
        explorer.querySelector('[data-detail-desc]').textContent = d.desc;
        explorer.querySelector('[data-detail-list]').innerHTML = d.items.map((x) => `<li>${x}</li>`).join('');
        const img = explorer.querySelector('[data-detail-doc-img]');
        img.src = d.doctorImg;
        img.alt = d.doctorName;
        explorer.querySelector('[data-detail-doc-name]').textContent = d.doctorName;
        explorer.querySelector('[data-detail-cta]').setAttribute('data-select-topic', d.topic);
        inner.classList.remove('is-switching');
      }, prefersReduced ? 0 : 100);
    };

    // Pin clicked tab in viewport while upper accordion panel collapses (zero scroll jump)
    let anchorRaf = 0;
    const pinDuringTransition = (el, startTop) => {
      cancelAnimationFrame(anchorRaf);
      const startTime = performance.now();
      const step = (now) => {
        const delta = el.getBoundingClientRect().top - startTop;
        if (Math.abs(delta) > 0.5) window.scrollBy(0, delta);
        if (now - startTime < 320) anchorRaf = requestAnimationFrame(step);
      };
      anchorRaf = requestAnimationFrame(step);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const clickedItem = tab.closest('[data-service-item]');
        const prevOpen = explorer.querySelector('.srv-item.is-open');
        const wasOpen = clickedItem === prevOpen;
        const startTop = tab.getBoundingClientRect().top;
        const needsPin = isMobile() && prevOpen && !wasOpen && items.indexOf(prevOpen) < items.indexOf(clickedItem);

        items.forEach((it) => {
          const btn = it.querySelector('[data-service-id]');
          const active = isMobile() ? (it === clickedItem && !wasOpen) : (it === clickedItem);
          it.classList.toggle('is-open', active);
          if (btn) {
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
            btn.setAttribute('aria-expanded', String(active));
          }
        });

        if (needsPin && !prefersReduced) {
          pinDuringTransition(tab, startTop);
        } else if (needsPin) {
          const delta = tab.getBoundingClientRect().top - startTop;
          if (Math.abs(delta) > 0.5) window.scrollBy(0, delta);
        }

        if (!isMobile()) renderDesktop(tab.dataset.serviceId);
      });
    });
  }

  // 3. Installment Calculator
  const calc = document.querySelector('[data-calc]');
  if (calc) {
    const range = calc.querySelector('[data-calc-range]');
    const amountLabel = calc.querySelector('[data-calc-amount-label]');
    const monthlyEl = calc.querySelector('[data-calc-monthly]');
    const presets = calc.querySelectorAll('[data-calc-preset]');
    const monthBtns = calc.querySelectorAll('[data-calc-months]');
    const ctaBtn = document.querySelector('[data-installment-cta]');
    let months = 12;

    const updateCalc = () => {
      const sum = Number(range.value);
      amountLabel.textContent = formatRub(sum);
      monthlyEl.textContent = `${formatRub(sum / months)} / мес`;
      if (ctaBtn) ctaBtn.dataset.selectTopic = `Рассрочка 0%: ${formatRub(sum)} на ${months} мес.`;
    };

    range.addEventListener('input', () => {
      presets.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.calcPreset) === Number(range.value)));
      updateCalc();
    });

    presets.forEach((b) => {
      b.addEventListener('click', () => {
        range.value = b.dataset.calcPreset;
        presets.forEach((p) => p.classList.remove('is-active'));
        b.classList.add('is-active');
        updateCalc();
      });
    });

    monthBtns.forEach((b) => {
      b.addEventListener('click', () => {
        months = Number(b.dataset.calcMonths);
        monthBtns.forEach((m) => m.classList.remove('is-active'));
        b.classList.add('is-active');
        updateCalc();
      });
    });

    updateCalc();
  }

  // 5. Clinic Gallery
  const mainImg = document.querySelector('[data-gallery-main]');
  const caption = document.querySelector('[data-gallery-caption]');
  const thumbs = document.querySelectorAll('[data-gallery-src]');
  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      thumbs.forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (mainImg) {
        mainImg.src = btn.dataset.gallerySrc;
        mainImg.alt = btn.dataset.galleryAlt;
      }
      if (caption) caption.textContent = btn.dataset.galleryAlt;
    });
  });

  // 6. Booking Form + 152-FZ + UTM capture
  const form = document.querySelector('[data-booking-form]');
  const topicInput = document.querySelector('[data-topic-input]');
  const topicBadge = document.querySelector('[data-topic-badge]');
  const topicText = document.querySelector('[data-topic-text]');
  const dayInput = document.querySelector('[data-day-input]');
  const dayChips = document.querySelectorAll('[data-day-chip]');
  const feedback = document.querySelector('[data-form-feedback]');

  const setTopic = (text) => {
    if (!topicInput || !topicBadge || !topicText) return;
    topicInput.value = text;
    topicText.textContent = text;
    topicBadge.hidden = !text;
  };

  const setDay = (val) => {
    if (dayInput) dayInput.value = val;
    dayChips.forEach((c) => c.classList.toggle('is-active', c.dataset.dayChip === val));
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-select-topic]');
    if (!trigger) return;
    setTopic(trigger.dataset.selectTopic || '');
    if (trigger.dataset.selectDay) setDay(trigger.dataset.selectDay);
  });

  document.querySelector('[data-topic-clear]')?.addEventListener('click', () => setTopic(''));
  dayChips.forEach((c) => c.addEventListener('click', () => setDay(c.dataset.dayChip)));

  // Capture UTM params from URL
  if (form) {
    const params = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
      const input = form.querySelector(`input[name="${k}"]`);
      if (input && params.has(k)) input.value = params.get(k);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#exp-name').value.trim();
      const phone = form.querySelector('#exp-phone').value.trim();
      const consent = form.querySelector('[data-consent-check]').checked;

      feedback.classList.remove('is-error', 'is-ok');
      if (!name || phone.replace(/\D/g, '').length < 10) {
        feedback.textContent = 'Укажите имя и телефон из 11 цифр, например +7 900 123-45-67';
        feedback.classList.add('is-error');
        return;
      }
      if (!consent) {
        feedback.textContent = 'Подтвердите согласие с политикой обработки персональных данных.';
        feedback.classList.add('is-error');
        return;
      }
      feedback.textContent = `Заявка принята (${dayInput.value}). Перезвоним на ${phone} за 15 минут.`;
      feedback.classList.add('is-ok');
      form.reset();
      setTopic('');
      setDay('Ближайший день');
    });
  }

  // 7. Policy modal & Back-to-top
  const dialog = document.querySelector('[data-policy-dialog]');
  document.querySelectorAll('[data-open-policy]').forEach((b) => {
    b.addEventListener('click', () => dialog?.showModal());
  });
  document.querySelector('[data-close-policy]')?.addEventListener('click', () => dialog?.close());

  const backTop = document.querySelector('[data-back-top]');
  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.hidden = window.scrollY < 1400;
    }, { passive: true });
  }
})();
