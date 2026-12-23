(() => {
  "use strict";

  const GITHUB_USER = "sinmodel";
  const API_TIMEOUT_MS = 10000;
  const PREFERRED_LANG_ORDER = ["Python", "HTML"];
  const MAX_VISIBLE_CARDS = 9;

  document.documentElement.classList.add("js");

  const qs = (sel, root = document) => root.querySelector(sel);

  function initTheme() {
    const toggle = qs(".theme-toggle");
    const saved = localStorage.getItem("theme");
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");

    document.documentElement.setAttribute("data-theme", initial);
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(initial === "dark"));
      toggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
        toggle.setAttribute("aria-pressed", String(next === "dark"));
      });
    }
  }

  function initNav() {
    const toggle = qs(".menu-toggle");
    const nav = qs(".main-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      toggle.classList.toggle("active", !expanded);
      nav.classList.toggle("active", !expanded);
    });

    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.classList.remove("active");
        nav.classList.remove("active");
      }
    });
  }

  function initScrollUI() {
    const header = qs(".site-header");
    const topBtn = qs("#scrollTopBtn");

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("scrolled", y >= 60);
      if (topBtn) topBtn.classList.toggle("show", y >= 320);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }
  }

  function initTyping() {
    const target = qs("[data-typing]");
    if (!target) return;

    const raw = target.getAttribute("data-typing") || "";
    const phrases = raw
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    if (phrases.length === 0) return;

    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    const tick = () => {
      const current = phrases[pIdx];
      if (!deleting) {
        cIdx += 1;
        target.textContent = current.slice(0, cIdx);
        if (cIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 90);
      } else {
        cIdx -= 1;
        target.textContent = current.slice(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 45);
      }
    };

    tick();
  }

  function initMeta() {
    const yearEl = qs("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const ghLink = qs("#githubLink");
    if (ghLink) {
      ghLink.href = `https://github.com/${encodeURIComponent(GITHUB_USER)}`;
    }
  }

  function classifyError(err, status) {
    if (!navigator.onLine) {
      return {
        code: "OFFLINE",
        title: "인터넷 연결이 끊어져 있습니다.",
        guide: "네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
        steps: [
          "Wi-Fi 또는 모바일 데이터 연결 상태를 확인합니다.",
          "VPN이나 방화벽이 GitHub API 요청을 차단하고 있지 않은지 점검합니다.",
          "아래 '다시 시도' 버튼으로 프로젝트를 다시 불러옵니다.",
        ],
      };
    }

    if (err && err.name === "AbortError") {
      return {
        code: "TIMEOUT",
        title: "GitHub API 응답 시간이 초과되었습니다.",
        guide: "일시적인 지연일 수 있으니 잠시 후 다시 시도해 주세요.",
        steps: [
          "잠시 기다린 뒤 '다시 시도' 버튼을 누릅니다.",
          "네트워크 속도가 느리다면 새로고침(Ctrl+F5)을 실행합니다.",
        ],
      };
    }

    if (status === 403 || status === 429) {
      return {
        code: `HTTP ${status}`,
        title: "GitHub API 요청 한도를 초과했습니다.",
        guide: "비인증 요청은 시간당 호출 횟수에 제한이 있습니다.",
        steps: [
          "몇 분 뒤에 '다시 시도' 버튼으로 다시 요청합니다.",
          "반복 발생 시 응답을 캐시하거나 GitHub 계정 인증/프록시 구성을 검토합니다.",
        ],
      };
    }

    if (status === 404) {
      return {
        code: "HTTP 404",
        title: "GitHub 사용자를 찾을 수 없습니다.",
        guide: `대상 계정(${GITHUB_USER}) 또는 저장소 경로를 확인해 주세요.`,
        steps: [
          "main.js의 GITHUB_USER 값이 실제 GitHub 아이디와 일치하는지 확인합니다.",
          "공개 저장소가 존재하는 계정인지 GitHub에서 직접 확인합니다.",
        ],
      };
    }

    if (status && status >= 500) {
      return {
        code: `HTTP ${status}`,
        title: "GitHub 서버에 일시적인 오류가 발생했습니다.",
        guide: "서버 측 문제이므로 잠시 후 다시 시도해 주세요.",
        steps: [
          "GitHub Status 페이지에서 장애 여부를 확인합니다.",
          "잠시 후 '다시 시도' 버튼을 눌러 다시 불러옵니다.",
        ],
      };
    }

    if (err instanceof SyntaxError) {
      return {
        code: "PARSE_ERROR",
        title: "응답 데이터를 해석하지 못했습니다.",
        guide: "JSON 형식이 올바르지 않습니다.",
        steps: [
          "브라우저 개발자 도구(F12)의 Network 탭에서 응답 본문을 확인합니다.",
          "프록시나 확장 프로그램이 응답을 변조하지 않는지 점검합니다.",
        ],
      };
    }

    return {
      code: status ? `HTTP ${status}` : "NETWORK_ERROR",
      title: "프로젝트 목록을 불러오지 못했습니다.",
      guide: "API 통신 중 예기치 못한 오류가 발생했습니다.",
      steps: [
        "개발자 도구(F12) Console 및 Network 탭에서 실패 원인을 확인합니다.",
        "아래 '다시 시도' 버튼으로 다시 요청합니다.",
      ],
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderLoading(area) {
    area.setAttribute("aria-busy", "true");
    area.innerHTML = `
      <div class="state-box" role="status">
        <span class="spinner" aria-hidden="true"></span>
        <p class="state-title">GitHub 프로젝트를 불러오는 중입니다...</p>
        <p class="state-desc">공개 저장소 목록을 확인하고 있습니다.</p>
      </div>
    `;
  }

  function renderError(area, info, onRetry) {
    area.setAttribute("aria-busy", "false");
    const stepsHtml = info.steps
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join("");

    area.innerHTML = `
      <div class="state-box state-error" role="alert">
        <span class="state-code">${escapeHtml(info.code)}</span>
        <p class="state-title">${escapeHtml(info.title)}</p>
        <div class="state-guide">
          <strong>해결 가이드</strong>
          <p class="state-desc">${escapeHtml(info.guide)}</p>
          <ol class="state-steps">${stepsHtml}</ol>
        </div>
        <button type="button" class="btn btn-primary retry-btn">다시 시도</button>
      </div>
    `;

    const retryBtn = qs(".retry-btn", area);
    if (retryBtn) retryBtn.addEventListener("click", onRetry);
  }

  function renderProjects(area, filterBar, repos, activeLang) {
    area.setAttribute("aria-busy", "false");

    const filtered =
      activeLang === "전체"
        ? repos
        : repos.filter((r) => (r.language || "기타") === activeLang);

    const visibleRepos = filtered.slice(0, MAX_VISIBLE_CARDS);

    if (visibleRepos.length === 0) {
      area.innerHTML = `
        <div class="state-box">
          <p class="state-title">표시할 프로젝트가 없습니다.</p>
          <p class="state-desc">다른 언어 필터를 선택해 보세요.</p>
        </div>
      `;
      return;
    }

    const cardsHtml = visibleRepos
      .map((repo) => {
        const name = escapeHtml(repo.name || "");
        const url = escapeHtml(repo.html_url || "#");
        const desc = escapeHtml(repo.description || "설명 없음");
        const lang = escapeHtml(repo.language || "기타");

        return `
          <article class="project-card">
            <h3 class="project-name">
              <a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>
            </h3>
            <p class="project-desc">${desc}</p>
            <div class="project-meta">
              <span class="lang">${lang}</span>
            </div>
          </article>
        `;
      })
      .join("");

    area.innerHTML = `<div class="project-grid project-grid-3x3">${cardsHtml}</div>`;

    if (filterBar) {
      filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
        const isActive = btn.dataset.lang === activeLang;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    }
  }

  function buildFilterBar(filterBar, repos, onSelect) {
    if (!filterBar) return;

    const counts = new Map();
    repos.forEach((r) => {
      const lang = r.language;
      if (lang) counts.set(lang, (counts.get(lang) || 0) + 1);
    });

    const langs = Array.from(counts.keys()).sort((a, b) => {
      const ia = PREFERRED_LANG_ORDER.indexOf(a);
      const ib = PREFERRED_LANG_ORDER.indexOf(b);
      if (ia !== -1 || ib !== -1) {
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      return (counts.get(b) || 0) - (counts.get(a) || 0);
    });

    const buttons = ["전체", ...langs];
    filterBar.innerHTML = buttons
      .map(
        (lang, idx) => `
          <button
            type="button"
            class="filter-btn${idx === 0 ? " active" : ""}"
            data-lang="${escapeHtml(lang)}"
            aria-pressed="${idx === 0 ? "true" : "false"}"
          >${escapeHtml(lang)}</button>
        `
      )
      .join("");

    filterBar.hidden = false;
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      onSelect(btn.dataset.lang || "전체");
    });
  }

  async function loadProjects() {
    const area = qs("#projectArea");
    const filterBar = qs("#filterBar");
    if (!area) return;

    renderLoading(area);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    let status = 0;
    try {
      const endpoint = `https://api.github.com/users/${encodeURIComponent(
        GITHUB_USER
      )}/repos?per_page=100&sort=updated`;

      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: "application/vnd.github+json" },
      });
      status = res.status;

      if (!res.ok) {
        const info = classifyError(null, status);
        renderError(area, info, loadProjects);
        return;
      }

      const data = await res.json();
      if (!Array.isArray(data)) {
        const info = classifyError(new SyntaxError("Expected array"), status);
        renderError(area, info, loadProjects);
        return;
      }

      const repos = data.filter((r) => !r.fork);
      let activeLang = "전체";

      buildFilterBar(filterBar, repos, (nextLang) => {
        activeLang = nextLang;
        renderProjects(area, filterBar, repos, activeLang);
      });

      renderProjects(area, filterBar, repos, activeLang);
    } catch (err) {
      const info = classifyError(err, status);
      renderError(area, info, loadProjects);
    } finally {
      clearTimeout(timer);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNav();
    initScrollUI();
    initTyping();
    initMeta();
    loadProjects();
  });
})();
