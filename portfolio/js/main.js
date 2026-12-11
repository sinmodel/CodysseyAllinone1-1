/* === 설정 === */
const CONFIG = {
  githubUser: 'sinmodel',       // GitHub 아이디
  maxProjects: 9,               // 화면에 보여줄 저장소 최대 개수
  scrollTopThreshold: 300,      // 스크롤 탑 버튼이 나타나는 스크롤 위치(px)
  navScrolledThreshold: 60,     // 네비게이션 배경이 바뀌는 스크롤 위치(px)
  revealThreshold: 0.2,         // 스크롤 애니메이션 Intersection Observer 임계값
  formEndpoint: '',             // [보너스] Formspree 주소 (예: https://formspree.io/f/xxxxxxxx)
  typingPhrases: [
    'AI 교육에 푹 빠진 신모델입니다.',
    '대전에서 걷고, 달리고, 배웁니다.',
    '교회음악과 교회미술을 사랑합니다.',
  ],
};

/* === 요소 선택 (querySelector) === */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => scope.querySelectorAll(selector);

const siteHeader = $('#siteHeader');
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');
const themeToggle = $('#themeToggle');
const scrollTopBtn = $('#scrollTopBtn');
const typingText = $('#typingText');
const filterBar = $('#filterBar');
const projectArea = $('#projectArea');
const contactForm = $('#contactForm');
const submitBtn = $('button[type="submit"]', contactForm);
const formStatus = $('#formStatus');
const githubLink = $('#githubLink');
const yearEl = $('#year');

/* === 상태(state) === */
// "사용자 이벤트 → 상태 변경 → 화면 업데이트" 의 '상태'를 한곳에 모아 둡니다.
const state = {
  theme: 'light',
  menuOpen: false,
  projects: { status: 'idle', repos: [], filter: 'all', errorMessage: '' },
  form: { errors: {}, touched: {}, status: 'idle' },
};

/* === 도우미 함수 === */
const storage = {
  get: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* 저장이 막힌 환경에서는 조용히 넘어갑니다 */
    }
  },
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));

const formatDate = (isoString) => new Date(isoString).toLocaleDateString('ko-KR');

/* === 햄버거 메뉴 === */
const renderMenu = () => {
  mainNav.classList.toggle('active', state.menuOpen);
  menuToggle.classList.toggle('active', state.menuOpen);
  menuToggle.setAttribute('aria-expanded', String(state.menuOpen));
  menuToggle.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
};

menuToggle.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

/* === 부드러운 스크롤 === */
const scrollToHash = (hash) => {
  const target = $(hash);
  const top = target.id === 'hero' ? 0 : target.getBoundingClientRect().top + window.scrollY - siteHeader.offsetHeight;
  window.scrollTo({ top, behavior: 'smooth' });
};

$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const hash = link.getAttribute('href');
    if (hash.length < 2 || !$(hash)) return;
    event.preventDefault();
    scrollToHash(hash);
    state.menuOpen = false;
    renderMenu();
  });
});

/* === 스크롤 이벤트 (탑 버튼 · 네비 배경) === */
const onScroll = () => {
  const y = window.scrollY;
  siteHeader.classList.toggle('scrolled', y >= CONFIG.navScrolledThreshold);
  scrollTopBtn.classList.toggle('show', y >= CONFIG.scrollTopThreshold);
};

window.addEventListener('scroll', onScroll, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* === 다크 모드 (localStorage) === */
const THEME_KEY = 'theme';

const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', state.theme);
  const isDark = state.theme === 'dark';
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

const setTheme = (theme) => {
  state.theme = theme;
  storage.set(THEME_KEY, theme);
  renderTheme();
};

themeToggle.addEventListener('click', () => {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
});

/* === [보너스4] 시스템 다크 모드 감지 === */
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const getSystemTheme = () => (systemDarkQuery.matches ? 'dark' : 'light');

// 직접 선택한 적이 없을 때만 시스템 설정 변화를 따라갑니다.
systemDarkQuery.addEventListener('change', () => {
  if (storage.get(THEME_KEY)) return;
  state.theme = getSystemTheme();
  renderTheme();
});

/* === 스크롤 애니메이션 (IntersectionObserver) === */
const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('visible');
        observer.unobserve(target);
      });
    }, { threshold: CONFIG.revealThreshold })
  : null;

const observeReveal = (scope = document) => {
  $$('.reveal:not(.visible)', scope).forEach((element) => {
    if (revealObserver) {
      revealObserver.observe(element);
    } else {
      element.classList.add('visible');
    }
  });
};

