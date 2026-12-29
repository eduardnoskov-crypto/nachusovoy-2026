/* ============================================================
   «На Чусовой 2026» — логика лендинга и прототипа регистрации
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORAGE_KEY = 'nc26_applications_v1';
  const ADMIN_SESSION_KEY = 'nc26_admin_ok';
  const ADMIN_CODE = 'chusovaya2026';
  const EVENT_START = new Date('2026-11-27T14:00:00+05:00').getTime();

  const ROLE_LABELS = { guest: 'Гость', participant: 'Участник' };
  const DIRECTION_LABELS = {
    song: 'Авторская песня',
    cover: 'Бард-исполнитель',
    poetry: 'Поэзия',
    duo: 'Дуэт / ансамбль',
    young: 'Юная сцена',
    river: 'Своя река'
  };
  const STAY_LABELS = {
    room: 'Место в домике',
    house: 'Домик целиком',
    none: 'Без проживания',
    own: 'Своё размещение'
  };
  const MEAL_LABELS = { breakfast: 'Завтраки', full: 'Трёхразовое', self: 'Своё' };
  const TRANSFER_LABELS = { perm: 'Из Перми', ekb: 'Из Екатеринбурга' };
  const EXPERIENCE_LABELS = { first: 'Первый раз', some: 'Выступает иногда', pro: 'Выступает регулярно' };
  const KIND_BY_DIRECTION = { song: 'songs', cover: 'songs', river: 'songs', young: 'songs', poetry: 'poetry', duo: 'duo' };

  const state = {
    role: 'guest',
    stepIndex: 0,
    photo: null,
    lastApplication: null
  };

  const STEPS = {
    guest: ['about', 'trip'],
    participant: ['about', 'program', 'trip']
  };

  /* ---------------- helpers ---------------- */
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const pad = (n) => String(n).padStart(2, '0');

  function toast(message, duration = 3200) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => el.classList.remove('is-visible'), duration);
  }

  function loadApplications() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveApplications(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (err) {
      toast('Не удалось сохранить: возможно, фото слишком большое. Попробуйте другое.');
      return false;
    }
  }

  function nextNumber(list) {
    const max = list.reduce((acc, app) => {
      const n = parseInt(String(app.id || '').split('-').pop(), 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
    return `НЧ-26-${String(max + 1).padStart(3, '0')}`;
  }

  /* ---------------- header + mobile menu ---------------- */
  const header = $('#siteHeader');
  const scrollProgress = $('#scrollProgress');
  const burger = $('#burger');
  const mobileMenu = $('#mobileMenu');

  function onScroll() {
    const y = window.scrollY || 0;
    header.classList.toggle('scrolled', y > 24);
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const pct = height > 0 ? Math.min(100, (y / height) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMobileMenu(open) {
    mobileMenu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('no-scroll', open);
  }
  burger.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMobileMenu(false)));

  /* ---------------- countdown ---------------- */
  const countdown = $('#countdown');
  const cdLabel = $('#cdLabel');
  const cdNote = $('.hero-countdown .cd-note');
  const cd = {
    days: $('[data-cd="days"]'),
    hours: $('[data-cd="hours"]'),
    minutes: $('[data-cd="minutes"]'),
    seconds: $('[data-cd="seconds"]')
  };

  function tickCountdown() {
    const diff = EVENT_START - Date.now();
    if (diff <= 0) {
      if (cdLabel) cdLabel.textContent = 'Восьмой фестиваль завершён';
      if (cdNote) cdNote.hidden = true;
      if (countdown) countdown.innerHTML = '<span class="cd-finished">Фестиваль прошёл 27—29 ноября 2026 года. <a href="itogi.html">Смотреть итоги →</a></span>';
      clearInterval(tickCountdown._timer);
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    cd.days.textContent = pad(days);
    cd.hours.textContent = pad(hours);
    cd.minutes.textContent = pad(minutes);
    cd.seconds.textContent = pad(seconds);
  }
  tickCountdown();
  tickCountdown._timer = setInterval(tickCountdown, 1000);

  /* ---------------- hero snow ---------------- */
  const snow = $('#snow');
  if (snow) {
    const count = window.innerWidth < 760 ? 34 : 56;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      const isStar = Math.random() < 0.42;
      flake.className = isStar ? 'snowflake snowflake--star' : 'snowflake';
      const size = isStar
        ? (Math.random() * 3.4 + 2.6).toFixed(1)
        : (Math.random() * 2.6 + 1.2).toFixed(1);
      flake.style.setProperty('--x', `${(Math.random() * 100).toFixed(2)}%`);
      flake.style.setProperty('--s', `${size}px`);
      flake.style.setProperty('--o', (Math.random() * 0.5 + 0.3).toFixed(2));
      flake.style.setProperty('--d', `${(Math.random() * 12 + 10).toFixed(1)}s`);
      flake.style.setProperty('--delay', `${(Math.random() * -18).toFixed(1)}s`);
      flake.style.setProperty('--drift', `${(Math.random() * 120 - 60).toFixed(0)}px`);
      if (isStar) {
        flake.style.setProperty('--tw', `${(Math.random() * 2.4 + 1.8).toFixed(1)}s`);
        flake.style.setProperty('--td', `${(Math.random() * -4).toFixed(1)}s`);
      } else if (Number(size) > 2.8) {
        flake.style.setProperty('--blur', '0.6px');
      }
      snow.appendChild(flake);
    }
  }

  const glints = $('#glints');
  if (glints) {
    const count = window.innerWidth < 760 ? 9 : 16;
    for (let i = 0; i < count; i++) {
      const glint = document.createElement('span');
      glint.className = 'glint';
      glint.style.left = `${(Math.random() * 92 + 3).toFixed(1)}%`;
      glint.style.top = `${(Math.random() * 76 + 8).toFixed(1)}%`;
      glint.style.setProperty('--s', `${(Math.random() * 9 + 5).toFixed(1)}px`);
      glint.style.setProperty('--dur', `${(Math.random() * 3.5 + 3).toFixed(1)}s`);
      glint.style.setProperty('--delay', `${(Math.random() * 6).toFixed(1)}s`);
      glints.appendChild(glint);
    }
  }

  /* ---------------- hero pines ---------------- */
  function seededRandom(seed) {
    return function random() {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawPines(group, count, seed, minH, maxH, baseMin, baseMax) {
    if (!group) return;
    const NS = 'http://www.w3.org/2000/svg';
    const random = seededRandom(seed);
    for (let i = 0; i < count; i++) {
      const h = minH + random() * (maxH - minH);
      const w = h * 0.4;
      const x = random() * 1500 - 50;
      const baseY = baseMin + random() * (baseMax - baseMin);
      const use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#pine');
      use.setAttribute('x', x.toFixed(1));
      use.setAttribute('y', (baseY - h).toFixed(1));
      use.setAttribute('width', w.toFixed(1));
      use.setAttribute('height', h.toFixed(1));
      group.appendChild(use);
    }
  }
  drawPines($('#pinesFar'), 32, 11, 70, 130, 780, 850);
  drawPines($('#pinesNear'), 20, 29, 120, 230, 900, 970);

  /* ---------------- reveal on scroll ---------------- */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach((el) => observer.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  /* ---------------- registration: role + steps ---------------- */
  const form = $('#regForm');
  const regSuccess = $('#regSuccess');
  const progressEl = $('#regProgress');
  const btnBack = $('#btnBack');
  const btnNext = $('#btnNext');
  const stepCount = $('#stepCount');
  const directionSelect = $('#regDirection');
  const regCard = $('.reg-card');

  function setRole(role) {
    state.role = role;
    state.stepIndex = 0;
    $$('.role-btn').forEach((btn) => {
      const active = btn.dataset.role === role;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    $$('.only-participant').forEach((el) => { el.hidden = role !== 'participant'; });
    if (role === 'participant') {
      directionSelect.setAttribute('required', 'required');
    } else {
      directionSelect.removeAttribute('required');
    }
    showForm();
    showStep(0);
  }

  function showForm() {
    form.hidden = false;
    regSuccess.hidden = true;
  }

  function renderProgress() {
    const steps = STEPS[state.role];
    const labels = { about: 'О вас', program: 'Программа', trip: 'Поездка' };
    progressEl.innerHTML = steps.map((key, index) => {
      const cls = index < state.stepIndex ? 'is-done' : index === state.stepIndex ? 'is-active' : '';
      const line = index < steps.length - 1
        ? `<i class="prog-line${index < state.stepIndex ? ' is-done' : ''}"></i>`
        : '';
      return `<span class="prog-step ${cls}"><span>0${index + 1}</span>${labels[key]}</span>${line}`;
    }).join('');
    stepCount.textContent = `Шаг ${state.stepIndex + 1} из ${steps.length}`;
    btnBack.hidden = state.stepIndex === 0;
    btnNext.textContent = state.stepIndex === steps.length - 1 ? 'Отправить заявку' : 'Далее →';
  }

  function showStep(index) {
    const steps = STEPS[state.role];
    state.stepIndex = Math.max(0, Math.min(index, steps.length - 1));
    const key = steps[state.stepIndex];
    $$('.fstep').forEach((section) => {
      section.classList.toggle('is-active', section.dataset.key === key);
      const idx = steps.indexOf(section.dataset.key);
      const num = $('.fstep-num', section);
      if (num && idx >= 0) num.textContent = `0${idx + 1}`;
    });
    renderProgress();
  }

  $$('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.role === state.role) return;
      clearAllErrors();
      setRole(btn.dataset.role);
    });
  });

  /* ---------------- photo upload ---------------- */
  const photoInput = $('#photoInput');
  const photoDrop = $('#photoDrop');
  const photoPreview = $('#photoPreview');
  const photoImg = $('#photoImg');
  const photoName = $('#photoName');
  const photoRemove = $('#photoRemove');

  function resetPhotoUI() {
    state.photo = null;
    photoInput.value = '';
    photoImg.hidden = true;
    photoImg.removeAttribute('src');
    photoPreview.classList.remove('has-img');
    photoName.textContent = 'Перетащите фото сюда';
    photoRemove.hidden = true;
    const err = $('#photoErr');
    if (err) err.textContent = '';
  }

  function handlePhoto(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      toast('Нужен файл изображения: JPG или PNG');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast('Фото больше 8 МБ. Выберите файл поменьше.');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 720;
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      if (w > h && w > max) { h = Math.round((h * max) / w); w = max; }
      else if (h >= w && h > max) { w = Math.round((w * max) / h); h = max; }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0e1f28';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      try {
        state.photo = canvas.toDataURL('image/jpeg', 0.8);
      } catch (err) {
        toast('Не удалось обработать фото');
        URL.revokeObjectURL(objectUrl);
        return;
      }
      photoImg.src = state.photo;
      photoImg.hidden = false;
      photoPreview.classList.add('has-img');
      photoName.textContent = file.name.length > 28 ? `${file.name.slice(0, 26)}…` : file.name;
      photoRemove.hidden = false;
      const err = $('#photoErr');
      if (err) err.textContent = '';
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      toast('Не удалось прочитать фото');
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }

  photoInput.addEventListener('change', (event) => handlePhoto(event.target.files && event.target.files[0]));
  photoRemove.addEventListener('click', resetPhotoUI);

  ['dragenter', 'dragover'].forEach((evt) => {
    photoDrop.addEventListener(evt, (event) => {
      event.preventDefault();
      photoDrop.classList.add('is-drag');
    });
  });
  ['dragleave', 'dragend', 'drop'].forEach((evt) => {
    photoDrop.addEventListener(evt, (event) => {
      event.preventDefault();
      photoDrop.classList.remove('is-drag');
    });
  });
  photoDrop.addEventListener('drop', (event) => {
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) handlePhoto(file);
  });

  /* ---------------- validation ---------------- */
  function markError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.add('has-error');
    const err = $('.err', field);
    if (err) err.textContent = message;
  }

  function clearError(input) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.remove('has-error');
    const err = $('.err', field);
    if (err) err.textContent = '';
  }

  function clearAllErrors() {
    $$('.has-error').forEach((el) => el.classList.remove('has-error'));
    $$('.err').forEach((el) => { el.textContent = ''; });
    const consentErr = $('#consentErr');
    if (consentErr) consentErr.classList.remove('is-visible');
  }

  form.addEventListener('input', (event) => {
    const field = event.target.closest('.field');
    if (field) {
      field.classList.remove('has-error');
      const err = $('.err', field);
      if (err) err.textContent = '';
    }
    if (event.target === $('#consentData') || event.target === $('#consentMedia')) {
      const consentErr = $('#consentErr');
      if (consentErr) consentErr.classList.remove('is-visible');
    }
  });

  const lyrics = $('#songLyrics');
  const lyricsCount = $('#lyricsCount');
  if (lyrics && lyricsCount) {
    lyrics.addEventListener('input', () => {
      lyricsCount.textContent = `${lyrics.value.length} / 900`;
    });
  }

  function validateStep() {
    const steps = STEPS[state.role];
    const key = steps[state.stepIndex];
    const section = $(`.fstep[data-key="${key}"]`);
    let valid = true;
    let firstInvalid = null;

    if (!section) return true;

    $$('input, select, textarea', section).forEach((input) => {
      if (input.type === 'checkbox') return;
      if (!input.required) return;
      const value = String(input.value || '').trim();
      if (!value) {
        markError(input, 'Заполните это поле');
        valid = false;
        firstInvalid = firstInvalid || input;
        return;
      }
      if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        markError(input, 'Проверьте адрес электронной почты');
        valid = false;
        firstInvalid = firstInvalid || input;
      }
      if (input.type === 'url' && !/^https?:\/\/.+/i.test(value)) {
        markError(input, 'Ссылка должна начинаться с http:// или https://');
        valid = false;
        firstInvalid = firstInvalid || input;
      }
      if (input.type === 'number') {
        const num = Number(value);
        const max = input.id === 'peopleCount' ? 12 : 20;
        if (!Number.isFinite(num) || num < 1 || num > max) {
          markError(input, `Введите число от 1 до ${max}`);
          valid = false;
          firstInvalid = firstInvalid || input;
        }
      }
    });

    if (key === 'trip') {
      const consentData = $('#consentData');
      const consentMedia = $('#consentMedia');
      const consentErr = $('#consentErr');
      if (!consentData.checked || !consentMedia.checked) {
        valid = false;
        if (consentErr) {
          consentErr.textContent = 'Поставьте оба согласия — без них мы не сможем принять заявку.';
          consentErr.classList.add('is-visible');
        }
      }
    }

    if (!valid) {
      toast('Проверьте отмеченные поля');
      if (firstInvalid) firstInvalid.focus({ preventScroll: false });
    }
    return valid;
  }

  btnNext.addEventListener('click', () => {
    if (!validateStep()) return;
    const steps = STEPS[state.role];
    if (state.stepIndex < steps.length - 1) {
      showStep(state.stepIndex + 1);
      if (window.innerWidth < 1000) {
        regCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      submitApplication();
    }
  });

  btnBack.addEventListener('click', () => {
    showStep(state.stepIndex - 1);
  });

  /* ---------------- submit ---------------- */
  function readValue(selector) {
    const el = $(selector);
    return el ? String(el.value || '').trim() : '';
  }

  function collectApplication() {
    const applications = loadApplications();
    const tech = $$('input[name="tech"]:checked').map((input) => input.value);
    const direction = state.role === 'participant' ? readValue('#regDirection') : '';
    return {
      id: nextNumber(applications),
      createdAt: new Date().toISOString(),
      status: 'new',
      role: state.role,
      name: readValue('#regName'),
      city: readValue('#regCity'),
      email: readValue('#regEmail'),
      contact: readValue('#regContact'),
      about: readValue('#regAbout'),
      photo: state.photo || '',
      direction,
      directionLabel: DIRECTION_LABELS[direction] || '',
      experience: state.role === 'participant' ? readValue('#regExp') : '',
      program: state.role === 'participant' ? {
        title: readValue('#songTitle'),
        author: readValue('#songAuthor'),
        genre: readValue('#songGenre'),
        duration: readValue('#songDuration'),
        link: readValue('#songLink'),
        lyrics: readValue('#songLyrics'),
        instruments: readValue('#songInstruments'),
        extra: readValue('#songExtra'),
        tech
      } : null,
      trip: {
        stay: readValue('#stayType'),
        people: readValue('#peopleCount'),
        arrive: readValue('#arriveDate'),
        depart: readValue('#departDate'),
        meals: readValue('#meals'),
        transfer: readValue('#transfer'),
        campfireSong: readValue('#campfireSong')
      },
      consents: {
        data: $('#consentData').checked,
        media: $('#consentMedia').checked
      }
    };
  }

  function initialsOf(name) {
    return String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase();
  }

  function addWallCard(app) {
    const wall = $('#wall');
    if (!wall) return;
    const gradients = {
      songs: ['#2c6b8a', '#0b1f2b'],
      cover: ['#3d6f8c', '#0f2230'],
      poetry: ['#35677a', '#0d1c24'],
      duo: ['#416a85', '#101c27'],
      young: ['#547d96', '#13232e'],
      river: ['#396a80', '#0c1a21']
    };
    const [g1, g2] = gradients[app.direction] || gradients.songs;
    const kind = KIND_BY_DIRECTION[app.direction] || 'songs';
    const badge = app.directionLabel || 'Участник';
    const note = app.about
      ? (app.about.length > 90 ? `${app.about.slice(0, 88)}…` : app.about)
      : 'Только что присоединился к фестивалю.';

    const card = document.createElement('article');
    card.className = 'p-card';
    card.dataset.kind = kind;
    card.innerHTML = `
      <div class="p-media" style="--g1:${g1};--g2:${g2}">
        <span class="p-badge">${esc(badge)}</span>
        <span class="p-city">${esc(app.city)}</span>
        ${app.photo ? `<img class="p-photo" src="${esc(app.photo)}" alt="Фото: ${esc(app.name)}">` : `<span class="p-initials" aria-hidden="true">${esc(initialsOf(app.name))}</span>`}
      </div>
      <div class="p-body">
        <h3>${esc(app.name)}</h3>
        <p class="p-song">«${esc(app.program && app.program.title ? app.program.title : 'Песня у костра')}»</p>
        <p class="p-note">${esc(note)}</p>
      </div>`;
    wall.prepend(card);

    $$('#wallChips .chip').forEach((chip) => chip.classList.toggle('is-active', chip.dataset.filter === 'all'));
    $$('#wall .p-card').forEach((item) => item.classList.remove('is-hidden'));
  }

  function renderSuccess(app) {
    state.lastApplication = app;
    form.hidden = true;
    regSuccess.hidden = false;

    $('#successName').textContent = String(app.name).split(/\s+/)[0] || 'друг';
    $('#successEmail').textContent = app.email;
    $('#successRole').textContent = ROLE_LABELS[app.role] || 'Гость';
    $('#successNumber').textContent = app.id;
    $('#successTicketName').textContent = app.name;
    const extra = app.role === 'participant' && app.directionLabel ? ` · ${app.directionLabel}` : '';
    $('#successMeta').textContent = `${app.city} · 27—29 ноября 2026${extra}`;

    if (app.role === 'participant') addWallCard(app);

    setTimeout(() => {
      regCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  function submitApplication() {
    const app = collectApplication();
    const applications = loadApplications();
    applications.push(app);
    if (!saveApplications(applications)) return;
    clearAllErrors();
    renderSuccess(app);
    toast(app.role === 'participant'
      ? 'Заявка принята. Ваша карточка уже на стене участников.'
      : 'Заявка принята. Увидимся на Чусовой!');
  }

  /* ---------------- calendar ---------------- */
  function icsDate(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }

  $('#addCalendar').addEventListener('click', () => {
    const app = state.lastApplication;
    const stamp = icsDate(new Date());
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Na Chusovoy 2026//RU',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@chusovaya2026.ru`,
      `DTSTAMP:${stamp}`,
      'DTSTART:20261127T090000Z',
      'DTEND:20261129T120000Z',
      'SUMMARY:Фестиваль «На Чусовой 2026»',
      'LOCATION:турбаза «На Чусовой»\\, Пермский край',
      `DESCRIPTION:Барды и поэзия. ${app ? `Ваша заявка ${app.id}.` : ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'na-chusovoy-2026.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Событие добавлено в календарь');
  });

  $('#newApplication').addEventListener('click', () => {
    form.reset();
    resetPhotoUI();
    clearAllErrors();
    if (lyricsCount) lyricsCount.textContent = '0 / 900';
    state.lastApplication = null;
    setRole(state.role);
    showStep(0);
    $('#regName').focus();
  });

  /* ---------------- role CTAs + nominations ---------------- */
  $$('[data-role-cta]').forEach((link) => {
    link.addEventListener('click', () => {
      const role = link.dataset.roleCta;
      if (role === 'guest' || role === 'participant') {
        setRole(role);
      }
    });
  });

  $$('.nom-card').forEach((card) => {
    card.addEventListener('click', () => {
      setRole('participant');
      const direction = card.dataset.direction;
      if (direction && directionSelect) {
        directionSelect.value = direction;
        clearError(directionSelect);
      }
      showStep(0);
      $('#register').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => $('#regName').focus({ preventScroll: true }), 500);
      toast(`Номинация «${DIRECTION_LABELS[direction] || 'Участник'}» выбрана`);
    });
  });

  /* ---------------- wall filters ---------------- */
  $$('#wallChips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#wallChips .chip').forEach((btn) => btn.classList.toggle('is-active', btn === chip));
      const filter = chip.dataset.filter;
      $$('#wall .p-card').forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.kind !== filter);
      });
    });
  });

  /* ---------------- overlays ---------------- */
  const privacyOverlay = $('#privacyOverlay');
  const adminOverlay = $('#adminOverlay');
  const adminGate = $('#adminGate');
  const adminMain = $('#adminMain');
  const adminCode = $('#adminCode');
  const adminCodeErr = $('#adminCodeErr');

  function openOverlay(overlay) {
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
  }

  function closeOverlays() {
    privacyOverlay.hidden = true;
    adminOverlay.hidden = true;
    document.body.classList.remove('no-scroll');
    if (mobileMenu) mobileMenu.hidden = true;
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }

  $$('[data-open-privacy]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openOverlay(privacyOverlay);
    });
  });

  $$('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeOverlays));
  [privacyOverlay, adminOverlay].forEach((overlay) => {
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) closeOverlays();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!adminOverlay.hidden || !privacyOverlay.hidden) closeOverlays();
    else if (!mobileMenu.hidden) setMobileMenu(false);
  });

  /* ---------------- admin: demo applications ---------------- */
  const demoApplications = [
    {
      id: 'НЧ-26-036', createdAt: '2026-10-21T10:12:00+05:00', status: 'approved',
      role: 'guest', name: 'Марина Соснина', city: 'Пермь',
      email: 'm.sosnina@example.ru', contact: '@marina_sos',
      about: 'Приедем с мужем, хотим в домик на двоих. Привезём пирог с брусникой.',
      photo: '', direction: '', directionLabel: '', experience: '',
      program: null,
      trip: { stay: 'room', people: '2', arrive: '2026-11-27', depart: '2026-11-29', meals: 'breakfast', transfer: 'perm', campfireSong: '«Осень» — ДДТ' },
      consents: { data: true, media: true }, demo: true
    },
    {
      id: 'НЧ-26-037', createdAt: '2026-10-22T18:40:00+05:00', status: 'new',
      role: 'participant', name: 'Артём Гущин', city: 'Нижний Новгород',
      email: 'artem.g@example.ru', contact: '+7 910 000-11-22',
      about: 'Пишу песни про поезда и междугородние автобусы. Играю на Gibson 1978 года.',
      photo: '', direction: 'song', directionLabel: 'Авторская песня', experience: 'some',
      program: { title: 'Междугородняя', author: 'моё', genre: 'Авторская песня', duration: '5', link: 'https://disk.yandex.ru/d/example', lyrics: 'Ночной автобус глотает разметку,\nя еду к реке, где кончается век.', instruments: 'Гитара, губная гармошка', extra: '«Тёплый снег»', tech: ['mic', 'di'] },
      trip: { stay: 'room', people: '1', arrive: '2026-11-27', depart: '2026-11-29', meals: 'breakfast', transfer: 'perm', campfireSong: '«Тёплый снег»' },
      consents: { data: true, media: true }, demo: true
    },
    {
      id: 'НЧ-26-038', createdAt: '2026-10-20T09:05:00+05:00', status: 'approved',
      role: 'participant', name: 'Вера Плотникова', city: 'Санкт-Петербург',
      email: 'vera.p@example.ru', contact: '@vera_p',
      about: 'Поэт, редактор. Читаю медленно, чтобы все успели замёрзнуть.',
      photo: '', direction: 'poetry', directionLabel: 'Поэзия', experience: 'pro',
      program: { title: 'Письма к северу', author: 'моё', genre: 'Поэзия', duration: '7', link: '', lyrics: 'Север не спрашивает, готов ли ты.\nОн просто выключает лишний свет.', instruments: '', extra: 'Три стихотворения', tech: ['mic'] },
      trip: { stay: 'room', people: '1', arrive: '2026-11-27', depart: '2026-11-29', meals: 'full', transfer: 'perm', campfireSong: '' },
      consents: { data: true, media: true }, demo: true
    },
    {
      id: 'НЧ-26-039', createdAt: '2026-10-19T21:15:00+05:00', status: 'reserve',
      role: 'participant', name: 'Дуэт «Сосны»', city: 'Екатеринбург',
      email: 'sosny.duo@example.ru', contact: '@sosny_duo',
      about: 'Гитара и скрипка. Играем тихо, но так, чтобы услышали.',
      photo: '', direction: 'duo', directionLabel: 'Дуэт / ансамбль', experience: 'pro',
      program: { title: 'Дорога вверх', author: 'моё', genre: 'Акустический фолк', duration: '8', link: 'https://vk.com/example', lyrics: '', instruments: 'Гитара, скрипка, два голоса', extra: '', tech: ['mic', 'di', 'stand'] },
      trip: { stay: 'house', people: '2', arrive: '2026-11-27', depart: '2026-11-29', meals: 'full', transfer: 'ekb', campfireSong: '' },
      consents: { data: true, media: true }, demo: true
    },
    {
      id: 'НЧ-26-040', createdAt: '2026-10-23T08:20:00+05:00', status: 'new',
      role: 'guest', name: 'Илья Круглов', city: 'Тюмень',
      email: 'ilya.k@example.ru', contact: '+7 912 555-33-44',
      about: 'Еду на машине, могу взять двоих попутчиков из Тюмени.',
      photo: '', direction: '', directionLabel: '', experience: '',
      program: null,
      trip: { stay: 'none', people: '1', arrive: '2026-11-28', depart: '2026-11-29', meals: 'self', transfer: '', campfireSong: '«Дорога» — Мельница' },
      consents: { data: true, media: true }, demo: true
    },
    {
      id: 'НЧ-26-041', createdAt: '2026-10-18T16:30:00+05:00', status: 'approved',
      role: 'participant', name: 'Ксения Морозова', city: 'Казань',
      email: 'ksenia.m@example.ru', contact: '@ksu_moroz',
      about: 'Пою Визбора с 15 лет. Привезу любимую гитару и хорошее настроение.',
      photo: '', direction: 'cover', directionLabel: 'Бард-исполнитель', experience: 'pro',
      program: { title: 'Милая моя', author: 'Юрий Визбор', genre: 'Бард-классика', duration: '4', link: '', lyrics: '', instruments: 'Гитара, голос', extra: '«Солнышко лесное»', tech: ['mic', 'stand'] },
      trip: { stay: 'room', people: '1', arrive: '2026-11-27', depart: '2026-11-29', meals: 'breakfast', transfer: 'perm', campfireSong: '' },
      consents: { data: true, media: true }, demo: true
    }
  ];

  function getAllApplications() {
    const real = loadApplications().map((app) => ({ ...app, demo: false }));
    const demo = demoApplications.map((app) => ({ ...app, demo: true }));
    return [...real, ...demo].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function statusLabel(status) {
    return { new: 'Новая', approved: 'Подтверждена', reserve: 'В резерве', declined: 'Отклонена' }[status] || 'Новая';
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short' }).format(date);
  }

  function filteredApplications() {
    const query = $('#adminSearch').value.trim().toLowerCase();
    const role = $('#adminRoleFilter').value;
    const status = $('#adminStatusFilter').value;
    return getAllApplications().filter((app) => {
      if (role !== 'all' && app.role !== role) return false;
      if (status !== 'all' && app.status !== status) return false;
      if (!query) return true;
      const haystack = [
        app.name, app.city, app.email, app.contact, app.id,
        app.directionLabel, app.program && app.program.title, app.program && app.program.author,
        app.about
      ].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }

  function detailRow(app) {
    const photo = app.photo
      ? `<img class="admin-detail-photo" src="${esc(app.photo)}" alt="Фото: ${esc(app.name)}">`
      : '<div class="admin-detail-photo admin-detail-photo--empty">Фото<br>не приложено</div>';
    const program = app.program || {};
    const trip = app.trip || {};
    return `
      <tr class="admin-detail" hidden>
        <td colspan="7">
          <div class="admin-detail-inner">
            ${photo}
            <div class="admin-detail-grid">
              <div><dt>Email</dt><dd>${esc(app.email || '—')}</dd></div>
              <div><dt>Связь</dt><dd>${esc(app.contact || '—')}</dd></div>
              <div><dt>Направление</dt><dd>${esc(app.directionLabel || '—')}${app.experience ? ` · ${esc(EXPERIENCE_LABELS[app.experience] || app.experience)}` : ''}</dd></div>
              <div><dt>Проживание</dt><dd>${esc(STAY_LABELS[trip.stay] || '—')} · ${esc(trip.people || '1')} чел.</dd></div>
              <div><dt>Заезд / отъезд</dt><dd>${esc(trip.arrive || '—')} → ${esc(trip.depart || '—')}</dd></div>
              <div><dt>Питание / трансфер</dt><dd>${esc(MEAL_LABELS[trip.meals] || '—')} / ${esc(TRANSFER_LABELS[trip.transfer] || 'не нужен')}</dd></div>
              ${app.program ? `<div><dt>Произведение</dt><dd>«${esc(program.title)}» · ${esc(program.author)} · ${esc(program.duration)} мин</dd></div>` : ''}
              ${app.program ? `<div><dt>Жанр / инструменты</dt><dd>${esc(program.genre || '—')} / ${esc(program.instruments || '—')}</dd></div>` : ''}
              ${app.program && program.link ? `<div><dt>Ссылка</dt><dd><a href="${esc(program.link)}" target="_blank" rel="noopener">${esc(program.link)}</a></dd></div>` : ''}
              ${app.program && program.tech && program.tech.length ? `<div><dt>Техника</dt><dd>${esc(program.tech.join(', '))}</dd></div>` : ''}
              ${trip.campfireSong ? `<div><dt>У костра</dt><dd>${esc(trip.campfireSong)}</dd></div>` : ''}
              ${app.about ? `<div style="grid-column:1/-1"><dt>О себе</dt><dd>${esc(app.about)}</dd></div>` : ''}
              ${app.program && program.lyrics ? `<p class="admin-lyrics">${esc(program.lyrics)}</p>` : ''}
            </div>
          </div>
        </td>
      </tr>`;
  }

  function renderAdmin() {
    const apps = filteredApplications();
    const rows = $('#adminRows');
    const empty = $('#adminEmpty');

    rows.innerHTML = apps.map((app) => {
      const program = app.program || {};
      const trip = app.trip || {};
      const title = app.role === 'participant' && program.title ? `«${esc(program.title)}»` : 'Без выступления';
      return `
        <tr data-id="${esc(app.id)}" data-demo="${app.demo ? '1' : '0'}">
          <td><span class="admin-title">${esc(app.id)}${app.demo ? '<span class="admin-demo">демо</span>' : ''}</span><small>${esc(formatDate(app.createdAt))}</small></td>
          <td class="admin-who"><b>${esc(app.name)}</b><span>${esc(app.city)}</span></td>
          <td><span class="admin-role" data-role="${esc(app.role)}">${esc(ROLE_LABELS[app.role] || app.role)}</span></td>
          <td class="admin-title">${title}<small>${esc(app.directionLabel || '—')}</small></td>
          <td class="admin-trip">${esc(STAY_LABELS[trip.stay] || '—')}<br>${esc(trip.people || '1')} чел. · ${esc(TRANSFER_LABELS[trip.transfer] || 'без трансфера')}</td>
          <td>
            <select class="admin-status" data-status="${esc(app.status || 'new')}" aria-label="Статус заявки ${esc(app.id)}">
              ${['new', 'approved', 'reserve', 'declined'].map((value) => `<option value="${value}"${app.status === value ? ' selected' : ''}>${statusLabel(value)}</option>`).join('')}
            </select>
          </td>
          <td>
            <button class="admin-open" type="button">Открыть</button>
            <button class="admin-delete" type="button">Удалить</button>
          </td>
        </tr>
        ${detailRow(app)}`;
    }).join('');

    empty.hidden = apps.length > 0;

    const all = getAllApplications();
    const cities = new Set(all.map((app) => app.city).filter(Boolean));
    const stats = [
      { value: all.length, label: 'Всего заявок' },
      { value: all.filter((app) => app.role === 'participant').length, label: 'Участники' },
      { value: all.filter((app) => app.role === 'guest').length, label: 'Гости' },
      { value: cities.size, label: 'Городов' }
    ];
    $('#adminStats').innerHTML = stats.map((item) => `
      <div class="admin-stat"><b>${item.value}</b><span>${item.label}</span></div>
    `).join('');
  }

  function showAdminMain() {
    adminGate.hidden = true;
    adminMain.hidden = false;
    adminCodeErr.textContent = '';
    renderAdmin();
  }

  function openAdmin() {
    openOverlay(adminOverlay);
    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === '1') {
      showAdminMain();
    } else {
      adminGate.hidden = false;
      adminMain.hidden = true;
      adminCode.value = '';
      adminCodeErr.textContent = '';
      adminCode.closest('.field').classList.remove('has-error');
      setTimeout(() => adminCode.focus(), 80);
    }
  }

  $$('[data-open-admin]').forEach((btn) => btn.addEventListener('click', openAdmin));

  $('#adminGateForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const value = adminCode.value.trim();
    if (value === ADMIN_CODE) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      showAdminMain();
      toast('Добро пожаловать в кабинет организатора');
    } else {
      adminCode.closest('.field').classList.add('has-error');
      adminCodeErr.textContent = 'Неверный код. Подсказка есть в описании прототипа.';
      adminCode.select();
    }
  });

  ['#adminSearch', '#adminRoleFilter', '#adminStatusFilter'].forEach((selector) => {
    $(selector).addEventListener('input', renderAdmin);
  });

  $('#adminRows').addEventListener('click', (event) => {
    const openBtn = event.target.closest('.admin-open');
    if (openBtn) {
      const row = openBtn.closest('tr');
      const detail = row.nextElementSibling;
      if (detail && detail.classList.contains('admin-detail')) {
        detail.hidden = !detail.hidden;
        openBtn.textContent = detail.hidden ? 'Открыть' : 'Свернуть';
      }
      return;
    }

    const deleteBtn = event.target.closest('.admin-delete');
    if (deleteBtn) {
      const row = deleteBtn.closest('tr');
      const id = row.dataset.id;
      const isDemo = row.dataset.demo === '1';
      if (!confirm(`Удалить заявку ${id}?`)) return;
      if (isDemo) {
        const index = demoApplications.findIndex((app) => app.id === id);
        if (index >= 0) demoApplications.splice(index, 1);
      } else {
        const list = loadApplications().filter((app) => app.id !== id);
        if (!saveApplications(list)) return;
      }
      renderAdmin();
      toast(`Заявка ${id} удалена`);
    }
  });

  $('#adminRows').addEventListener('change', (event) => {
    const select = event.target.closest('.admin-status');
    if (!select) return;
    const row = select.closest('tr');
    const id = row.dataset.id;
    const isDemo = row.dataset.demo === '1';
    const status = select.value;
    select.dataset.status = status;

    if (isDemo) {
      const app = demoApplications.find((item) => item.id === id);
      if (app) app.status = status;
    } else {
      const list = loadApplications().map((app) => app.id === id ? { ...app, status } : app);
      if (!saveApplications(list)) return;
    }
    toast(`Статус ${id}: ${statusLabel(status).toLowerCase()}`);
    renderAdmin();
  });

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  $('#exportCsv').addEventListener('click', () => {
    const apps = filteredApplications();
    const header = ['Номер', 'Дата', 'Роль', 'Имя', 'Город', 'Email', 'Связь', 'Направление', 'Произведение', 'Автор', 'Длительность', 'Ссылка', 'Проживание', 'Человек', 'Заезд', 'Отъезд', 'Питание', 'Трансфер', 'Статус', 'О себе', 'Текст', 'Демо'];
    const rows = apps.map((app) => {
      const p = app.program || {};
      const t = app.trip || {};
      return [
        app.id, app.createdAt, ROLE_LABELS[app.role] || app.role, app.name, app.city, app.email, app.contact,
        app.directionLabel, p.title, p.author, p.duration, p.link,
        STAY_LABELS[t.stay] || '', t.people, t.arrive, t.depart,
        MEAL_LABELS[t.meals] || '', TRANSFER_LABELS[t.transfer] || '',
        statusLabel(app.status), app.about, p.lyrics, app.demo ? 'да' : 'нет'
      ].map(csvEscape).join(';');
    });
    const csv = `\uFEFF${header.map(csvEscape).join(';')}\r\n${rows.join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'na-chusovoy-2026-zayavki.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Экспортировано заявок: ${apps.length}`);
  });

  /* ---------------- init ---------------- */
  setRole('guest');
  resetPhotoUI();

  // Если в браузере уже есть заявки — подсказываем организатору, что демо не пустое.
  if (loadApplications().length > 0) {
    // Ничего не делаем автоматически: успешная заявка уже показала экран успеха.
  }
})();
