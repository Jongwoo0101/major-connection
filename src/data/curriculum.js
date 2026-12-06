// 파일럿 학과 교육과정 (예시)
// 기획서 7-1: 학과 홈페이지에 공개된 교육과정표를 팀이 직접 입력한다. 아래는 형식을 보여 주는 예시 값이다.

export const SCHOOL_DOMAIN = 'tukorea.ac.kr'

export const departments = [
  { id: 'cse', name: '컴퓨터공학과', open: true },
  { id: 'ai', name: '인공지능학과', open: false },
  { id: 'me', name: '기계공학과', open: false },
  { id: 'ee', name: '전자공학과', open: false },
]

/** grade/term = 교육과정상 개설 위치, required = 전공필수 */
export const courses = [
  { id: 'cprog', name: 'C 프로그래밍', grade: 1, term: 1, required: true },
  { id: 'intro', name: '컴퓨터공학개론', grade: 1, term: 1, required: false },
  { id: 'logic', name: '디지털논리', grade: 1, term: 2, required: true },
  { id: 'discrete', name: '이산수학', grade: 1, term: 2, required: true },
  { id: 'python', name: '파이썬 프로그래밍', grade: 1, term: 2, required: false },
  { id: 'ds', name: '자료구조', grade: 2, term: 1, required: true },
  { id: 'oop', name: '객체지향프로그래밍', grade: 2, term: 1, required: true },
  { id: 'web', name: '웹프로그래밍', grade: 2, term: 1, required: false },
  { id: 'arch', name: '컴퓨터구조', grade: 2, term: 2, required: true },
  { id: 'algo', name: '알고리즘', grade: 2, term: 2, required: true },
  { id: 'os', name: '운영체제', grade: 3, term: 1, required: true },
  { id: 'db', name: '데이터베이스', grade: 3, term: 1, required: true },
  { id: 'net', name: '컴퓨터네트워크', grade: 3, term: 2, required: true },
  { id: 'se', name: '소프트웨어공학', grade: 3, term: 2, required: false },
]

export const courseById = Object.fromEntries(courses.map((c) => [c.id, c]))

export function coursesAt({ grade, term }) {
  return courses.filter((c) => c.grade === grade && c.term === term)
}

/** 마친 위치까지 개설된 과목 (체크인에서 '수강한 전공과목' 후보) */
export function coursesUpTo({ grade, term }) {
  const limit = grade * 2 + term
  return courses.filter((c) => c.grade * 2 + c.term <= limit)
}

/**
 * 과목별 "알았어야 할 5가지" 카드
 * 기획서 6-2 화면 2 / 7-1: 직전 학기 수강생 3명 설문 + 공개 강의계획서를 팀이 취합.
 * 자기 말로 쓴 설명만 싣는다(교재·강의자료 복제 금지).
 * week = 4주 복습 순서에서 몇 주차에 보는지
 */
