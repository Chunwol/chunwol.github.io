// 홈 첫 화면의 Gen5W 무선 연결 · HUD · 분할/전체 화면 동작 예시 시뮬레이터
const root = document.getElementById('cockpit')
if (root) {
  const steps = [...root.querySelectorAll('.pipe span')]
  const canvas = document.getElementById('cp-canvas')
  const cpTitle = document.getElementById('cp-title')
  const cpSub = document.getElementById('cp-sub')
  const cpRes = document.getElementById('cp-res')
  const hudIcon = document.getElementById('hud-icon')
  const hudDist = document.getElementById('hud-dist')
  const hudRoad = document.getElementById('hud-road')
  const hudTags = document.getElementById('hud-tags')
  const say = document.getElementById('say')
  const btnConnect = root.querySelector('[data-do="connect"]')
  const btnGuide = root.querySelector('[data-do="guide"]')
  const btnWide = root.querySelector('[data-do="wide"]')
  const btnReset = root.querySelector('[data-do="reset"]')

  let phase = 'idle'
  let wide = false

  const setPipe = (states) => {
    steps.forEach((el, i) => {
      if (states[i]) el.dataset.s = states[i]
      else delete el.dataset.s
    })
  }

  const render = () => {
    canvas.dataset.wide = wide ? '1' : '0'
    cpRes.textContent = phase === 'idle' ? '대기 중' : (wide ? '1920 × 720 전체' : '1280 × 720 분할')
    btnConnect.disabled = phase !== 'idle'
    btnGuide.disabled = phase !== 'connected'
    btnWide.disabled = phase === 'idle'
    btnWide.textContent = wide ? 'INFO 패널 열기 (분할)' : 'INFO 패널 닫기 (전체)'
    btnReset.disabled = phase === 'idle'
  }

  btnConnect.addEventListener('click', () => {
    phase = 'connected'
    setPipe(['on', 'on', 'on', 'active', ''])
    cpTitle.textContent = '무선 CarPlay 연결됨'
    cpSub.textContent = 'iPhone BT 인증 → 5GHz AP → CarPlay 세션 자동 시작 (네이버·카카오·티맵)'
    hudIcon.textContent = '↑'
    hudDist.textContent = '안내 대기'
    hudRoad.textContent = 'CarPlay 지도 앱에서 길안내를 시작하면 표시'
    hudTags.innerHTML = '<i>HUD 소유권: CarPlay 대기</i>'
    say.textContent = '순정 블루투스 연결 뒤 iAP2 인증과 5GHz AP를 거쳐 무선 CarPlay가 켜졌습니다. 이제 길안내 시작을 눌러 보세요.'
    render()
  })

  btnGuide.addEventListener('click', () => {
    phase = 'guiding'
    setPipe(['on', 'on', 'on', 'on', 'active'])
    cpTitle.textContent = '길안내 중 · 지하차도 진입'
    cpSub.textContent = '폰 회전·거리·차선 + 차 안 순정 HAF v4 지도 교차로 채점 결합'
    hudIcon.textContent = '⤓'
    hudDist.textContent = '350 m'
    hudRoad.textContent = '지하차도 진입 · 강남대로'
    hudTags.innerHTML = '<i data-hl="lane">차선 0xF1 (2·3차로 추천)</i><i data-hl="cam">과속 60 km/h</i><i data-hl="pe">터널 PE_00</i>'
    say.textContent = '폰 안내에 차 안 순정 지도(HAF v4)를 대조해 지하차도 아이콘, 추천 차선, 단속 카메라와 터널 신호를 HUD로 보냅니다.'
    render()
  })

  btnWide.addEventListener('click', () => {
    wide = !wide
    say.textContent = wide
      ? '오른쪽 INFO 분할 패널을 닫아 CarPlay 화면을 1920 × 720 전체 폭으로 전환했습니다.'
      : '오른쪽 INFO 분할 패널을 다시 열어 1280 × 720 분할 화면으로 맞췄습니다.'
    render()
  })

  btnReset.addEventListener('click', () => {
    phase = 'idle'
    wide = false
    setPipe(['', '', '', '', ''])
    cpTitle.textContent = '순정 홈 화면'
    cpSub.textContent = '시동 후 블루투스 연결을 기다리는 상태입니다.'
    hudIcon.textContent = '—'
    hudDist.textContent = '순정 계기판'
    hudRoad.textContent = '길안내 없음'
    hudTags.innerHTML = '<i>부트가드 정상</i><i>원본 백업 보존</i>'
    say.textContent = '설명용 시뮬레이터입니다. 버튼을 눌러 무선 CarPlay 연결과 HUD 동작 흐름을 확인해 보세요.'
    render()
  })

  render()
}
