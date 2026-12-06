// 학기별 변경 브리핑 (예시)
// 기획서 6-2 화면 2 / 7-1: 학과 공지와 교육과정표 전후 비교를 팀이 읽고 학기당 한 장으로 요약.
// 항목당 한 줄 + 공식 공지 링크 + 확인일. 최종 확인은 학과사무실.

export const TYPES = {
  new: { label: '신설', cls: 'tag-new' },
  gone: { label: '폐지', cls: 'tag-gone' },
  change: { label: '변경', cls: 'tag-change' },
  date: { label: '일정', cls: 'tag-date' },
}

export const briefings = [
  {
    sem: { year: 2025, term: 2 },
    items: [
      { id: 'b252-1', type: 'change', area: '수업 도구', text: '과제 제출이 학과 자체 사이트에서 학교 LMS로 옮겨졌다', source: '학과 공지', url: '#', checked: '2026-11-18' },
      { id: 'b252-2', type: 'change', area: '과목', text: '웹프로그래밍 실습 언어가 PHP에서 JavaScript로 바뀌었다', source: '2025-2 강의계획서', url: '#', checked: '2026-11-18' },
    ],
  },
  {
    sem: { year: 2026, term: 1 },
    items: [
      { id: 'b261-1', type: 'change', area: '과목', text: '객체지향프로그래밍 수업 언어가 C++에서 Java로 바뀌었다', source: '2026학년도 교육과정표', url: '#', checked: '2026-11-18', relates: ['oop'] },
      { id: 'b261-2', type: 'gone', area: '과목', text: '컴퓨터공학개론이 폐지되고 컴퓨팅사고로 대체되었다', detail: '이미 이수했다면 대체 과목으로 인정된다.', source: '2026학년도 교육과정표', url: '#', checked: '2026-11-18' },
      { id: 'b261-3', type: 'new', area: '과목', text: '2학년 1학기에 오픈소스SW실습(전공선택)이 새로 열렸다', source: '2026학년도 교육과정표', url: '#', checked: '2026-11-18' },
      { id: 'b261-4', type: 'change', area: '졸업요건', text: '캡스톤디자인이 2026학번부터 필수가 되었다. 이전 학번은 그대로 선택이다', source: '학과 공지', url: '#', checked: '2026-11-18' },
    ],
  },
  {
    sem: { year: 2026, term: 2 },
    items: [
      { id: 'b262-1', type: 'change', area: '수업 도구', text: '자료구조 실습 환경이 개인 PC 설치에서 웹 기반 실습실로 바뀌었다', source: '2026-2 강의계획서', url: '#', checked: '2026-11-20', relates: ['ds'] },
      { id: 'b262-2', type: 'change', area: '과목', text: '알고리즘 과제가 매주 1문제에서 격주 2문제로 바뀌었다', source: '수강생 설문', url: '#', checked: '2026-11-20', relates: ['algo'] },
    ],
  },
  {
    sem: { year: 2027, term: 1 },
    items: [
      { id: 'b271-1', type: 'date', area: '학사 일정', text: '2027학년도 1학기 복학 신청은 1월 4일부터 1월 15일까지다', source: '학사 공지', url: '#', checked: '2026-12-01' },
      { id: 'b271-2', type: 'date', area: '학사 일정', text: '수강신청은 2월 9일부터 2월 11일까지다. 복학생은 첫날 신청할 수 있다', source: '학사 공지', url: '#', checked: '2026-12-01' },
    ],
  },
]
