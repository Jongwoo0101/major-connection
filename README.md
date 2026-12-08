# 전공이음 (sol-guide)

군 휴학생이 복무 중에도 복학 학기의 전공 흐름(복습할 선수과목, 바뀐 교육과정)과 물어볼 사람에게 이어져 있게 하는 서비스의 프로토타입입니다.
디자인씽킹 5조 서비스 기획서와 통합 명세서를 Vue 3 단일 프론트엔드로 구현했습니다.

> 입대부터 복학 첫날까지, 끊기지 않는 전공 흐름과 학과 연결고리

**바로 써 보기: [https://jongwoo0101.github.io/major-connection/](https://jongwoo0101.github.io/major-connection/)**

휴대폰으로 열면 앱처럼, 컴퓨터로 열면 사이드바가 있는 넓은 화면으로 보여요. 시연용 웹메일 인증번호는 `246810`이에요.

## 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 테스트 → 빌드 → GitHub Pages 배포를 자동으로 해요.
빌드 결과물(`dist/`)은 저장소에 올리지 않아요.

- 주소: https://jongwoo0101.github.io/major-connection/
- 상대 경로(`base: './'`)와 해시 라우터(`#/home`)를 써서 하위 경로에서도, 새로고침해도 잘 열려요.

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ 에 정적 파일 생성 (어느 정적 호스팅에나 올릴 수 있음)
npm test         # 계산기 단위 테스트
```

서버 없이 동작합니다. 체크인 정보와 활동 기록은 브라우저 `localStorage`(`sol-guide:v1`)에 저장됩니다.

## 화면 (탭 5개 + 내 정보)

| 탭 | 내용 | 파일 |
| --- | --- | --- |
| 홈 | **복무 진행률** (전역 D-day, 실시간 %, 계급·진급 예정일), 지금 할 일 하나(생애주기별), 복학 준비 요약, 제도 소식, 친구 소식 | `views/Home.vue`, `components/ServiceCard.vue` |
| 브릿지 맵 | 학기 트랙, 복학 학기 전공필수 → 선수과목 5가지(K1), 4주 복습, 내가 없는 동안 바뀐 것(K2) | `views/Bridge.vue`, `Course.vue`, `Card.vue` |
| 학업제도 | 할 일 체크리스트 23개(4단계), 제도 12개, 무저장 계산기 3종, 우리 학교 정책 카드, 특기·자격 조회 | `views/Policies.vue`, `components/sim/*` |
| 커뮤니티 | 복학 기수방(이야기·첫 주 만남·워밍업 스터디), 릴레이 질문방(과목 + 제도 토픽), FAQ 승격, 신고 3회 자동 가림 | `views/Community.vue`, `Question.vue` |
| 사람 | 친구 요청·수락, 친구 코드로 추가, 같은 기수 추천, 친구 진도 비교, 응원 보내기 | `views/Friends.vue`, `Friend.vue` |
| 내 정보 | 체크인 정보, 복무 정보, 알림·제도 마감 알림, 릴레이, 시연 모드, 운영자 콘솔, **로그아웃** | `views/Me.vue`, `Login.vue` |
| 운영자 콘솔 | 48시간 무응답 큐, FAQ 승격, 신고 처리, 브리핑 발행(공식 링크·확인일 없으면 거부), 정책 JSON 편집, 감사 기록 | `views/Admin.vue` |

좁은 화면은 아래쪽 탭 바, 820px 이상은 왼쪽 사이드바 + 화면을 꽉 채우는 2단 레이아웃(1100px 이상)이에요.

## 명세서 반영 (전공이음 통합 명세서 Part 2)

- **릴리스 계층**: `src/flags.js`. `.env`에 `VITE_ENABLE_POLICY_BRIDGE=false`를 두면 P1(학업제도 탭, 카드별 학습자원, 질문방 제도 토픽)이 사라지고 P0 파일럿만 남아요. P2는 `VITE_ENABLE_EXPANSION`(기본 꺼짐).
- **생애주기**: `PRE_ENLISTMENT / IN_SERVICE / PRE_RETURN_4W / RETURNED_MENTOR`. 체크인 응답 → 기기 전용 복무 정보 → 복학 학기 순으로 판단하고, 단계마다 지금 할 일 하나만 보여 줘요(`store.js`의 `todo`).
- **무저장 계산기 (Zero-Persistence)**: `src/policy/simulators.js`의 순수 함수 3개. 입력값은 화면 컴포넌트 메모리에만 있고 저장·전송하지 않아요. 테스트: `npm test` (명세 QA ⑥의 인하대·e북·기준선·1/4선 경계값 포함 10개).
- **우리 학교 정책 프로필**: `data/policies.js`의 `examplePolicyProfile`(예시). 운영자 콘솔에서 JSON으로 바꾸면 계산기와 정책 카드에 바로 반영돼요.
- **발행 게이트**: 공식 공지 URL과 확인일이 없는 브리핑은 발행도, 표시도 안 돼요.

## 저장 위치

| 키 | 내용 |
| --- | --- |
| `sol-guide:v2` | 학기 단위 체크인 정보, 읽음·진도·체크리스트, 친구, 글 |
| `sol-guide:device-service` | 복무 진행률용 **입대일·군종만**. 이 기기 전용이고 친구·커뮤니티·체크인 어디에도 보이지 않아요. 내 정보에서 지울 수 있어요 |
| (없음) | 계산기·특기 조회 입력값은 저장하지 않아요 |

부대명, 보직, 주특기코드, 성적은 어디에도 받지 않아요.

## 디자인 원칙 (Apple HIG 기준)

- 시스템 글꼴, iOS 글자 크기 체계(본문 17pt, 최소 11pt). 크기를 `rem`으로 써서 브라우저 글자 크기 설정을 따릅니다.
- 본문 대비 4.5:1 이상 (보조 글자 `#6C6C70` 5.2:1, 강조색 `#3D6B35` 6.3:1, 다크 `#8FC46A` 8.3:1).
- 터치 영역 최소 44pt. 색만으로 뜻을 전하지 않습니다(태그에 항상 글자).
- 강조색은 하나(이음 녹색)이고, 누를 수 있는 것과 '이어짐'에만 씁니다.
- 반투명 재질은 떠 있는 기능 층(탭 바, 스크롤된 내비게이션 바, 토스트)에만 씁니다. 콘텐츠에는 쓰지 않습니다.
- 라이트·다크 자동 전환(앱 안 전환 스위치 없음), 대비 높이기·투명도 줄이기·동작 줄이기 설정을 따릅니다.
- 좁은 화면은 아래쪽 탭 바, 820px 이상은 왼쪽 사이드바.
- 상징 요소는 하나: 브릿지 맵 맨 위의 **학기 트랙**. 다닌 학기는 실선, 비어 있는 학기는 점선, 복학 학기에서 다시 실선으로 이어집니다.

## 구조

```
src/
  main.js, App.vue, router.js, store.js, flags.js
  components/  AppNav, NavBar, Sheet, Segmented, Toggle, Dialogs, Icon, SemesterTrack, ServiceCard, sim/
  views/       Welcome, Login, Checkin, Home, Bridge, Course, Card, Policies, Community, Question, Friends, Friend, Me, Admin
  data/        curriculum, briefings, people, policies, service, friends
  policy/      simulators.js (무저장 순수 함수)
  utils/       semester, josa, ui
  styles/      tokens.css (색·글자·간격), base.css
tests/         simulators.test.js
```

학과 공식 서비스가 아닌 학생 팀 파일럿입니다.
