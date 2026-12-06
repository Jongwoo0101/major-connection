// 군 학업 연속성 제도 (명세서 Part 1, 2026년 12월 기준 팀 조사)
// 모든 화면에 "비공식 안내 · 최종 확인은 학과사무실·공식 공지" 푸터를 붙인다.

export const STAGES = [
  { id: 'pre', label: '입대 전', lifecycle: 'PRE_ENLISTMENT' },
  { id: 'serving', label: '복무 중', lifecycle: 'IN_SERVICE' },
  { id: 'leaving', label: '전역 직전', lifecycle: 'PRE_RETURN_4W' },
  { id: 'returned', label: '복학 직후', lifecycle: 'RETURNED_MENTOR' },
]
export const stageOfLifecycle = (lc) => STAGES.find((s) => s.lifecycle === lc)?.id || 'serving'

export const LINKS = {
  mma: { label: '병무청', url: 'https://www.mma.go.kr' },
  mosp: { label: '장병e음', url: 'https://mosp.mnd.go.kr' },
  cb: { label: '학점은행제', url: 'https://www.cb.or.kr' },
  kmooc: { label: 'K-MOOC', url: 'https://www.kmooc.kr' },
  qnet: { label: 'Q-Net', url: 'https://www.q-net.or.kr' },
  kosaf: { label: '한국장학재단', url: 'https://www.kosaf.go.kr' },
  kaistIta: { label: 'KAIST 군 장병 AI·SW 교육', url: 'https://ita.kaist.ac.kr' },
  lawmaking: { label: '국민참여입법센터', url: 'https://opinion.lawmaking.go.kr' },
}