/* === 폼 유효성 검사 === */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  name: (value) => (value.trim() ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value.trim()) return '이메일을 입력해 주세요.';
    return EMAIL_PATTERN.test(value.trim()) ? '' : '이메일 형식이 올바르지 않습니다. (예: hello@example.com)';
  },
  message: (value) => (value.trim() ? '' : '메시지를 입력해 주세요.'),
};

const fieldNames = Object.keys(validators);
const getField = (fieldName) => contactForm.elements.namedItem(fieldName);
const getFieldValues = () => Object.fromEntries(fieldNames.map((fieldName) => [fieldName, getField(fieldName).value]));

const validateField = (fieldName) => {
  state.form.errors[fieldName] = validators[fieldName](getField(fieldName).value);
};

// 상태(errors) → 화면: 입력칸 바로 아래 에러 메시지를 표시/숨김
const renderFormErrors = () => {
  fieldNames.forEach((fieldName) => {
    const message = state.form.errors[fieldName] || '';
    $(`#${fieldName}Error`).textContent = message;
    getField(fieldName).classList.toggle('invalid', Boolean(message));
    getField(fieldName).setAttribute('aria-invalid', String(Boolean(message)));
  });
};

fieldNames.forEach((fieldName) => {
  const input = getField(fieldName);

  // 입력칸을 한 번 벗어난 뒤에는 타이핑할 때마다 즉시 다시 검사
  input.addEventListener('input', () => {
    if (!state.form.touched[fieldName]) return;
    validateField(fieldName);
    renderFormErrors();
  });

  input.addEventListener('blur', () => {
    state.form.touched[fieldName] = true;
    validateField(fieldName);
    renderFormErrors();
  });
});

/* === [보너스3] 폼 실제 전송 (Formspree) === */
const sendMessage = async (values) => {
  if (!CONFIG.formEndpoint) {
    // 엔드포인트를 설정하지 않으면 데모 모드: 전송하는 것처럼 잠깐 기다립니다.
    await new Promise((resolve) => setTimeout(resolve, 600));
    return;
  }

  const response = await fetch(CONFIG.formEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(values),
  });
  if (!response.ok) throw new Error(`전송 실패 (${response.status})`);
};

/* === 폼 제출 === */
const renderFormStatus = () => {
  const { status } = state.form;
  const messages = {
    idle: '',
    sending: '보내는 중...',
    success: CONFIG.formEndpoint
      ? '메시지가 전송되었습니다. 감사합니다! 😊'
      : '입력 확인 완료! (formEndpoint를 설정하면 실제 메일로 전송됩니다)',
    error: '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  };

  formStatus.textContent = messages[status];
  formStatus.classList.remove('success', 'error');
  if (status === 'success' || status === 'error') formStatus.classList.add(status);
  submitBtn.disabled = status === 'sending';
};

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  fieldNames.forEach((fieldName) => {
    state.form.touched[fieldName] = true;
    validateField(fieldName);
  });
  renderFormErrors();

  const firstInvalid = fieldNames.find((fieldName) => state.form.errors[fieldName]);
  if (firstInvalid) {
    state.form.status = 'idle';
    renderFormStatus();
    getField(firstInvalid).focus();
    return;
  }

  state.form.status = 'sending';
  renderFormStatus();

  try {
    await sendMessage(getFieldValues());
    state.form.status = 'success';
    contactForm.reset();
    state.form.errors = {};
    state.form.touched = {};
    renderFormErrors();
  } catch (error) {
    console.error(error);
    state.form.status = 'error';
  }
  renderFormStatus();
});

