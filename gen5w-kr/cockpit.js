// Gen5W KR: borderless-to-scrolled header, 2.5D cockpit hero parallax, and real head-unit workbench

const header = document.querySelector('.top')
if (header) {
  const syncHeader = () => {
    header.dataset.scrolled = window.scrollY > 24 ? '1' : '0'
  }
  syncHeader()
  window.addEventListener('scroll', syncHeader, { passive: true })
}

// 2.5D multi-plane parallax (strictly disabled on reduced-motion or coarse pointers)
const stage = document.getElementById('hero-stage')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = window.matchMedia('(pointer: fine)')

if (stage && !reducedMotion.matches) {
  let targetX = 0
  let targetY = 0
  let currentX = 0
  let currentY = 0
  let scrollY = 0
  let rafId = 0

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

  const tick = () => {
    rafId = 0
    if (reducedMotion.matches) {
      stage.style.setProperty('--px', '0px')
      stage.style.setProperty('--py', '0px')
      stage.style.setProperty('--sy', '0px')
      return
    }
    currentX += (targetX - currentX) * 0.12
    currentY += (targetY - currentY) * 0.12
    stage.style.setProperty('--px', `${currentX.toFixed(2)}px`)
    stage.style.setProperty('--py', `${currentY.toFixed(2)}px`)
    stage.style.setProperty('--sy', `${scrollY.toFixed(1)}px`)
    if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(tick)
  }

  const onScroll = () => {
    const limit = Math.max(stage.offsetHeight, 600)
    scrollY = clamp(window.scrollY, 0, limit)
    schedule()
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  if (finePointer.matches) {
    window.addEventListener('pointermove', (e) => {
      const rect = stage.getBoundingClientRect()
      if (rect.bottom < 0) return
      const nx = ((e.clientX / window.innerWidth) - 0.5) * 2
      const ny = ((e.clientY / Math.max(rect.height, 1)) - 0.5) * 2
      targetX = clamp(nx * 18, -18, 18)
      targetY = clamp(ny * 10, -10, 10)
      schedule()
    }, { passive: true })

    window.addEventListener('pointerleave', () => {
      targetX = 0
      targetY = 0
      schedule()
    }, { passive: true })
  }
}

// Interactive Head-Unit & HUD Telemetry Workbench (segmented control + real screenshots)
const workbench = document.getElementById('workbench')
if (workbench) {
  const MODES = {
    wireless: {
      img: 'img/01-info.jpg',
      alt: 'Gen5W KR 정보 화면. 무선 호스트 실행 중, CarPlay 무선 중계 활성, 차 Wi-Fi, 재시작 보호 정상 상태가 표시된다',
      captionTitle: '차 안 관리 앱: 정보 탭',
      captionMeta: 'BTCM -> iAP2 -> 5GHz AP',
      glyph: '<path d="M6 13c5.5-5 14.5-5 20 0M10 17.5c3.3-3 8.7-3 12 0M16 22v.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
      headline: '무선 호스트 실행 중',
      sub: '순정 블루투스 연결 뒤 5GHz AP로 자동 전환',
      path: 'BT -> iAP2 (comp 4) -> 5GHz AP',
      hudBus: 'HUD 소유권 대기 (부트가드 정상)',
      verify: '실차 확인 (2020 코나 HEV)',
      verifyTone: 'accent',
      say: '별도 무선 동글 없이 차량 내부의 순정 블루투스와 5GHz AP 브로커로 iPhone CarPlay를 자동 연결합니다. 유선 케이블을 꽂으면 즉시 순정 유선으로 돌아갑니다.'
    },
    hud: {
      img: 'img/03-switches-hud.jpg',
      alt: 'Gen5W KR 켜기/끄기 화면의 HUD 섹션. CarPlay/AA HUD 연동, 지도 매칭 갈래길/차선 보강, 순정 내비 유휴 차선 패스스루 스위치가 표시된다',
      captionTitle: '차 안 관리 앱: HUD 및 순정 지도 보강',
      captionMeta: '0xF1 · 0xF2 · PE_00',
      glyph: '<path d="M16 26V8m0 0-6 6m6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
      headline: '350 m · 지하차도 진입',
      sub: '네이버·카카오·티맵 + 차 안 HAF v4 지도 교차로 90% 매칭',
      path: 'iAP2 0x78~0x7A + HAF v4 (5Hz GPS)',
      hudBus: '차선 0xF1 · 회전 0xF2 · 터널 PE_00',
      verify: '3사 HUD 실차 확인 · 부가 항목 일부 확인',
      verifyTone: 'accent',
      say: '폰 길안내에 차 안 순정 HAF v4 지도를 대조해 지하차도 아이콘, 추천 차선 화살표(0xF1), 단속 카메라와 터널(PE_00) 신호를 계기판과 HUD로 보냅니다.'
    },
    display: {
      img: 'img/02-switches-carplay.jpg',
      alt: 'Gen5W KR 켜기/끄기 화면. 무선 CarPlay/AA, 시동 안내창 자동 닫기, CarPlay 동의 팝업 자동 닫기, 블루링크 월간 안내 숨기기 스위치가 표시된다',
      captionTitle: '차 안 관리 앱: 무선 및 CarPlay 편의 설정',
      captionMeta: 'AirPlay viewAreas 동적 전환',
      glyph: '<rect x="4" y="8" width="24" height="16" rx="2.5" stroke="currentColor" stroke-width="2.2"/><path d="M20 8v16" stroke="currentColor" stroke-width="2" stroke-dasharray="2.5 2.5"/>',
      headline: '1920 × 720 전체 화면 협상',
      sub: '오른쪽 INFO 패널 개폐에 맞춰 CarPlay 폭 자동 전환',
      path: 'AirPlay viewAreas + 네이티브 크롭 동기화',
      hudBus: '시동 안내창 · 동의 팝업 · 블루링크 자동 정리',
      verify: '편의 스위치 실차 확인 · 동적 화면 시험 중',
      verifyTone: 'amber',
      say: '10.25인치 와이드 화면에서 INFO 분할 패널을 닫으면 1920 × 720 전체 화면, 열면 1280 × 720 분할 화면으로 세션을 끊지 않고 전환합니다.'
    },
    diag: {
      img: 'img/04-log.jpg',
      alt: 'Gen5W KR 기록 탭. core, wireless, bridge 출처별 동작 로그가 한국어 상태와 함께 표시된다',
      captionTitle: '차 안 관리 앱: 기록 및 진단 로그',
      captionMeta: 'MAPMATCH · HUD owner 실시간 확인',
      glyph: '<path d="M7 10h18M7 16h12M7 22h15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
      headline: '원본 보존 · 한국어 진단 로그',
      sub: 'MAC·VIN·비밀번호 자동 제외 후 USB 저장',
      path: 'GEN5W-DRIVELOG (32 MB 순환)',
      hudBus: '부트가드 감시 + 순정 원본 /data 백업',
      verify: '진단 저장 확인 · 제거/비상 복구 실차 전',
      verifyTone: 'amber',
      say: '연결 과정과 HAF 지도 교차로 매칭 결과를 한국어 설명과 원문으로 확인합니다. USB에 빈 파일 GEN5W-LOG-OFF를 두면 주행 로그 기록을 끌 수 있습니다.'
    }
  }

  const tabs = [...workbench.querySelectorAll('[role="tab"]')]
  const img = document.getElementById('wb-img')
  const capTitle = document.getElementById('wb-cap-title')
  const capMeta = document.getElementById('wb-cap-meta')
  const glyph = document.getElementById('wb-glyph')
  const headline = document.getElementById('wb-headline')
  const sub = document.getElementById('wb-sub')
  const pathVal = document.getElementById('wb-path')
  const resVal = document.getElementById('wb-res')
  const busVal = document.getElementById('wb-bus')
  const verifyVal = document.getElementById('wb-verify')
  const say = document.getElementById('wb-say')
  const wideToggle = document.getElementById('wb-wide')

  let currentMode = 'wireless'

  const renderResolution = () => {
    const isWide = wideToggle ? wideToggle.checked : true
    if (resVal) {
      resVal.textContent = isWide ? '1920 × 720 전체 (INFO 닫힘)' : '1280 × 720 분할 (INFO 640 px)'
    }
    if (currentMode === 'display' && headline) {
      headline.textContent = isWide ? '1920 × 720 전체 화면 협상' : '1280 × 720 분할 화면 유지'
    }
  }

  const selectMode = (key) => {
    const data = MODES[key]
    if (!data) return
    currentMode = key
    for (const tab of tabs) {
      const active = tab.dataset.mode === key
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.tabIndex = active ? 0 : -1
    }
    if (img) {
      img.src = data.img
      img.alt = data.alt
    }
    if (capTitle) capTitle.textContent = data.captionTitle
    if (capMeta) capMeta.textContent = data.captionMeta
    if (glyph) glyph.innerHTML = data.glyph
    if (headline) headline.textContent = data.headline
    if (sub) sub.textContent = data.sub
    if (pathVal) pathVal.textContent = data.path
    if (busVal) busVal.textContent = data.hudBus
    if (verifyVal) {
      verifyVal.textContent = data.verify
      verifyVal.className = data.verifyTone
    }
    if (say) say.textContent = data.say
    renderResolution()
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectMode(tab.dataset.mode))
    tab.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(tab)
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        const next = tabs[(idx + 1) % tabs.length]
        next.focus()
        selectMode(next.dataset.mode)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length]
        prev.focus()
        selectMode(prev.dataset.mode)
      }
    })
  }

  if (wideToggle) {
    wideToggle.addEventListener('change', renderResolution)
  }

  selectMode('wireless')
}