/** 12개 제도 — 생애주기 단계, 핵심, 주의, 공식 링크, 전공이음 연결 축 */
export const programs = [
  {
    id: 'enlist-apply', stage: 'pre', title: '재학생 입영신청 · 입영일자 본인선택', org: '병무청',
    summary: '휴학계만 내서는 입영되지 않아요. 병무청에서 재학생 입영신청을 해야 원하는 때에 입대할 수 있어요.',
    points: ['다음 해 입영일자 본인선택은 매년 7~11월 중 3회', '학기 종강 직후로 맞추면 학업 공백이 줄어요'],
    cautions: ['소집일 60일 이내에 취소하면 2개월 뒤에야 다시 신청할 수 있어요'],
    links: ['mma'], axis: '행정',
  },
  {
    id: 'military-leave', stage: 'pre', title: '군입대 휴학 특례 · 일반휴학 전환', org: '소속 대학 학사팀',
    summary: '군입대 휴학은 입학 첫 학기에도 허용되고, 일반휴학 연한과 재학연한에 들어가지 않아요.',
    points: ['일반휴학 중 입영통지서를 받으면 입대 전에 군휴학으로 전환', '전환한 학기를 일반휴학에서 빼 주는 대학이 많아요'],
    cautions: ['정식 입영통지서가 필요해요 (알림톡 캡처 불가)', '미반납 도서가 있으면 휴학 신청이 막히는 대학이 있어요', '전환하지 않으면 휴학 기간 만료로 제적될 수 있어요'],
    links: [], axis: '체크인',
  },
  {
    id: 'mid-term-enlist', stage: 'pre', title: '학기 중 입대 성적인정 · 등록금 이월', org: '교육부령 · 대학 학칙',
    summary: '수업일수 3/4선(또는 2/3선)이 지나 입대하면 그 학기 성적을 인정받을 수 있어요. 그 전이면 등록금을 이월하거나 돌려받아요.',
    points: ['기준선 이후: 성적인정신청서·조기시험원 제출', '기준선 이전: 복학 학기로 이월 또는 법정 비율 반환'],
    cautions: ['성적을 인정받으면 그 학기 등록금은 소멸해요', '훈련소 귀가조치 시 5~10일 안에 학교에 신고하지 않으면 제적될 수 있어요'],
    links: [], axis: '계산기', simulator: 'enlist',
  },
  {
    id: 'elearning', stage: 'serving', title: '군 e-러닝 원격강좌 학점취득', org: '국방부 · 교육부 · 참여 대학 193곳',
    summary: '복무 중 소속 대학 원격강좌를 듣고 학점을 받아요. 수강료 80%와 시스템 수수료 11,000원을 국방부가 돌려줘요.',
    points: ['신청은 장병e음, 수강은 대학 LMS나 컨소시엄 사이트', '현행 상한: 학기당 6학점, 연 12학점 (대학 학칙이 더 낮을 수 있음)', '1학기분은 6월, 2학기분은 12월에 환급'],
    cautions: ['학기당 8학점·연 16학점 확대는 입법예고 중이에요 (의견수렴 12월 7일 마감). 확정 전이에요', '교양·일반선택 위주라 전공과는 잘 이어지지 않아요', '수업일수 1/4선 이전에 전역하면 수강이 취소돼요', '대면 시험, 철회 불가 과목이 있어요. 강의계획서를 먼저 확인하세요', '2025-2학기 이전 나라사랑포털 성적은 장병e음으로 옮겨지지 않았어요'],
    links: ['mosp', 'lawmaking'], axis: 'K2', simulator: 'elearning',
  },
  {
    id: 'training-credit', stage: 'serving', title: '군 교육훈련 학점인정', org: '국가평생교육진흥원 · 병과학교',
    summary: '병과학교의 평가인정 특기 과정을 수료하면 학점은행제 학점으로 인정받고, 복학 후 소속 대학에 낼 수 있어요.',
    points: ['학점은행 홈페이지에서 내 과정 등재 여부 조회', '학과 심의로 전공 학점이 되는 대학도 있어요'],
    cautions: ['1개 과정이 여러 과목에 매핑되면 1과목만 고를 수 있고 나중에 바꿀 수 없어요. 학과와 먼저 상의하세요'],
    links: ['cb'], axis: '특기 조회', simulator: 'specialty',
  },
  {
    id: 'experience-credit', stage: 'serving', title: '군 복무경험 학점인정', org: '국방부 · 협약 대학',
    summary: '분대장 리더십, 봉사, 인성교육 시간을 대학 교양 학점(보통 1~4학점, P/F)으로 인정받아요.',
    points: ['보통 24~30시간 이상부터 인정', '각 군 참모총장 명의 군 경력증명서(활동 시간 기재)가 필요'],
    cautions: ['현역만 해당 (사회복무요원 등 제외)', '복무 중에 인사담당자에게 기록 등재를 요청해 두세요', '첫 복학 학기에만 신청받는 대학이 있어요'],
    links: [], axis: '체크리스트',
  },
  {
    id: 'kmooc', stage: 'serving', title: 'K-MOOC · 학점은행제 · 독학학위제', org: '교육부 · 국가평생교육진흥원',
    summary: '대학 강의를 무료로 들을 수 있어요. 선수과목 복습용으로 특히 좋아요.',
    points: ['전공 기초 강좌가 많아요', '학점은행제 평가인정 무료 강좌도 있어요 (출석 80%, 60점 이상)'],
    cautions: ['휴학 중 이수분은 학점으로 인정하지 않는 대학이 많아요. 학점용과 복습용을 구분하세요'],
    links: ['kmooc', 'cb'], axis: 'K1',
  },
  {
    id: 'ebook', stage: 'serving', title: '맞춤형 e북 지원', org: '국방부 (장병e음)',
    summary: '전자책 구독·구매와 종이책(전공교재 포함) 구매 비용의 80%를 지원해요. 연 64,000원, 복무 중 최대 128,000원.',
    points: ['장병e음 → 교육 → 맞춤형 e북 지원에서 약관 동의 후 제휴처에서 결제', '제휴처: 교보문고, 밀리의서재, 알라딘, 예스24, 윌라', '산 책은 전역 후에도 계속 볼 수 있어요'],
    cautions: ['2026년 사용 기간은 11월 30일까지였어요 (예산 소진 시 조기 마감)', '남은 한도는 다음 해로 넘어가지 않아요', '예전 병 자기개발비(연 12만 원)는 2026년부터 이 제도로 바뀌었어요'],
    links: ['mosp'], axis: 'K1',
  },
  {
    id: 'ai-sw', stage: 'serving', title: '군 장병 AI·SW 교육 · 해커톤', org: '과기정통부 · 국방부',
    summary: '설치 없이 웹에서 코딩 실습을 하는 무료 교육이에요. 사지방에서도 할 수 있어요.',
    points: ['파이썬, 데이터 분석, AI, 웹 프로그래밍', '수료증, 군장병 공개SW 해커톤 참가 기회'],
    cautions: ['연초(2~3월)에 일찍 마감되는 기수가 많아요'],
    links: ['kaistIta'], axis: 'K1',
  },
  {
    id: 'license', stage: 'serving', title: '국가기술자격 · 군 경력 · 어학시험 할인', org: '국방부 · Q-Net · 시험기관',
    summary: '국방부 위탁 종목은 응시료가 무료예요. 주특기 복무기간은 산업기사·기사 응시 경력으로 인정돼요.',
    points: ['어학시험 군인 할인 (TOEIC·TEPS 등)', '만 34세 이하 청년은 일반 국가기술자격 응시료 50% 감면 (연 3회)'],
    cautions: ['병적증명서를 뗄 때 주특기코드·주특기명·부여기간 기재를 꼭 요청하세요', '시험 당일 군 신분증이나 휴가증이 필요해요'],
    links: ['qnet'], axis: '특기 조회', simulator: 'specialty',
  },
  {
    id: 'loan-library', stage: 'serving', title: '학자금대출 이자면제 · 도서관 교외접속', org: '한국장학재단 · 대학 도서관',
    summary: '복무 중에는 학자금대출 이자가 0%예요(자동). 많은 대학 도서관이 휴학생에게도 논문·전자책 원격접속을 열어 줘요.',
    points: ['병무청 정보로 자동 처리', 'RISS, DBpia 같은 학술 DB를 집처럼 쓸 수 있어요'],
    cautions: ['반영까지 1~2개월 걸릴 수 있어요', '원금 상환 의무와 12월 채무자신고(취업후상환)는 그대로예요', '입대 전 연체분은 면제되지 않아요'],
    links: ['kosaf'], axis: 'K1',
  },
  {
    id: 'return-path', stage: 'returned', title: '조기복학 · 계절학기 · 경과조치 · 학생예비군 · 튜터링', org: '소속 대학 · 예비군중대 · CTL',
    summary: '잔여휴가로 1/4선 전에 수업에 들어가면 그 학기에 복학할 수 있어요. 복학 첫 달 행정을 놓치지 마세요.',
    points: ['조기복학 서류: 복학신청서, 전역(예정)증명서, 부대장 취학승인서', '복학 전 계절학기로 선수과목 보충 (허용 대학 확인)', '교육과정이 바뀌었으면 신구대비표로 대체과목 확인', '학생예비군 전입신고하면 훈련이 연 8시간으로 줄어요', 'CTL 복학생 튜터링'],
    cautions: ['학생예비군 편성은 1~2주 뒤 다시 확인하세요', '군에서 딴 학점은 기한 안에 따로 인정 신청해야 하는 대학이 많아요'],
    links: [], axis: 'K2 · K3', simulator: 'early',
  },
]
export const programById = Object.fromEntries(programs.map((p) => [p.id, p]))