export const bridges = {
  ds: {
    prereq: ['cprog'],
    source: '2026-1 수강생 3명 설문 · 강의계획서',
    checked: '2026-11-20',
    cards: [
      {
        id: 'ds-1', week: 1, title: '포인터',
        from: 'C 프로그래밍',
        why: '연결 리스트와 트리는 노드끼리 주소로 이어진다. 첫 주 실습부터 포인터를 따라가며 그림을 그린다.',
        points: ['변수의 주소(&)와 그 주소가 가리키는 값(*)을 구분한다', '포인터를 함수 인자로 넘겨 원본을 바꾸는 법', 'NULL 포인터를 확인하지 않으면 생기는 오류'],
        check: 'int *p = &a; 다음 줄에서 *p = 3 을 하면 a는 몇이 되는가?',
      },
      {
        id: 'ds-2', week: 1, title: '구조체',
        from: 'C 프로그래밍',
        why: '노드 하나는 "값 + 다음 노드 주소"를 묶은 구조체다. 수업 예제가 전부 구조체로 시작한다.',
        points: ['struct 정의와 typedef로 짧게 부르기', '구조체 포인터에서 -> 연산자 쓰기', '구조체 안에 자기 자신을 가리키는 포인터 두기'],
        check: 'node->next 와 (*node).next 는 같은 뜻인가?',
      },
      {
        id: 'ds-3', week: 2, title: '동적 할당',
        from: 'C 프로그래밍',
        why: '노드를 필요할 때마다 만들고 지운다. 과제 채점에서 메모리 해제 누락을 자주 본다.',
        points: ['malloc으로 만들고 free로 지우는 짝', '할당 실패(NULL) 확인', '이미 지운 메모리를 다시 쓰면 안 되는 이유'],
        check: '리스트 전체를 지울 때 왜 다음 노드 주소를 먼저 저장해 두는가?',
      },
      {
        id: 'ds-4', week: 3, title: '재귀',
        from: 'C 프로그래밍',
        why: '트리 순회와 퀵 정렬을 재귀로 짠다. 중간고사 범위의 절반이 재귀 구조다.',
        points: ['종료 조건이 먼저 오는 이유', '호출이 쌓였다가 풀리는 순서 그려 보기', '반복문으로 바꿀 수 있는 재귀 알아보기'],
        check: '팩토리얼 재귀 함수에서 종료 조건을 빼면 어떻게 되는가?',
      },
      {
        id: 'ds-5', week: 4, title: '파일 분할',
        from: 'C 프로그래밍',
        why: '과제가 헤더(.h)와 구현(.c)을 나눠 제출하는 형태다. 컴파일 오류의 상당수가 여기서 나온다.',
        points: ['헤더에는 선언, .c에는 구현', '#include 가드로 중복 포함 막기', '여러 파일을 함께 컴파일하는 명령'],
        check: '함수 선언만 있고 구현 파일을 빼고 컴파일하면 어떤 오류가 나는가?',
      },
    ],
  },
  oop: {
    prereq: ['cprog', 'python'],
    source: '2026-1 수강생 3명 설문 · 강의계획서',
    checked: '2026-11-20',
    cards: [
      {
        id: 'oop-1', week: 1, title: '함수와 매개변수',
        from: 'C 프로그래밍',
        why: '메서드는 객체에 붙은 함수다. 값 전달과 참조 전달의 차이가 첫 과제에서 바로 나온다.',
        points: ['반환형, 매개변수, 지역 변수의 범위', '값을 복사해 넘길 때와 참조를 넘길 때의 차이', '같은 이름 함수를 매개변수로 구분하기(오버로딩 맛보기)'],
        check: '함수 안에서 매개변수를 바꾸면 호출한 쪽 변수도 바뀌는가?',
      },
      {
        id: 'oop-2', week: 1, title: '배열과 문자열',
        from: 'C 프로그래밍 · 파이썬 프로그래밍',
        why: '2026학년도부터 Java로 수업한다. 배열 길이와 문자열 비교 방식이 C·파이썬과 다르다.',
        points: ['배열 길이를 따로 들고 다니지 않아도 되는 언어의 차이', '문자열을 == 가 아닌 메서드로 비교하는 이유', '인덱스 범위를 벗어났을 때의 오류'],
        check: '두 문자열의 내용이 같은지 확인하려면 무엇을 써야 하는가?',
      },
      {
        id: 'oop-3', week: 2, title: '구조체에서 클래스로',
        from: 'C 프로그래밍',
        why: '"데이터 묶음"이었던 구조체에 동작(메서드)을 붙인 것이 클래스다. 이 연결이 보이면 첫 3주가 쉽다.',
        points: ['필드와 메서드', '생성자에서 처음 값 정하기', '외부에서 필드를 직접 못 바꾸게 막는 이유(캡슐화)'],
        check: '학생 구조체를 클래스로 바꾼다면 어떤 메서드를 붙이겠는가?',
      },
      {
        id: 'oop-4', week: 3, title: '메모리: 스택과 힙',
        from: 'C 프로그래밍',
        why: '객체는 힙에 만들어지고 변수는 그 위치를 가리킨다. 참조 공유 때문에 생기는 버그를 이해하는 바탕이다.',
        points: ['지역 변수는 스택, new로 만든 객체는 힙', '두 변수가 같은 객체를 가리킬 때', '자동으로 메모리를 정리하는 언어와 C의 차이'],
        check: 'b = a; 뒤에 b의 필드를 바꾸면 a도 바뀌는가?',
      },
      {
        id: 'oop-5', week: 4, title: '디버거 쓰기',
        from: '파이썬 프로그래밍',
        why: '과제 규모가 커져 print만으로는 찾기 어렵다. 수업에서 IDE 디버거를 바로 쓴다.',
        points: ['중단점 걸기', '한 줄씩 실행하며 변수 값 보기', '호출 스택으로 어디서 불렸는지 찾기'],
        check: '반복문 5번째에서만 값이 틀린다면 중단점을 어디에 어떻게 걸겠는가?',
      },
    ],
  },
  arch: {
    prereq: ['logic'],
    source: '2026-2 수강생 3명 설문 · 강의계획서',
    checked: '2026-11-20',
    cards: [
      {
        id: 'arch-1', week: 1, title: '2진수와 2의 보수',
        from: '디지털논리',
        why: 'CPU가 음수와 뺄셈을 다루는 방식이다. 명령어 형식 단원에서 계속 나온다.',
        points: ['10진수 ↔ 2진수 ↔ 16진수 바꾸기', '2의 보수로 음수 만들기', '자리 넘침(오버플로) 판단'],
        check: '8비트로 -5를 2의 보수로 쓰면?',
      },
      {
        id: 'arch-2', week: 1, title: '논리 게이트와 불 대수',
        from: '디지털논리',
        why: 'ALU 회로를 읽으려면 게이트 기호와 식을 바로 오갈 수 있어야 한다.',
        points: ['AND, OR, NOT, XOR 진리표', '드모르간 법칙', '식을 간단히 줄이기'],
        check: 'NOT(A AND B)를 OR로 바꾸면?',
      },
      {
        id: 'arch-3', week: 2, title: '조합회로',
        from: '디지털논리',
        why: '데이터 경로 그림은 MUX, 디코더, 가산기의 조합이다.',
        points: ['멀티플렉서가 고르는 원리', '디코더로 주소 고르기', '반가산기와 전가산기'],
        check: '4개 입력 중 하나를 고르는 MUX에는 선택선이 몇 개 필요한가?',
      },
      {
        id: 'arch-4', week: 3, title: '플립플롭과 레지스터',
        from: '디지털논리',
        why: '레지스터와 파이프라인 단계를 이해하는 출발점이다.',
        points: ['D 플립플롭이 값을 기억하는 방식', '여러 비트를 묶은 레지스터', '레지스터 파일 그림 읽기'],
        check: '클록이 들어오지 않으면 D 플립플롭의 출력은 어떻게 되는가?',
      },
      {
        id: 'arch-5', week: 4, title: '클록과 순차회로',
        from: '디지털논리',
        why: '명령어가 몇 클록에 끝나는지, 성능을 어떻게 재는지로 이어진다.',
        points: ['클록 주기와 주파수', '상태가 바뀌는 순서 그리기', '가장 느린 경로가 속도를 정하는 이유'],
        check: '클록 주파수가 2GHz면 한 주기는 몇 나노초인가?',
      },
    ],
  },
  algo: {
    prereq: ['ds', 'discrete'],
    source: '2026-2 수강생 3명 설문 · 강의계획서',
    checked: '2026-11-20',
    cards: [
      {
        id: 'algo-1', week: 1, title: '점근 표기',
        from: '자료구조',
        why: '모든 과제에서 내 풀이의 시간 복잡도를 함께 적어 낸다.',
        points: ['O, Ω, Θ가 뜻하는 것', '반복문 중첩으로 복잡도 세기', '상수와 낮은 차수를 버리는 이유'],
        check: '이중 for문이 각각 n번 돌면 복잡도는?',
      },
      {
        id: 'algo-2', week: 1, title: '재귀와 점화식',
        from: '자료구조 · 이산수학',
        why: '분할 정복 알고리즘의 시간을 점화식으로 세운다.',
        points: ['재귀 함수를 점화식으로 옮기기', 'T(n) = 2T(n/2) + n 풀어 보기', '재귀 트리 그리기'],
        check: '병합 정렬의 점화식은 어떻게 생겼는가?',
      },
      {
        id: 'algo-3', week: 2, title: '수학적 귀납법',
        from: '이산수학',
        why: '알고리즘이 맞다는 것을 보일 때 쓴다. 증명 문제가 과제에 나온다.',
        points: ['기저 단계와 귀납 단계', '반복문 불변식으로 정확성 보이기', '흔한 귀납 실수'],
        check: '1+2+…+n = n(n+1)/2 를 귀납법으로 보일 수 있는가?',
      },
      {
        id: 'algo-4', week: 3, title: '그래프 용어',
        from: '이산수학 · 자료구조',
        why: '후반부 절반이 그래프 알고리즘이다. 용어를 모르면 문제 문장을 못 읽는다.',
        points: ['정점, 간선, 차수, 경로, 사이클', '인접 행렬과 인접 리스트', '방향 그래프와 가중치'],
        check: '정점이 n개인 무방향 완전 그래프의 간선 수는?',
      },
      {
        id: 'algo-5', week: 4, title: '힙과 우선순위 큐',
        from: '자료구조',
        why: '다익스트라와 프림 알고리즘이 힙을 쓴다.',
        points: ['최소 힙의 모양과 규칙', '넣기·빼기가 log n인 이유', '배열로 힙 저장하기'],
        check: '배열 힙에서 i번 노드의 왼쪽 자식 위치는?',
      },
    ],
  },
}

export const allCards = Object.values(bridges).flatMap((b) => b.cards)
export const cardById = Object.fromEntries(
  Object.entries(bridges).flatMap(([courseId, b]) => b.cards.map((c) => [c.id, { ...c, courseId }])),
)
