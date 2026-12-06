import { reactive } from 'vue'

// 알림(얼럿)은 되돌릴 수 없는 동작에만 쓴다. 나머지 피드백은 화면 안의 짧은 안내(토스트)로.
export const dialog = reactive({ open: false, title: '', message: '', confirm: '확인', destructive: false, resolve: null })

export function confirmDialog({ title, message = '', confirm = '확인', destructive = false }) {
  return new Promise((resolve) => {
    Object.assign(dialog, { open: true, title, message, confirm, destructive, resolve })
  })
}
export function closeDialog(result) {
  dialog.open = false
  dialog.resolve?.(result)
  dialog.resolve = null
}

export const toast = reactive({ text: '', key: 0 })
let timer = null
export function showToast(text) {
  toast.text = text
  toast.key++
  clearTimeout(timer)
  timer = setTimeout(() => { toast.text = '' }, 2400)
}