/** 4단계 체크리스트 23개 (입대 전 6 · 복무 중 8 · 전역 직전 4 · 복학 직후 5) */
export const checklist = [
  { id: 'c-pre-1', stage: 'pre', title: '병무청 재학생 입영신청', note: '휴학계만으로는 입영되지 않아요', link: 'mma', program: 'enlist-apply' },
  { id: 'c-pre-2', stage: 'pre', title: '군입대 휴학 신청 또는 일반휴학 → 군휴학 전환', note: '정식 입영통지서 필요 · 미전환 시 제적 위험', critical: true, program: 'military-leave' },
  { id: 'c-pre-3', stage: 'pre', title: '학기 중 입대면 성적인정 기준선 확인', note: '3/4선 또는 2/3선 · 계산기로 확인', simulator: 'enlist', program: 'mid-term-enlist' },
  { id: 'c-pre-4', stage: 'pre', title: '등록금 이월·반환 방법을 학사팀에 확인', note: '국가장학금 환수 여부도 함께' },
  { id: 'c-pre-5', stage: 'pre', title: '학자금대출 연체 정리', note: '입대 전 연체분은 이자면제 대상이 아니에요', link: 'kosaf' },
  { id: 'c-pre-6', stage: 'pre', title: '도서관 휴학생 교외접속 권한 확인, 빌린 책 반납', note: '신청이 필요한 대학도 있어요' },

  { id: 'c-srv-1', stage: 'serving', title: '장병e음 가입, 군 e-러닝 수강신청', note: '신청 시즌은 보통 2월·8월', link: 'mosp', program: 'elearning' },
  { id: 'c-srv-2', stage: 'serving', title: '수강 전 강의계획서에서 대면시험·철회 마감 확인', note: '훈련 일정과 겹치는지도' },
  { id: 'c-srv-3', stage: 'serving', title: '맞춤형 e북으로 선수과목 교재 사기', note: '80% 지원, 연 64,000원 · 11월 30일 소멸', link: 'mosp', program: 'ebook' },
  { id: 'c-srv-4', stage: 'serving', title: '분대장·봉사·인성교육 시간 기록 요청', note: '군 복무경험 학점에 필요 · 인사담당자에게', critical: true, program: 'experience-credit' },
  { id: 'c-srv-5', stage: 'serving', title: '병과학교 과정 학점은행 등재 확인', note: '증명서 출력 전 학과와 매핑 과목 상의', link: 'cb', program: 'training-credit' },
  { id: 'c-srv-6', stage: 'serving', title: '군 장병 AI·SW 교육 모집 확인', note: '연초에 일찍 마감돼요', link: 'kaistIta', program: 'ai-sw' },
  { id: 'c-srv-7', stage: 'serving', title: '국방부 위탁 자격시험·어학시험 군 할인 활용', link: 'qnet', program: 'license' },
  { id: 'c-srv-8', stage: 'serving', title: '학자금 이자면제 반영 확인, 12월 채무자신고', note: '취업후상환 대출은 12월 1~31일 신고', link: 'kosaf', program: 'loan-library' },

  { id: 'c-lv-1', stage: 'leaving', title: '장병e음 성적표 PDF 저장', note: '전역 후 접속이 막힐 수 있어요', critical: true, link: 'mosp' },
  { id: 'c-lv-2', stage: 'leaving', title: '군 경력증명서·병적증명서 발급 요청', note: '활동 시간, 주특기코드·기간 기재 요청' },
  { id: 'c-lv-3', stage: 'leaving', title: '잔여휴가 조기복학 가능 여부 확인', note: '부대장 취학승인서 준비', simulator: 'early', program: 'return-path' },
  { id: 'c-lv-4', stage: 'leaving', title: '복학 신청, 국가장학금 1차 신청 기간 확인', note: '복학 예정이면 직전 학기 1차 신청', link: 'kosaf' },

  { id: 'c-ret-1', stage: 'returned', title: '학생예비군 전입신고', note: '1~2주 뒤 편성 완료 다시 확인', critical: true },
  { id: 'c-ret-2', stage: 'returned', title: '군에서 딴 학점 인정 신청', note: '자동 등재가 아니면 기한 안에 신청' },
  { id: 'c-ret-3', stage: 'returned', title: '군 복무경험 학점인정 신청', note: '첫 복학 학기에만 받는 대학이 있어요', program: 'experience-credit' },
  { id: 'c-ret-4', stage: 'returned', title: '교육과정 경과조치·신구대비표 확인', note: '폐지된 필수과목의 대체과목', program: 'return-path' },
  { id: 'c-ret-5', stage: 'returned', title: 'CTL 복학생 튜터링 신청', note: '전공과목 튜터링, 기초학력 진단' },
]

