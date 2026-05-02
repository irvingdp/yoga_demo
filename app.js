/* Inner Child Yoga — shared client logic
   - Renders course cards on landing page
   - Handles signup -> booking -> confirmation on booking page
   - Persists "session" in localStorage so refresh keeps state
   - Keeps logic dependency-free
*/
(() => {
  'use strict';

  // ── Course catalogue ────────────────────────────────────────────
  const COURSES = [
    {
      id: 'stretch',
      title: '伸展瑜伽',
      sub: 'Stretch Yoga',
      desc: '以溫和的伸展與停留為主，在呼吸的帶領下慢慢放鬆身體。透過簡單而穩定的動作，釋放累積的緊繃，讓身體恢復柔軟與空間。',
      level: 2,
      tags: ['初學友善', '舒緩壓力'],
      icon: 'leaf'
    },
    {
      id: 'slow-flow',
      title: '慢流動',
      sub: 'Slow Flow',
      desc: '以溫和、緩慢的節奏串聯基礎動作，在呼吸的帶領下，逐步建立身體的穩定與覺察。透過適度停留與引導，讓身體有時間理解每個動作，培養力量、柔軟度與身心的專注。',
      level: 3,
      tags: ['初學者', '重新建立基礎'],
      icon: 'wave'
    },
    {
      id: 'flow',
      title: '流動瑜伽',
      sub: 'Vinyasa Flow',
      desc: '由站姿、坐姿到躺姿的動作串聯，身體如水一般地流動，過程如一場動態的冥想。藉由呼吸讓自己的意念完全放在當下，完全地專注在此時此刻。',
      level: 4,
      tags: ['有瑜伽基礎', '動態冥想'],
      icon: 'ripple'
    },
    {
      id: 'ashtanga',
      title: '阿斯坦加入門',
      sub: 'Ashtanga Beginner',
      desc: '瑜伽之祖帕坦加里在《瑜伽經》中提到的八支瑜伽即為阿斯坦加（Ashtanga）。透過串聯系統與順序正確的體位法把血燒滾，讓汗水帶著毒素排到皮膚外。本堂會將動作分解，一次一次將動作交給學員。',
      level: 5,
      tags: ['有運動習慣者', '課程中不開空調', '課前一小時勿進食'],
      notes: ['有眩暈病史者不建議參加'],
      icon: 'flame'
    },
    {
      id: 'restore-online',
      title: '舒緩瑜伽（線上課）',
      sub: 'Restorative · Online',
      desc: '藉由柔和的瑜伽體式，結合深層的呼吸及冥想，舒緩身心、減輕壓力，找到身心的平衡，進而促進更好的睡眠品質。著重坐姿與躺姿，很適合在睡前練習，將一整天的疲憊褪去，迎接美好的夜晚。',
      level: 2,
      tags: ['線上 Google Meet', '建議先上過實體課', '睡前練習'],
      notes: ['請自備瑜伽墊，建議自備瑜伽磚、枕頭、毛巾等'],
      icon: 'screen'
    },
    {
      id: 'prenatal',
      title: '孕婦瑜伽（一對一）',
      sub: 'Prenatal · 1-on-1',
      desc: '透過孕婦瑜伽，妳可以學會覺察、傾聽自己跟寶寶的身心。藉由孕瑜伽的體式及呼吸，幫助身體舒緩、放鬆緊繃的身心，減緩孕期不適感，並建立孕期所需肌力進而順產。',
      level: 1,
      tags: ['RPYT85 師資認證', '零基礎媽咪友善', 'LGBTQIA+ 友善', '可到府'],
      icon: 'lotus'
    },
    {
      id: 'private',
      title: '私人課',
      sub: 'Private Session',
      desc: '以彈性與個人化為核心設計，讓每位學員都能在最適合自己的節奏中練習。無論是想強化基礎、舒緩身心，或培養穩定的練習習慣，都能量身規劃適合的練習內容與時間安排。',
      level: 0,
      tags: ['一對一或組班', '社區單位／企業團體可洽詢'],
      icon: 'heart'
    }
  ];

  const ICONS = {
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M11 20A7 7 0 0 1 4 13c0-7 9-9 16-9 0 7-2 16-9 16Z"/><path d="M4 20c4-5 8-7 14-9"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M3 12c2 0 2-3 4-3s2 6 4 6 2-6 4-6 2 3 4 3M3 17c2 0 2-3 4-3s2 6 4 6 2-6 4-6 2 3 4 3"/></svg>',
    ripple: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M2 8c2 0 3-2 5-2s3 4 5 4 3-4 5-4 3 2 5 2"/><path d="M2 14c2 0 3-2 5-2s3 4 5 4 3-4 5-4 3 2 5 2"/><path d="M2 20c2 0 3-2 5-2s3 4 5 4 3-4 5-4 3 2 5 2"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M12 2c1 4 5 5 5 10a5 5 0 1 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9Z"/></svg>',
    screen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><circle cx="12" cy="10.5" r="2"/></svg>',
    lotus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M12 4c-1.5 3-1.5 6 0 9 1.5-3 1.5-6 0-9Z"/><path d="M5 9c0 4 3 7 7 7s7-3 7-7c-2 1-4 2-7 2S7 10 5 9Z"/><path d="M3 14c1 3 5 5 9 5s8-2 9-5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M12 21s-7-4.5-9.5-9.5C.7 7.5 3 4 6.5 4c2 0 3.4 1 5.5 3 2.1-2 3.5-3 5.5-3 3.5 0 5.8 3.5 4 7.5C19 16.5 12 21 12 21Z"/></svg>'
  };

  const renderLevel = (n) => {
    if (!n) return '';
    const filled = '★'.repeat(n);
    const empty = '☆'.repeat(Math.max(0, 5 - n));
    return `<span class="level" aria-label="強度 ${n} / 5"><span class="level__on">${filled}</span><span class="level__off">${empty}</span></span>`;
  };

  const STORAGE_KEY = 'icy.user.v1';

  // ── Helpers ─────────────────────────────────────────────────────
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatDate = (d) => {
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return `${month}/${day} (${weekdays[d.getDay()]})`;
  };

  const showToast = (msg, kind = '') => {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = 'toast' + (kind ? ' toast--' + kind : '');
    toast.dataset.visible = 'true';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.dataset.visible = 'false';
    }, 3200);
  };

  const getUser = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const setUser = (u) => localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  const clearUser = () => localStorage.removeItem(STORAGE_KEY);

  // ── Footer year & reveal-on-scroll (shared) ─────────────────────
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const observeReveals = (els) => {
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => io.observe(el));
  };

  observeReveals($$('.reveal'));

  // ── Landing: render courses ─────────────────────────────────────
  const coursesList = $('#courses-list');
  if (coursesList) {
    coursesList.innerHTML = COURSES.map((c, i) => `
      <article class="course reveal" style="transition-delay:${Math.min(i * 60, 240)}ms">
        <div class="course__icon" aria-hidden="true">${ICONS[c.icon]}</div>
        <h3 class="course__title">${c.title}</h3>
        <p class="course__sub">${c.sub}</p>
        ${c.level ? `<p class="course__level">強度 ${renderLevel(c.level)}</p>` : ''}
        <p class="course__desc">${c.desc}</p>
        <div class="course__meta">
          ${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
        ${c.notes && c.notes.length ? `<ul class="course__notes">${c.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
      </article>
    `).join('');

    observeReveals($$('.course.reveal'));
  }

  // ── Booking page logic ──────────────────────────────────────────
  const signupCard = $('#signup-card');
  if (!signupCard) return; // not on booking page

  const bookingCard = $('#booking-card');
  const confirmCard = $('#confirm-card');
  const signupForm = $('#signup-form');
  const coursePicker = $('#course-picker');
  const timeGrid = $('#time-grid');
  const confirmBtn = $('#confirm-btn');
  const bookAgainBtn = $('#book-again-btn');
  const logoutBtn = $('#logout-btn');

  const sumUser = $('#sum-user');
  const sumCourse = $('#sum-course');
  const sumTime = $('#sum-time');

  // Build time slots: next 14 days, two slots per day
  const buildSlots = () => {
    const slots = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let i = 1; i <= 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const day = d.getDay();
      const times = (day === 0 || day === 6) ? ['10:00', '16:00'] : ['10:30', '19:30'];
      times.forEach((t, idx) => {
        slots.push({
          id: `${d.toISOString().slice(0, 10)}-${t}`,
          date: new Date(d),
          time: t,
          // Mock availability: roughly every 5th slot is full
          full: ((i + idx) % 5 === 0)
        });
      });
    }
    return slots;
  };

  const SLOTS = buildSlots();

  const getQueryCourse = () => {
    const params = new URLSearchParams(location.search);
    return params.get('course');
  };

  let selectedCourseId = null;
  let selectedSlotId = null;

  const renderCoursePicker = () => {
    coursePicker.innerHTML = COURSES.map(c => `
      <label class="course-option">
        <input type="radio" name="course" value="${c.id}" ${selectedCourseId === c.id ? 'checked' : ''} />
        <span class="course-option__body">
          <span class="course-option__title">${c.title} <span class="course-option__sub">${c.sub}</span></span>
          <span class="course-option__desc">${c.desc}</span>
        </span>
        ${c.level ? `<span class="tag tag--level" aria-hidden="true">強度 ${'★'.repeat(c.level)}</span>` : ''}
      </label>
    `).join('');

    $$('input[name="course"]', coursePicker).forEach(el => {
      el.addEventListener('change', (ev) => {
        selectedCourseId = ev.target.value;
        updateSummary();
        updateConfirmState();
      });
    });
  };

  const renderTimeGrid = () => {
    timeGrid.innerHTML = SLOTS.map(s => `
      <label class="time-slot" ${s.full ? 'data-disabled="true"' : ''} title="${s.full ? '此時段已額滿' : '可預約'}">
        <input type="radio" name="slot" value="${s.id}" ${s.full ? 'disabled' : ''} ${selectedSlotId === s.id ? 'checked' : ''} />
        <span class="time-slot__date">${formatDate(s.date)}</span>
        <span class="time-slot__time">${s.time}</span>
      </label>
    `).join('');

    $$('input[name="slot"]', timeGrid).forEach(el => {
      el.addEventListener('change', (ev) => {
        selectedSlotId = ev.target.value;
        updateSummary();
        updateConfirmState();
      });
    });
  };

  const updateSummary = () => {
    const user = getUser();
    if (user) {
      sumUser.textContent = user.name;
      sumUser.classList.remove('summary__value--placeholder');
    } else {
      sumUser.textContent = '尚未註冊';
      sumUser.classList.add('summary__value--placeholder');
    }

    const course = COURSES.find(c => c.id === selectedCourseId);
    if (course) {
      sumCourse.textContent = course.title;
      sumCourse.classList.remove('summary__value--placeholder');
    } else {
      sumCourse.textContent = '尚未選擇';
      sumCourse.classList.add('summary__value--placeholder');
    }

    const slot = SLOTS.find(s => s.id === selectedSlotId);
    if (slot) {
      sumTime.textContent = `${formatDate(slot.date)} ${slot.time}`;
      sumTime.classList.remove('summary__value--placeholder');
    } else {
      sumTime.textContent = '尚未選擇';
      sumTime.classList.add('summary__value--placeholder');
    }

  };

  const updateConfirmState = () => {
    confirmBtn.disabled = !(selectedCourseId && selectedSlotId);
  };

  // ── Validation ──────────────────────────────────────────────────
  const showFieldError = (id, errId, show, msg) => {
    const input = document.getElementById(id);
    const err = document.getElementById(errId);
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      if (msg) err.textContent = msg;
      err.dataset.visible = 'true';
    } else {
      input.removeAttribute('aria-invalid');
      err.dataset.visible = 'false';
    }
  };

  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const isValidPhone = (v) => /^[0-9+\-\s]{8,}$/.test(v.trim());

  // ── Step transitions ────────────────────────────────────────────
  const enterBookingStep = () => {
    signupCard.classList.add('hidden');
    bookingCard.classList.remove('hidden');
    bookingCard.setAttribute('aria-hidden', 'false');
    confirmCard.classList.add('hidden');
    confirmCard.setAttribute('aria-hidden', 'true');

    const user = getUser();
    if (user) {
      $('#user-name').textContent = user.name;
      $('#user-email').textContent = user.email;
      $('#user-avatar').textContent = (user.name || '?').slice(0, 1).toUpperCase();
    }

    // Pre-select course from query param if any
    const q = getQueryCourse();
    if (q && COURSES.some(c => c.id === q)) {
      selectedCourseId = q;
    }

    renderCoursePicker();
    renderTimeGrid();
    updateSummary();
    updateConfirmState();

    $('#page-title').textContent = '選擇課程與時段';
    $('#page-sub').textContent = '挑選最適合你的時間，把練習穩穩放進生活裡。';

    bookingCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const enterSignupStep = () => {
    signupCard.classList.remove('hidden');
    bookingCard.classList.add('hidden');
    bookingCard.setAttribute('aria-hidden', 'true');
    confirmCard.classList.add('hidden');
    confirmCard.setAttribute('aria-hidden', 'true');
    $('#page-title').textContent = '預約你的下一堂練習';
    $('#page-sub').textContent = '第一次來嗎？請先註冊，幾秒鐘就能完成。註冊後立即選擇你喜歡的課程與時段。';
    updateSummary();
  };

  const enterConfirmStep = (booking) => {
    bookingCard.classList.add('hidden');
    bookingCard.setAttribute('aria-hidden', 'true');
    confirmCard.classList.remove('hidden');
    confirmCard.setAttribute('aria-hidden', 'false');

    const course = COURSES.find(c => c.id === booking.courseId);
    const slot = SLOTS.find(s => s.id === booking.slotId);
    $('#confirm-details').innerHTML = `
      <div class="summary__row"><span class="summary__label">課程</span><span class="summary__value">${course.title} · ${course.sub}</span></div>
      <div class="summary__row"><span class="summary__label">時段</span><span class="summary__value">${formatDate(slot.date)} ${slot.time}</span></div>
    `;
    confirmCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Wire signup form ────────────────────────────────────────────
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(signupForm);
    const name = (data.get('name') || '').toString().trim();
    const phone = (data.get('phone') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();
    const experience = (data.get('experience') || '').toString();

    let firstInvalid = null;
    if (!name) {
      showFieldError('name', 'err-name', true, '請輸入姓名。');
      firstInvalid = firstInvalid || 'name';
    } else showFieldError('name', 'err-name', false);

    if (!isValidPhone(phone)) {
      showFieldError('phone', 'err-phone', true, '請輸入有效的手機號碼。');
      firstInvalid = firstInvalid || 'phone';
    } else showFieldError('phone', 'err-phone', false);

    if (!isValidEmail(email)) {
      showFieldError('email', 'err-email', true, '請輸入有效的 email。');
      firstInvalid = firstInvalid || 'email';
    } else showFieldError('email', 'err-email', false);

    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      showToast('請檢查表單欄位', 'error');
      return;
    }

    setUser({ name, phone, email, experience, createdAt: new Date().toISOString() });
    showToast(`歡迎，${name}！`, 'success');
    enterBookingStep();
  });

  // Live-clear errors as user types
  ['name', 'phone', 'email'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') {
        showFieldError(id, 'err-' + id, false);
      }
    });
  });

  // ── Confirm booking ────────────────────────────────────────────
  confirmBtn.addEventListener('click', () => {
    if (!selectedCourseId || !selectedSlotId) return;
    confirmBtn.disabled = true;
    confirmBtn.textContent = '送出中…';
    // Simulate async submission
    setTimeout(() => {
      enterConfirmStep({ courseId: selectedCourseId, slotId: selectedSlotId });
      showToast('預約已成功送出', 'success');
      confirmBtn.disabled = false;
      confirmBtn.textContent = '送出預約';
    }, 600);
  });

  bookAgainBtn?.addEventListener('click', () => {
    selectedSlotId = null;
    selectedCourseId = null;
    enterBookingStep();
  });

  logoutBtn?.addEventListener('click', () => {
    clearUser();
    selectedCourseId = null;
    selectedSlotId = null;
    enterSignupStep();
    showToast('已登出，歡迎再回來', '');
  });

  // ── Initial step decision ─────────────────────────────────────
  if (getUser()) {
    enterBookingStep();
  } else {
    enterSignupStep();
  }
})();
