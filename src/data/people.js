// 사람(K3) 화면의 시연용 데이터. 실제 이름 대신 학과 안에서만 쓰는 별명을 쓴다.
// hoursAgo 는 처음 실행할 때 현재 시각 기준으로 바뀐다.

export const cohortMembers = [
  '솔방울', '새벽점호', '귤껍질', '파란펜', '라면한그릇', '아침햇살', '책갈피',
  '반달', '고구마', '밤하늘', '초록불', '연필깎이', '눈사람',
]

export const meetup = {
  title: '개강 첫 주 만남',
  when: '3월 4일(목) 오후 6시',
  where: '장소는 참여 인원이 정해지면 이 방에서 정해요',
  baseCount: 6,
}

// category: GENERAL | MEETUP_FIRST_WEEK | WARMUP_STUDY, reportCount: 3이 되면 자동으로 가려진다
export const POST_CATEGORIES = [
  { id: 'GENERAL', label: '이야기' },
  { id: 'MEETUP_FIRST_WEEK', label: '첫 주 만남' },
  { id: 'WARMUP_STUDY', label: '워밍업 스터디' },
]

export const seedCohortPosts = [
  { id: 'p0', author: '아침햇살', hoursAgo: 9, category: 'MEETUP_FIRST_WEEK', reportCount: 0, text: '첫 주 만남 장소는 학생회관 쪽이 어떨까요? 수업 끝나고 바로 갈 수 있어서요.' },
  { id: 'p1', author: '파란펜', hoursAgo: 5, category: 'GENERAL', reportCount: 0, text: '저는 1월 중순에 전역해요. 복학 신청 기간 놓칠까 봐 걱정했는데 브리핑에 날짜가 있어서 다행이네요.' },
  { id: 'p2', author: '귤껍질', hoursAgo: 26, category: 'WARMUP_STUDY', reportCount: 0, text: '자료구조 같이 듣는 분 있으면 2월에 포인터 부분만 같이 복습해요. 온라인으로 주 1번 정도.' },
  { id: 'p3', author: '책갈피', hoursAgo: 70, category: 'GENERAL', reportCount: 2, text: '객체지향 Java로 바뀐 거 저만 몰랐나요… 카드에 있는 순서대로 보는 중입니다.' },
]

// topic: MAJOR_COURSE(과목 질문) 또는 제도 토픽(POLICY_*) — 제도 토픽은 course 없이 올릴 수 있다
export const seedQuestions = [
  {
    id: 'q1', topic: 'MAJOR_COURSE', course: 'ds', hoursAgo: 30, reportCount: 0,
    title: '복학 전에 포인터를 어디까지 봐야 하나요?',
    body: '1학년 때 C를 들었는데 2년 지나서 거의 기억이 없어요. 이중 포인터까지 봐야 할까요?',
    asked: 2, faq: true,
    answers: [
      { by: '직전 학기 수강생', hoursAgo: 28, text: '첫 3주는 단일 포인터랑 구조체 포인터(->)만 쓰여요. 이중 포인터는 트리 삭제할 때 잠깐 나와서 그때 봐도 늦지 않아요.' },
      { by: '복학 선배 · 2026-1 복학', hoursAgo: 20, text: '저도 같은 고민했는데, 카드 1·2번 보고 연결 리스트 직접 한 번 짜 보는 게 제일 도움 됐어요.' },
    ],
  },
  {
    id: 'q2', topic: 'MAJOR_COURSE', course: 'oop', hoursAgo: 50, reportCount: 0,
    title: 'C++만 배웠는데 Java는 뭐부터 보나요?',
    body: '교육과정 바뀐 걸 브리핑 보고 알았어요. 문법 책을 처음부터 봐야 할지 고민입니다.',
    asked: 2, faq: true,
    answers: [
      { by: '직전 학기 수강생', hoursAgo: 46, text: '처음부터 볼 필요는 없어요. 클래스·생성자 문법이 거의 같아서 문자열 비교랑 배열 길이 쓰는 법만 먼저 보면 첫 과제는 할 수 있어요.' },
    ],
  },
  {
    id: 'q3', topic: 'MAJOR_COURSE', course: 'ds', hoursAgo: 8, reportCount: 0,
    title: '실습 환경이 웹으로 바뀌었다는데 집에서도 되나요?',
    body: '개인 노트북에 따로 설치해야 하는지 궁금합니다.',
    asked: 1, faq: false,
    answers: [
      { by: '직전 학기 수강생', hoursAgo: 6, text: '학교 계정으로 로그인하면 집에서도 돼요. 설치는 따로 안 했어요.' },
    ],
  },
  {
    id: 'q4', topic: 'MAJOR_COURSE', course: 'arch', hoursAgo: 52, reportCount: 0,
    title: '디지털논리 기억이 거의 없어요. 어디부터 볼까요?',
    body: '2의 보수부터 다시 봐야 할 것 같은데 순서를 추천해 주세요.',
    asked: 1, faq: false, answers: [],
  },
  {
    id: 'q5', topic: 'MAJOR_COURSE', course: 'algo', hoursAgo: 12, reportCount: 0,
    title: '이산수학 안 들었는데 알고리즘 들어도 될까요?',
    body: '군대 가기 전에 이산수학을 못 들었습니다.',
    asked: 1, faq: false, answers: [],
  },
  {
    id: 'q6', topic: 'POLICY_MILITARY_ELEARNING', hoursAgo: 40, reportCount: 0,
    title: '군 e-러닝 시험이 대면이라던데 훈련이랑 겹치면 어떻게 하나요?',
    body: '다음 학기에 하나 들어 보려는데 시험 방식이 걱정돼요.',
    asked: 1, faq: false,
    answers: [
      { by: '복학 선배 · 2026-1 복학', hoursAgo: 30, text: '저는 수강신청 전에 강의계획서에서 시험 방식부터 확인했어요. 훈련이랑 겹치면 담당 교수님께 미리 메일로 사정을 알렸고, 과목마다 처리가 달라서 학교 공지를 꼭 확인하세요.' },
    ],
  },
  {
    id: 'q7', topic: 'POLICY_EARLY_RETURN_SEASONAL', hoursAgo: 70, reportCount: 0,
    title: '4월 초 전역인데 1학기 복학 가능할까요?',
    body: '말년휴가가 2주 정도 남을 것 같아요.',
    asked: 1, faq: false, answers: [],
  },
]

/** 질문방·기수방에 올릴 수 없는 내용 (기획서 6-2, 8장) */
export const forbiddenRules = [
  { key: 'exam', label: '시험문제·족보', words: ['족보', '기출', '시험문제', '시험 문제', '답안지', '중간고사 문제', '기말고사 문제'] },
  { key: 'prof', label: '교수 평가', words: ['교수 평가', '교수님 별로', '교수 별로', '강의평가', '꿀강', '물강'] },
  { key: 'unit', label: '부대 정보', words: ['부대', '사단', '여단', '대대', '중대', '소대', '연대', '훈련 일정', '경계근무', '위병', '당직'] },
]

export function findForbidden(text) {
  if (!text) return []
  const hits = []
  for (const r of forbiddenRules) {
    const w = r.words.find((x) => text.includes(x))
    if (w) hits.push({ ...r, word: w })
  }
  return hits
}
