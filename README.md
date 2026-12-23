# 나를 소개하는 웹페이지

신재풍(별명: 신모델)의 반응형 자기소개 포트폴리오입니다. 외부 라이브러리 없이 **순수 HTML / CSS / JavaScript**만으로 만들었습니다.

- GitHub 저장소: https://github.com/sinmodel/CodysseyAllinone1-1
- 배포 URL: https://sinmodel.github.io/CodysseyAllinone1-1/portfolio
- 코딩 순서표(메뉴판): https://sinmodel.github.io/CodysseyAllinone1-1/portfolio/코딩순서표-메뉴판.html
https://github.com/sinmodel/CodysseyAllinone1-1/blob/main/portfolio/index.html
## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
|![데스크톱](portfolio/images/screenshot-desktop.png)|![모바일](portfolio/images/screenshot-mobile.png)|![다크 모드](portfolio/images/screenshot-dark.png)|

| index.html |           |             |
| --- | --- | --- |
|![인덱스](portfolio/images/screenshot-index.png)|![인덱스](portfolio/images/1goodmodel.png)|![인덱스](portfolio/images/2goodmodel.png)|   
|![인덱스](portfolio/images/3goodmodel.png)|![인덱스](portfolio/images/4goodmodel.png)|![인덱스](portfolio/images/5goodmodel.png)|   
|![인덱스](portfolio/images/6goodmodel.png)|![인덱스](portfolio/images/7goodmodel.png)|![인덱스](portfolio/images/8goodmodel.png)|  

|코딩순서표-메뉴판.html|  
| --- |   
|![코딩메뉴판](portfolio/images/screenshot-코딩순서표-메뉴판.png)|    

## 사용 기술

- HTML5 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `footer`)
- CSS3: CSS 변수, Flexbox, Grid(`auto-fit` + `minmax`), 미디어 쿼리(모바일 퍼스트), transition
- JavaScript (ES6+): `const`/`let`, 화살표 함수, 템플릿 리터럴, 구조분해 할당, `map`/`filter`/`forEach`, `fetch` + `async/await`, `IntersectionObserver`, `localStorage`
- GitHub REST API: `https://api.github.com/users/{아이디}/repos`
- Google Fonts (Noto Sans KR)

## 폴더 구조

```
portfolio/
├─ index.html      메인 페이지
├─ css/style.css   스타일시트
├─ js/main.js      JavaScript
└─ images/         이미지 (profile.jpg)
```

## 실행 방법

1. VS Code로 `portfolio` 폴더를 엽니다.
2. 확장 프로그램 **Live Server**를 설치합니다.
3. `index.html`에서 마우스 오른쪽 클릭 → **Open with Live Server**.

## 내 정보로 바꾸기 (`js/main.js` 맨 위 `CONFIG`)

| 항목 | 설명 |
| --- | --- |
| `githubUser` | 본인 GitHub 아이디 (기본값 `octocat`은 시험용) |
| `formEndpoint` | Formspree 주소를 넣으면 문의 폼이 실제 이메일로 전송됩니다 |
| `typingPhrases` | Hero의 타이핑 문구 |

프로필 사진은 `images/profile.jpg` 파일을 바꾸면 됩니다. 다른 파일 이름을 쓰면 `index.html`의 `img` 경로와 `alt`도 함께 바꿉니다.

## 기준값 (자유 변경 가능)

| 기능 | 기준값 | 위치 |
| --- | --- | --- |
| 스크롤 탑 버튼이 나타나는 위치 | 스크롤 **300px** 이상 | `CONFIG.scrollTopThreshold` |
| 네비게이션 배경색 변경 | 스크롤 **60px** 이상 | `CONFIG.navScrolledThreshold` |
| 스크롤 애니메이션 임계값 | `threshold` **0.2** | `CONFIG.revealThreshold` |
| 반응형 브레이크포인트 | **768px**(태블릿), **1024px**(데스크톱) | `css/style.css` |

## 구현 기능

- 반응형 레이아웃 (모바일 → 태블릿 → 데스크톱)
- 인터랙션: 햄버거 메뉴, 부드러운 스크롤, 스크롤 탑 버튼, 스크롤 시 네비 배경 변경, 다크 모드(localStorage 저장), 스크롤 애니메이션
- 문의 폼: 필수값 · 이메일 형식 검증, 입력칸 아래 에러 메시지, 성공 메시지
- GitHub API 연동: 로딩 / 성공 / 에러(재시도 버튼, 403 레이트 리밋 안내) / 빈 상태
- 보너스: 언어별 필터, 타이핑 효과, Formspree 전송, 시스템 다크 모드 감지

## "이벤트 → 상태 → 렌더링" 흐름

| 이벤트 | 상태 | 렌더링 |
| --- | --- | --- |
| 다크 모드 버튼 클릭 | `state.theme` | `renderTheme()` → `data-theme` 속성 변경 |
| 페이지 로드 / 다시 시도 클릭 | `state.projects.status` | `renderProjects()` → 로딩·카드·에러·빈 화면 |
| 폼 입력 / 제출 | `state.form.errors` | `renderFormErrors()` → 에러 메시지 표시·숨김 |
| 필터 버튼 클릭 | `state.projects.filter` | `renderProjects()` → 카드 목록 변경 |

## GitHub Pages 배포

이 프로젝트는 저장소 `CodysseyAllinone1-1` 안의 `portfolio/` 폴더에 들어 있습니다.

```bash
git add portfolio
git commit -m "feat: 나를 소개하는 웹페이지"
git push
```

GitHub 저장소 → **Settings → Pages → Branch: `main` / `(root)` → Save**.
1~2분 뒤 https://sinmodel.github.io/CodysseyAllinone1-1/portfolio/ 에서 접속할 수 있습니다.

> 주의: GitHub API는 인증 없이 시간당 60회까지만 호출할 수 있습니다. 짧은 시간에 새로고침을 반복하면 403이 발생하고, 이때는 에러 상태 UI가 표시됩니다.
