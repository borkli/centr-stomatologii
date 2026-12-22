(() => {
  // Progressive scroll reveal (respects prefers-reduced-motion)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
  }

  // Smooth mobile drawer
  const toggleBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (toggleBtn && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      toggleBtn.setAttribute('aria-expanded', String(open));
    };
    toggleBtn.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));
    drawer.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  // Interactive Services Explorer (Signature Device 1)
  const servicesData = {
    therapy: {
      tag: 'Терапия',
      title: 'Лечение кариеса и восстановление зубов',
      desc: 'Лечим поверхностный и глубокий кариес, аккуратно восстанавливаем сколы и устанавливаем композитные виниры под современной анестезией.',
      items: [
        'Лечение поверхностного и глубокого кариеса',
        'Восстановление анатомической формы зуба',
        'Композитные виниры и замена старых пломб',
      ],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Терапия',
    },
    endo: {
      tag: 'Эндодонтия',
      title: 'Лечение каналов под микроскопом',
      desc: 'Работаем с тонкими и сложными корневыми каналами под увеличением, чтобы сохранить собственный зуб.',
      items: [
        'Пломбирование и перелечивание корневых каналов',
        'Удаление штифтов и распломбирование',
        'Лечение под стоматологическим микроскопом',
      ],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Лечение каналов (эндодонтия)',
    },
    hygiene: {
      tag: 'Профилактика и гигиена',
      title: 'Профессиональная чистка и защита эмали',
      desc: 'Снимаем зубной камень и плотный налёт, полируем и укрепляем эмаль. Доступен комплекс «Всё включено» за 5 500 ₽.',
      items: [
        'Ультразвуковое снятие отложений и Air Flow',
        'Полировка, фторирование и запечатывание фиссур',
        'Бережное отбеливание зубов',
      ],
      doctorName: 'Гараев Рустем Минзагирович',
      doctorImg: './assets/doctor-garaev.jpg',
      topic: 'Профессиональная чистка и гигиена',
    },
    surgery: {
      tag: 'Хирургия',
      title: 'Бережное удаление и подготовка к имплантации',
      desc: 'Проводим удаление любой сложности без боли, при необходимости возможно лечение под наркозом.',
      items: [
        'Удаление зубов и корней',
        'Удаление кист и иссечение образований',
        'Синус-лифтинг и костная пластика',
      ],
      doctorName: 'Шарафуллин Ренат Мустафаевич',
      doctorImg: './assets/doctor-sharafullin.jpg',
      topic: 'Хирургия',
    },
    'ortho-prosthetics': {
      tag: 'Ортопедия',
      title: 'Коронки, виниры и протезирование',
      desc: 'Подбираем ортопедические конструкции под ваш бюджет и задачу: от металлокерамики до циркония.',
      items: [
        'Циркониевые и керамические коронки, металлокерамика',
        'Керамические виниры',
        'Съёмные и несъёмные протезы',
      ],
      doctorName: 'Ибрагимова Лиана Ренатовна',
      doctorImg: './assets/doctor-ibragimova.jpg',
      topic: 'Ортопедия (коронки и протезирование)',
    },
    implant: {
      tag: 'Имплантология',
      title: 'Корейские импланты от 22 800 ₽',
      desc: 'Устанавливаем корейские импланты с пожизненной гарантией производителя и изготавливаем коронки.',
      items: [
        'Установка импланта с пожизненной гарантией',
        'Временные и постоянные коронки на имплант',
        'Доступна оплата частями без переплаты',
      ],
      doctorName: 'Шарафуллин Ренат Мустафаевич',
      doctorImg: './assets/doctor-sharafullin.jpg',
      topic: 'Имплантация (от 22 800 ₽)',
    },
    orthodontics: {
      tag: 'Ортодонтия',
      title: 'Исправление прикуса для детей и взрослых',
      desc: 'Подбираем систему выравнивания зубов и сопровождаем до закрепления результата.',
      items: [
        'Брекеты, дуги и лигатуры',
        'Каппы, ретейнеры, трейнеры и детские пластинки',
        'Индивидуальный план коррекции прикуса',
      ],
      doctorName: 'Латыпова Аделия Маратовна',
      doctorImg: './assets/doctor-latypova-current.webp',
      topic: 'Ортодонтия (исправление прикуса)',
    },
  };

  const explorer = document.querySelector('[data-services-explorer]');
  if (explorer) {
    const tabs = explorer.querySelectorAll('[data-service-id]');
    const inner = explorer.querySelector('[data-detail-inner]');
    const tagEl = explorer.querySelector('[data-detail-tag]');
    const titleEl = explorer.querySelector('[data-detail-title]');
    const descEl = explorer.querySelector('[data-detail-desc]');
    const listEl = explorer.querySelector('[data-detail-list]');
    const docImg = explorer.querySelector('[data-detail-doc-img]');
    const docName = explorer.querySelector('[data-detail-doc-name]');
    const ctaEl = explorer.querySelector('[data-detail-cta]');

    const renderService = (id) => {
      const data = servicesData[id];
      if (!data || !inner) return;
      inner.classList.add('is-switching');
      window.setTimeout(() => {
        if (tagEl) tagEl.textContent = data.tag;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;
        if (listEl) {
          listEl.innerHTML = data.items.map((item) => `<li>${item}</li>`).join('');
        }
        if (docImg) {
          docImg.src = data.doctorImg;
          docImg.alt = data.doctorName;
        }
        if (docName) docName.textContent = data.doctorName;
        if (ctaEl) ctaEl.setAttribute('data-select-topic', data.topic);
        inner.classList.remove('is-switching');
      }, prefersReduced ? 0 : 120);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const id = tab.getAttribute('data-service-id');
        tabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        renderService(id);
      });
    });
  }

  // Interactive Installment Calculator (Signature Device 2)
  const calc = document.querySelector('[data-calc]');
  if (calc) {
    const range = calc.querySelector('[data-calc-range]');
    const amountLabel = calc.querySelector('[data-calc-amount-label]');
    const monthlyLabel = calc.querySelector('[data-calc-monthly]');
    const presets = calc.querySelectorAll('[data-calc-preset]');
    const monthBtns = calc.querySelectorAll('[data-calc-months]');
    const installCta = document.querySelector('[data-installment-cta]');

    let amount = Number(range?.value || 22800);
    let months = 12;

    const formatRub = (n) => `${Math.round(n).toLocaleString('ru-RU')} ₽`;

    const updateCalc = () => {
      const monthly = Math.ceil(amount / months / 50) * 50;
      if (amountLabel) amountLabel.textContent = formatRub(amount);
      if (monthlyLabel) monthlyLabel.textContent = `${formatRub(monthly)} / мес`;
      if (installCta) {
        installCta.setAttribute(
          'data-select-topic',
          `Рассрочка 0%: ${formatRub(amount)} на ${months} мес.`
        );
      }
      presets.forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-calc-preset')) === amount);
      });
    };

    if (range) {
      range.addEventListener('input', () => {
        amount = Number(range.value);
        updateCalc();
      });
    }

    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        amount = Number(btn.getAttribute('data-calc-preset'));
        if (range) range.value = String(amount);
        updateCalc();
      });
    });

    monthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        months = Number(btn.getAttribute('data-calc-months'));
        monthBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        updateCalc();
      });
    });

    updateCalc();
  }

  // Clinic photo gallery with crossfade + caption
  const mainImg = document.querySelector('[data-gallery-main]');
  const captionEl = document.querySelector('[data-gallery-caption]');
  const thumbs = document.querySelectorAll('[data-gallery-src]');
  if (mainImg && thumbs.length) {
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-gallery-src');
        const alt = btn.getAttribute('data-gallery-alt') || '';
        thumbs.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (!src || mainImg.getAttribute('src') === src) return;

        mainImg.classList.add('is-fading');
        window.setTimeout(() => {
          mainImg.src = src;
          mainImg.alt = alt;
          if (captionEl) captionEl.textContent = alt;
          mainImg.classList.remove('is-fading');
        }, prefersReduced ? 0 : 130);
      });
    });
  }

  // Doctors horizontal scroll controls (active on <= 1080px)
  const track = document.querySelector('[data-doctors-track]');
  const prevBtn = document.querySelector('[data-carousel-prev]');
  const nextBtn = document.querySelector('[data-carousel-next]');
  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => track.scrollBy({ left: -300, behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => track.scrollBy({ left: 300, behavior: 'smooth' }));
  }

  // Topic selection + clear + focus on booking form
  const topicInput = document.querySelector('[data-topic-input]');
  const topicBadge = document.querySelector('[data-topic-badge]');
  const topicText = document.querySelector('[data-topic-text]');
  const topicClear = document.querySelector('[data-topic-clear]');
  const nameInput = document.querySelector('#patient-name');

  const setTopic = (topic) => {
    if (!topicInput || !topicBadge || !topicText) return;
    topicInput.value = topic;
    if (topic) {
      topicText.textContent = `Выбрано: ${topic}`;
      topicBadge.hidden = false;
    } else {
      topicBadge.hidden = true;
    }
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-select-topic]');
    if (!trigger) return;
    const topic = trigger.getAttribute('data-select-topic') || '';
    if (topic) {
      setTopic(topic);
      window.setTimeout(() => nameInput?.focus({ preventScroll: true }), 350);
    }
  });

  if (topicClear) {
    topicClear.addEventListener('click', () => setTopic(''));
  }

  // Convenient day chips
  const dayInput = document.querySelector('[data-day-input]');
  const dayChips = document.querySelectorAll('[data-day-chip]');
  dayChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dayChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      if (dayInput) dayInput.value = chip.getAttribute('data-day-chip') || 'Ближайший день';
    });
  });

  // Phone formatting mask (+7 (XXX) XXX-XX-XX)
  const phoneInput = document.querySelector('#patient-phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      let digits = phoneInput.value.replace(/\D/g, '');
      if (digits.startsWith('8')) digits = '7' + digits.slice(1);
      if (digits.length > 0 && !digits.startsWith('7')) digits = '7' + digits;
      digits = digits.slice(0, 11);
      let formatted = '';
      if (digits.length > 0) formatted = '+7';
      if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`;
      if (digits.length >= 4) formatted += `) ${digits.slice(4, 7)}`;
      if (digits.length >= 7) formatted += `-${digits.slice(7, 9)}`;
      if (digits.length >= 9) formatted += `-${digits.slice(9, 11)}`;
      phoneInput.value = formatted;
    });
  }

  // Booking form validation
  const form = document.querySelector('[data-booking-form]');
  const feedback = document.querySelector('[data-form-feedback]');
  if (form && feedback) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = (form.elements.name?.value || '').trim();
      const phone = (form.elements.phone?.value || '').trim();
      const digits = phone.replace(/\D/g, '');

      if (name.length < 2) {
        feedback.textContent = 'Укажите ваше имя, чтобы администратор знал, как к вам обратиться.';
        feedback.classList.add('is-error');
        form.elements.name?.focus();
        return;
      }

      if (digits.length < 11) {
        feedback.textContent = 'Проверьте номер телефона — нужно 11 цифр.';
        feedback.classList.add('is-error');
        form.elements.phone?.focus();
        return;
      }

      const chosenDay = dayInput?.value || 'ближайший день';
      feedback.classList.remove('is-error');
      feedback.textContent = `Заявка принята (${chosenDay.toLowerCase()}). Перезвоним в течение 15 минут.`;
      form.reset();
      setTopic('');
    });
  }
})();