/** 우리 대학 정책 프로필 — 예시 값. 운영자 콘솔에서 바꿀 수 있다. (명세 2.5 UniversityPolicyProfile) */
export const examplePolicyProfile = {
  universityId: 'univ_example_pilot',
  universityName: '파일럿 대상 본교 (예시 프로필)',
  lastVerifiedAt: '2026-12-06',
  officialHubUrls: {
    academicAffairs: 'https://www.example.ac.kr/academic/notice',
    militaryElearningNotice: 'https://www.example.ac.kr/elearning/military',
    libraryOffCampusAccess: 'https://lib.example.ac.kr/guide/leave-of-absence',
    ctlTutoring: 'https://ctl.example.ac.kr/tutoring',
  },
  leaveAndGradeRules: {
    enlistmentGradeThreshold: '3/4',
    tuitionCarryoverRule: 'FULL_BEFORE_THRESHOLD',
    returnHomeReportDays: 7,
    generalToMilitaryNonCounted: true,
  },
  militaryElearning: {
    participates: true,
    platform: 'JANGBYEONG_EUM',
    lmsName: '본교 e-Class (장병e음 신청)',
    tuitionPerCreditKrw: 80000,
    systemFeeKrw: 11000,
    semesterCreditCap: 6,
    totalServiceCreditCap: 12,
    countsInGpa: false,
    hasMajorCourses: false,
    retakeGeneralCourseAllowed: false,
    postReturnApplyRequired: true,
    dischargeCutoffRule: '수업일수 1/4선 이전 전역(소집해제) 시 신청 불가',
    examRiskWarning: '수강신청 전 강의계획서에서 비대면 시험 여부와 철회 마감일을 반드시 확인하세요.',
  },
  otherCreditPaths: {
    militaryTrainingCreditAllowed: true,
    militaryTrainingCanBeMajor: false,
    militaryExperienceCreditAllowed: true,
    militaryExperienceFirstReturnOnly: true,
    kmoocLeaveCreditAllowed: false,
    seasonalTermPreReturnAllowed: true,
  },
  libraryOffCampusForLeaveStudents: 'AUTO_ALLOWED',
}

