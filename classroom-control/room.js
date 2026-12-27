(() => {
  const lab = document.getElementById('lab')
  const say = document.getElementById('say')
  const box = document.getElementById('seats')
  if (!lab || !say || !box) return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const BROKEN = 12
  const keys = Object.fromEntries([...lab.querySelectorAll('[data-do]')].map((b) => [b.dataset.do, b]))
  const seats = Array.from({ length: 40 }, (_, i) => {
    const s = document.createElement('i')
    s.textContent = String(i + 1)
    box.append(s)
    return s
  })

  let run = 0
  const paint = (state, step) => {
    const delayStep = reduceMotion ? 0 : step
    seats.forEach((s, i) => {
      s.style.setProperty('--wait', `${(i % 10) * delayStep + Math.floor(i / 10) * delayStep * 4}s`)
      s.dataset.s = i + 1 === BROKEN && state !== 'off' ? 'fault' : state
    })
  }
  const setActive = (activeName) => {
    for (const n in keys) {
      const isCurrent = n === activeName
      keys[n].dataset.active = isCurrent ? 'true' : 'false'
      keys[n].setAttribute('aria-pressed', String(isCurrent))
    }
  }
  const enable = (...names) => {
    for (const n in keys) keys[n].disabled = !names.includes(n)
  }
  const later = (ms, fn) => {
    const id = run
    setTimeout(() => id === run && fn(), reduceMotion ? 0 : ms)
  }

  const acts = {
    on() {
      lab.classList.add('is-on')
      setActive('on')
      paint('on', 0.04)
      enable('off')
      say.textContent = '40대에 켜기 신호를 보냈습니다.'
      later(1300, () => {
        enable('install', 'exam', 'off')
        say.textContent = '39대가 켜졌습니다. 12번은 응답이 없어 확인이 필요합니다.'
      })
    },
    install() {
      setActive('install')
      paint('busy', 0.02)
      enable('off')
      say.textContent = '켜진 39대에 VS Code를 설치하고 있습니다.'
      later(1700, () => {
        paint('on', 0.05)
        say.textContent = '설치한 뒤 다시 확인하고 있습니다.'
      })
      later(3200, () => {
        setActive('on')
        enable('install', 'exam', 'off')
        say.textContent = '39대 모두 설치를 확인했습니다. 12번은 고친 뒤 다시 하면 됩니다.'
      })
    },
    exam() {
      setActive('exam')
      paint('exam', 0.03)
      enable('on', 'off')
      keys.on.textContent = '시험 끝내기'
      say.textContent = '시험을 시작했습니다. 39대에서 인터넷과 USB, AI 사용을 막았습니다.'
    },
    off() {
      lab.classList.remove('is-on')
      setActive('off')
      paint('off', 0.03)
      enable('on')
      say.textContent = '모두 껐습니다. 수고하셨습니다.'
    },
  }

  const start = (name) => {
    const ending = name === 'on' && keys.on.textContent === '시험 끝내기'
    run++
    keys.on.textContent = '전체 켜기'
    if (!ending) return acts[name]()
    setActive('on')
    paint('on', 0.03)
    enable('install', 'exam', 'off')
    say.textContent = '시험을 끝내고 차단을 모두 풀었습니다.'
  }

  paint('off', 0)
  setActive('')
  enable('on')
  for (const n in keys) keys[n].addEventListener('click', () => start(n))

  // Respect prefers-reduced-motion before auto-starting the seat animation.
  if (!reduceMotion) {
    setTimeout(() => run || start('on'), 1100)
  }
})()
