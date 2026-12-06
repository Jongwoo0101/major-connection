// 릴리스 계층 (명세 2.1)
// P0 파일럿 코어는 항상 켜져 있다. P1 학업제도 브릿지는 기본 켜짐, P2 확장은 기본 꺼짐.
// .env 에서 VITE_ENABLE_POLICY_BRIDGE=false 로 두면 학업제도 탭과 카드별 학습자원이 사라진다.
const env = import.meta.env || {}
export const ENABLE_CORE_PILOT = true
export const ENABLE_POLICY_BRIDGE = env.VITE_ENABLE_POLICY_BRIDGE !== 'false'
export const ENABLE_EXPANSION = env.VITE_ENABLE_EXPANSION === 'true'