/** 정책 프로필 유효성 검사 — 오류 메시지 배열 (비어 있으면 통과) */
export function validatePolicyProfile(p) {
  const errs = []
  const need = (cond, msg) => { if (!cond) errs.push(msg) }
  need(p && typeof p === 'object', '객체가 아니에요')
  if (!p || typeof p !== 'object') return errs
  need(typeof p.universityName === 'string' && p.universityName, 'universityName이 필요해요')
  need(/^\d{4}-\d{2}-\d{2}$/.test(p.lastVerifiedAt || ''), 'lastVerifiedAt은 YYYY-MM-DD 형식이에요')
  const r = p.leaveAndGradeRules || {}
  need(['3/4', '2/3'].includes(r.enlistmentGradeThreshold), "enlistmentGradeThreshold는 '3/4' 또는 '2/3'")
  need(['FULL_BEFORE_THRESHOLD', 'FULL_BEFORE_TERM_END', 'STATUTORY_REFUND_ONLY'].includes(r.tuitionCarryoverRule), 'tuitionCarryoverRule 값이 올바르지 않아요')
  need(Number.isInteger(r.returnHomeReportDays) && r.returnHomeReportDays > 0, 'returnHomeReportDays는 양의 정수')
  const e = p.militaryElearning || {}
  for (const k of ['tuitionPerCreditKrw', 'systemFeeKrw', 'semesterCreditCap', 'totalServiceCreditCap']) {
    need(typeof e[k] === 'number' && e[k] >= 0, `militaryElearning.${k}는 0 이상의 숫자`)
  }
  need(typeof e.countsInGpa === 'boolean' || e.countsInGpa === 'COURSE_DEPENDENT', 'countsInGpa는 true/false/COURSE_DEPENDENT')
  need(['AUTO_ALLOWED', 'APPLY_REQUIRED', 'RESTRICTED'].includes(p.libraryOffCampusForLeaveStudents), 'libraryOffCampusForLeaveStudents 값이 올바르지 않아요')
  return errs
}

