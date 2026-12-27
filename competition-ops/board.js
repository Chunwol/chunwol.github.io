// 첫 화면의 대회 운영 보드: 20개 참가 팀이 접수·서명 → 심사 → 상금 서류 수집 → 전시·파기를 거치는 모습을 설명한다.
(() => {
  const lab = document.getElementById('lab'), say = document.getElementById('say'), box = document.getElementById('teams')
  if (!lab || !say || !box) return
  const COUNT = 20, LATE_SIGN = 7, RECHECK = 12
  const keys = Object.fromEntries([...document.querySelectorAll('[data-do]')].map((b) => [b.dataset.do, b]))
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const teams = Array.from({ length: COUNT }, (_, i) => {
    const node = document.createElement('i')
    node.textContent = `${i + 1}팀`
    box.append(node)
    return node
  })

  let run = 0
  const paint = (states, step = 0.03) => {
    teams.forEach((node, i) => {
      node.style.setProperty('--wait', still ? '0s' : `${(i % 5) * step + Math.floor(i / 5) * step * 2.5}s`)
      node.dataset.s = typeof states === 'function' ? states(i) : states
    })
  }
  const enable = (...names) => {
    for (const n in keys) keys[n].disabled = !names.includes(n)
  }
  const later = (ms, fn) => {
    const id = run
    if (still) { fn(); return }
    setTimeout(() => id === run && fn(), ms)
  }

  const acts = {
    apply() {
      paint((i) => (i === LATE_SIGN ? 'busy' : 'on'), 0.035)
      enable('judge', 'reset')
      say.textContent = '19팀이 팀원 전원 A4 전자서명과 참가 신청을 마쳤습니다. 8팀은 마지막 팀원 서약 서명을 기다리고 있습니다.'
      later(1350, () => {
        paint('on', 0.02)
        say.textContent = '8팀도 팀원 서명이 끝나 20팀 모두 예선 제출 단계로 열렸습니다.'
      })
    },
    judge() {
      paint((i) => (i === RECHECK ? 'fault' : i < 12 ? 'exam' : 'busy'), 0.025)
      enable('reset')
      say.textContent = '심사위원 4명이 모바일·PC 채점표로 채점 중입니다. 13팀은 제출물을 고쳐 재확인 경고가 떴습니다.'
      later(1600, () => {
        paint((i) => (i < 12 || i === RECHECK ? 'on' : 'off'), 0.03)
        enable('award', 'reset')
        say.textContent = '13팀 재채점을 끝냈습니다. 상위 12팀(대상·최우수·우수)에 수상 서류 단계를 열었습니다.'
      })
    },
    award() {
      paint((i) => (i < 12 ? (i < 10 ? 'on' : 'busy') : 'off'), 0.03)
      enable('reset')
      say.textContent = '수상 12팀의 주민등록번호와 계좌 사본을 AES-256-GCM으로 암호화해 받습니다. 정산 담당자만 60초씩 열람합니다.'
      later(1500, () => {
        paint((i) => (i < 12 ? 'exam' : 'off'), 0.025)
        enable('publish', 'reset')
        say.textContent = '12팀 모두 상금 1/N 계산과 정산 확인이 끝났습니다. 보관 만료일이 자동 예약됐습니다.'
      })
    },
    publish() {
      paint((i) => (i < 12 ? 'on' : 'off'), 0.025)
      enable('reset')
      say.textContent = '수상작 12편을 공개 전시실에 올리고, 정산이 끝난 민감 서류는 자동 파기 대상으로 잠갔습니다.'
    },
    reset() {
      paint('off', 0.015)
      enable('apply')
      say.textContent = '대회 개설을 마쳤습니다. 참가 접수·서명 버튼을 눌러 흐름을 확인해 보세요.'
    },
  }

  const start = (name) => {
    const spot = box.getBoundingClientRect()
    window.ripple?.(spot.left + spot.width / 2, spot.bottom)
    run++
    acts[name]?.()
  }

  acts.reset()
  for (const n in keys) keys[n].addEventListener('click', () => start(n))
  setTimeout(() => run || start('apply'), 1050)
})()