/* === GitHub API (fetch + async/await) === */
const fetchRepos = async (user) => {
  const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=30`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error(`GitHub API 오류 (${response.status})`);
    error.status = response.status; // 403(레이트 리밋)을 구분하기 위해 저장
    throw error;
  }
  return response.json();
};

const setProjects = (patch) => {
  Object.assign(state.projects, patch);
  renderProjects();
};

const loadProjects = async () => {
  setProjects({ status: 'loading', errorMessage: '' });

  try {
    const repos = await fetchRepos(CONFIG.githubUser);
    setProjects({ status: repos.length > 0 ? 'success' : 'empty', repos, filter: 'all' });
  } catch (error) {
    console.error(error);
    const rateLimited = error.status === 403 || error.status === 429;
    setProjects({
      status: 'error',
      errorMessage: rateLimited
        ? 'GitHub 요청 한도(시간당 60회)를 넘었어요. 잠시 후 다시 시도해 주세요.'
        : '네트워크 상태나 GitHub 아이디를 확인한 뒤 다시 시도해 주세요.',
    });
  }
};

/* === 상태별 렌더링 (로딩/성공/에러/빈 상태) === */
const templates = {
  loading: () => `
    <div class="state-box" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <p>프로젝트를 불러오는 중...</p>
    </div>`,
  error: (message) => `
    <div class="state-box">
      <p class="state-title">프로젝트를 불러올 수 없습니다.</p>
      <p class="state-desc">${escapeHtml(message)}</p>
      <button type="button" class="btn btn-primary" data-action="retry">다시 시도</button>
    </div>`,
  empty: () => `
    <div class="state-box">
      <p class="state-title">표시할 프로젝트가 없습니다.</p>
    </div>`,
};

const createCard = ({ name, description, html_url: url, stargazers_count: stars, forks_count: forks, language, updated_at: updatedAt }) => `
  <article class="project-card reveal">
    <h3 class="project-name">
      <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a>
    </h3>
    <p class="project-desc">${escapeHtml(description || '설명이 아직 없는 프로젝트예요.')}</p>
    <ul class="project-meta">
      <li>⭐ ${stars}</li>
      <li>🍴 ${forks}</li>
      ${language ? `<li class="lang">${escapeHtml(language)}</li>` : ''}
      <li>${formatDate(updatedAt)}</li>
    </ul>
  </article>`;

const getVisibleRepos = () => {
  const { repos, filter } = state.projects;
  const filtered = filter === 'all' ? repos : repos.filter(({ language }) => language === filter);
  return filtered.slice(0, CONFIG.maxProjects);
};

// 상태(status) → 화면: status 값에 따라 Projects 영역을 통째로 다시 그립니다.
const renderProjects = () => {
  const { status, errorMessage } = state.projects;
  projectArea.setAttribute('aria-busy', String(status === 'loading'));

  switch (status) {
    case 'loading':
      projectArea.innerHTML = templates.loading();
      break;
    case 'error':
      projectArea.innerHTML = templates.error(errorMessage);
      break;
    case 'empty':
      projectArea.innerHTML = templates.empty();
      break;
    case 'success':
      projectArea.innerHTML = `<div class="project-grid">${getVisibleRepos().map(createCard).join('')}</div>`;
      observeReveal(projectArea);
      break;
    default:
      projectArea.innerHTML = '';
  }

  renderFilterBar();
};

projectArea.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry"]')) loadProjects();
});

/* === [보너스1] 언어별 필터 (filter) === */
const renderFilterBar = () => {
  const { status, repos, filter } = state.projects;
  const languages = [...new Set(repos.map(({ language }) => language).filter(Boolean))];

  filterBar.hidden = status !== 'success' || languages.length === 0;
  filterBar.innerHTML = ['all', ...languages]
    .map((lang) => `
      <button type="button" class="filter-btn${lang === filter ? ' active' : ''}" data-filter="${escapeHtml(lang)}" aria-pressed="${lang === filter}">
        ${lang === 'all' ? '전체' : escapeHtml(lang)}
      </button>`)
    .join('');
};

filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  setProjects({ filter: button.dataset.filter });
  $('.filter-btn.active', filterBar)?.focus();
});

/* === [보너스2] 타이핑 효과 === */
const startTyping = () => {
  const { typingPhrases } = CONFIG;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typingText.textContent = typingPhrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const phrase = typingPhrases[phraseIndex];
    charIndex += deleting ? -1 : 1;
    typingText.textContent = phrase.slice(0, charIndex);

    let delay = deleting ? 40 : 90;
    if (!deleting && charIndex === phrase.length) {
      deleting = true;
      delay = 1500; // 다 쓴 뒤 잠깐 멈춤
    } else if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % typingPhrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  typingText.textContent = '';
  setTimeout(tick, 500);
};

/* === 초기화 === */
const init = () => {
  document.documentElement.classList.add('js');

  const savedTheme = storage.get(THEME_KEY);
  state.theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : getSystemTheme();

  renderTheme();
  renderMenu();
  renderFormErrors();
  renderFormStatus();
  onScroll();
  observeReveal();
  startTyping();

  githubLink.href = `https://github.com/${CONFIG.githubUser}`;
  yearEl.textContent = new Date().getFullYear();

  loadProjects();
};

init();
