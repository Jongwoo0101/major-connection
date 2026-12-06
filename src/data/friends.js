// 사람 탭(친구) 시연 데이터. 친구에게는 학과, 복학 학기, 복습 진도만 보인다.
// 입대일·전역일·부대 정보는 친구에게도 보이지 않는다.

export const seedFriends = [
  { id: 'f1', nickname: '귤껍질', code: 'SOL-7Q2M', dept: 'cse', returnSem: { year: 2027, term: 1 }, progress: { ds: 3, oop: 1 }, hoursAgo: 3 },
  { id: 'f2', nickname: '파란펜', code: 'SOL-3HXA', dept: 'cse', returnSem: { year: 2027, term: 1 }, progress: { ds: 5, oop: 4 }, hoursAgo: 20 },
  { id: 'f3', nickname: '밤하늘', code: 'SOL-9B1K', dept: 'cse', returnSem: { year: 2027, term: 2 }, progress: { arch: 2, algo: 0 }, hoursAgo: 52 },
]

export const seedRequests = [
  { id: 'r1', nickname: '책갈피', code: 'SOL-5TRE', dept: 'cse', returnSem: { year: 2027, term: 1 }, progress: { ds: 1, oop: 2 }, hoursAgo: 6 },
]

/** 친구 코드로 찾을 수 있는 사람들 (시연용) */
export const directory = [
  { id: 'd1', nickname: '초록불', code: 'SOL-4K8P', dept: 'cse', returnSem: { year: 2027, term: 1 }, progress: { ds: 2, oop: 0 } },
  { id: 'd2', nickname: '연필깎이', code: 'SOL-2WQZ', dept: 'cse', returnSem: { year: 2028, term: 1 }, progress: {} },
  { id: 'd3', nickname: '고구마', code: 'SOL-8NMD', dept: 'cse', returnSem: { year: 2027, term: 1 }, progress: { ds: 4, oop: 3 } },
]

export const seedCheers = [
  { id: 'ch1', from: '귤껍질', text: '포인터 카드 같이 끝내자!', hoursAgo: 2 },
  { id: 'ch2', from: '파란펜', text: '첫 주 만남에서 보자', hoursAgo: 30 },
]

export const CHEER_PRESETS = ['같이 복학 화이팅', '오늘 카드 하나 어때?', '질문 답해 줘서 고마워', '첫 주 만남에서 보자']

export function makeFriendCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `SOL-${s}`
}