/** 병과·특기 → 학점·자격 로컬 조회 (예시 매핑. 검색어는 저장·전송하지 않는다) */
export const specialties = [
  { id: 'sp-1', branch: '육군', keywords: ['통신', '정보통신', '무선', '유선', '네트워크'], name: '정보통신 계열 특기', school: '육군정보통신학교', qnet: ['정보통신', '전기·전자'] },
  { id: 'sp-2', branch: '육군', keywords: ['전산', '정보체계', '정보보호', '사이버', '프로그래밍'], name: '전산·정보체계 계열 특기', school: '육군정보통신학교', qnet: ['정보통신'] },
  { id: 'sp-3', branch: '육군', keywords: ['공병', '건설', '토목', '중장비', '굴착기'], name: '공병 계열 특기', school: '육군공병학교', qnet: ['건설', '기계(건설기계)'] },
  { id: 'sp-4', branch: '육군', keywords: ['정비', '차량', '기계', '전차', '장갑차'], name: '기계·차량 정비 계열 특기', school: '육군기계화학교 · 육군종합군수학교', qnet: ['기계', '자동차'] },
  { id: 'sp-5', branch: '육군', keywords: ['보급', '수송', '탄약', '군수'], name: '군수·보급 계열 특기', school: '육군종합군수학교', qnet: ['경영·회계·사무', '운전·운송'] },
  { id: 'sp-6', branch: '공통', keywords: ['의무', '간호', '응급', '위생'], name: '의무 계열 특기', school: '국군의무학교', qnet: ['보건·의료'] },
  { id: 'sp-7', branch: '공통', keywords: ['조리', '취사', '급양'], name: '조리 계열 특기', school: '병과학교 확인 필요', qnet: ['음식 서비스'] },
  { id: 'sp-8', branch: '공통', keywords: ['행정', '인사', '서무', '회계'], name: '행정 계열 특기', school: '병과학교 확인 필요', qnet: ['경영·회계·사무'] },
  { id: 'sp-9', branch: '공군', keywords: ['항공', '정비', '기체', '엔진', '전자'], name: '항공 정비 계열 특기', school: '공군 군수1·2학교', qnet: ['기계(항공)', '전기·전자'] },
  { id: 'sp-10', branch: '공통', keywords: ['전기', '발전', '전력'], name: '전기 계열 특기', school: '병과학교 확인 필요', qnet: ['전기·전자'] },
]
export function searchSpecialties(q) {
  const s = (q || '').trim()
  if (!s) return []
  return specialties.filter((x) => x.name.includes(s) || x.keywords.some((k) => k.includes(s) || s.includes(k)))
}
export const RECORD_REQUEST_TEXT = '병적증명서 발급 시 주특기코드, 주특기명, 주특기부여기간(군 기술경력)을 함께 기재해 주세요.'

/** 질문방 제도 토픽 (명세 F2-4) */
export const POLICY_TOPICS = [
  { id: 'POLICY_MILITARY_ELEARNING', label: '군e러닝·장병e음' },
  { id: 'POLICY_CURRICULUM_TRANSITION', label: '경과조치·대체과목' },
  { id: 'POLICY_EARLY_RETURN_SEASONAL', label: '조기복학·계절학기' },
  { id: 'POLICY_TRAINING_EXPERIENCE_CREDIT', label: '교육훈련·복무경험 학점' },
]
export const topicLabel = (id) => POLICY_TOPICS.find((t) => t.id === id)?.label

/** 맞춤형 e북 지원 기간 상태 (2026년 기준: 2월 2일 ~ 11월 30일) */
export function ebookWindow(now) {
  const y = now.getFullYear()
  const start = new Date(y, 1, 2)
  const end = new Date(y, 10, 30, 23, 59, 59)
  if (now < start) return { state: 'before', label: `${y}년 공고 대기`, days: null }
  if (now > end) return { state: 'after', label: `${y}년 지원 종료 · 다음 공고 대기`, days: null }
  const days = Math.ceil((end - now) / 86400000)
  return { state: 'open', label: `${y}년 지원 중 · 11월 30일까지`, days, urgent: now.getMonth() === 10 }
}

/** 카드별 합법·무료 학습자원 (명세 F1-4) */
export function legalResources(courseName, prereqName, policy) {
  return [
    { type: 'MND_EBOOK_TEXTBOOK', title: `${prereqName} 교재를 맞춤형 e북 지원으로`, url: LINKS.mosp.url, costTag: '80% 지원 · 연 64,000원', note: '장병e음 → 교육 → 맞춤형 e북 지원' },
    { type: 'K_MOOC', title: `K-MOOC에서 '${prereqName}' 무료 강의 찾기`, url: LINKS.kmooc.url, costTag: '무료', note: '휴학 중 이수분은 학점으로 인정되지 않을 수 있어요. 복습용으로 쓰세요' },
    { type: 'MND_AI_SW', title: '설치 없이 웹에서 코딩 실습 (군 장병 AI·SW 교육)', url: LINKS.kaistIta.url, costTag: '무료', note: '사지방에서도 가능 · 연초 모집' },
    { type: 'UNIV_LIBRARY_DB', title: '학교 도서관 전자책·논문 원격접속', url: policy?.officialHubUrls?.libraryOffCampusAccess || '#', costTag: '휴학생 이용', note: policy?.libraryOffCampusForLeaveStudents === 'APPLY_REQUIRED' ? '휴학 중 별도 신청 필요' : '본교 이용 조건 확인' },
  ]
}
