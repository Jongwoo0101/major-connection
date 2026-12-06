// 받침에 따라 조사를 고른다. 숫자로 끝나면 읽는 소리 기준.
const DIGIT_JONG = { 0: 21, 1: 8, 2: 0, 3: 16, 4: 0, 5: 0, 6: 1, 7: 8, 8: 8, 9: 0 } // 받침 번호 (0 = 없음, 8 = ㄹ)

function jong(word) {
  const ch = word.trim().slice(-1)
  if (/[0-9]/.test(ch)) return DIGIT_JONG[ch]
  const c = ch.charCodeAt(0)
  if (c < 0xac00 || c > 0xd7a3) return 0
  return (c - 0xac00) % 28
}

export const eul = (w) => w + (jong(w) ? '을' : '를')
export const ro = (w) => { const j = jong(w); return w + (j && j !== 8 ? '으로' : '로') }
