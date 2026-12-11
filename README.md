# CodysseyAllinone1-1

Codyssey 교육 과제를 모아 두는 저장소입니다.

## 1-1. 나를 소개하는 웹페이지

HTML, CSS, JavaScript만으로 만든 반응형 자기소개 포트폴리오입니다. 외부 라이브러리는 사용하지 않았습니다.

- 배포 URL: https://sinmodel.github.io/CodysseyAllinone1-1/portfolio/
- 소스 코드: [`portfolio/`](./portfolio)
- 자세한 설명(기능, 기준값, 이벤트 → 상태 → 렌더링 흐름): [`portfolio/README.md`](./portfolio/README.md)

### 사용 기술

- HTML5 시맨틱 태그
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, 다크 모드)
- JavaScript ES6+ (DOM 조작, 이벤트, fetch + async/await, IntersectionObserver, localStorage)
- GitHub REST API

### 주요 기능

- 모바일, 태블릿, 데스크톱 반응형 레이아웃
- 햄버거 메뉴, 부드러운 스크롤, 스크롤 탑 버튼, 스크롤 애니메이션
- 다크 모드 (localStorage에 저장, 시스템 설정 감지)
- GitHub API로 저장소 목록 불러오기 (로딩 / 성공 / 에러 / 빈 상태, 언어별 필터)
- 문의 폼 유효성 검사
- Hero 타이핑 효과

### 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| ![데스크톱 화면](portfolio/images/screenshot-desktop.png) | ![모바일 화면](portfolio/images/screenshot-mobile.png) | ![다크 모드 화면](portfolio/images/screenshot-dark.png) |

### 폴더 구조

```
CodysseyAllinone1-1/
├─ README.md
└─ portfolio/
   ├─ index.html
   ├─ css/style.css
   ├─ js/main.js
   └─ images/
```
