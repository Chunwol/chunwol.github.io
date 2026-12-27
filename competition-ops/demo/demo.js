const initialState = () => ({
  tab: 'participant',
  participant: {
    m1Signed: true,
    m2Signed: false,
    teamSubmitted: false,
    hasSignatureInk: false,
    signatureUrl: '',
  },
  judge: {
    activeIdx: 0,
    teams: [
      {
        code: 'T-101', name: '해달랩', title: '캠퍼스 빈자리 레이더',
        repo: 'https://github.com/example/campus-radar',
        summary: '실습실 좌석 점유 상태와 수업 시간표를 연동해 층별 빈 좌석을 안내합니다.',
        recheck: false, status: 'submitted',
        scores: { c1: 28, c2: 37, c3: 27 }, overall: '도입 시 바로 쓸 수 있을 만큼 흐름이 단단합니다.',
      },
      {
        code: 'T-102', name: '청록', title: '셔틀 나우',
        repo: 'https://github.com/example/shuttle-now',
        summary: '정류장 QR 대기 인원과 배차 간격을 결합해 다음 셔틀 탑승 가능 여부를 알려 줍니다.',
        recheck: true, status: 'submitted',
        scores: { c1: 26, c2: 33, c3: 25 }, overall: '제출물 수정본(슬라이드 2장 보강)을 확인했습니다.',
      },
      {
        code: 'T-103', name: '아틀라스', title: '장비콕 QR',
        repo: 'https://github.com/example/gear-qr',
        summary: '학과 기자재 대여와 반납 상태를 스티커 QR 한 번으로 관리하는 웹 서비스입니다.',
        recheck: false, status: 'draft',
        scores: { c1: 24, c2: 31, c3: 24 }, overall: '',
      },
    ],
  },
  operator: {
    aiStatus: 'pending',
    logs: [
      '14:12 박서진 주임 · 정산 대상 팀(해달랩) 1인 상금 분배 확인',
      '13:58 Claude Desktop (김도연) · publish_stage_results 승인 요청 등록',
      '11:20 김도연 조교 · 참가 모집 단계 A4 서약서 좌표(p1 58.8%, 80.2%) 저장',
    ],
  },
  settlement: {
    m1RevealSec: 0,
    m2Manual: false,
    settled: false,
    purged: false,
    logs: [
      '14:05 정산 대상 동기화 · 대상 해달랩 2,000,000원 (1인 1,000,000원)',
    ],
  },
})

let state = initialState()
const tabs = [...document.querySelectorAll('[data-tab]')]
const panes = {
  participant: document.getElementById('pane-participant'),
  judge: document.getElementById('pane-judge'),
  operator: document.getElementById('pane-operator'),
  settlement: document.getElementById('pane-settlement'),
}

const showTab = (name, pushHash = true) => {
  state.tab = panes[name] ? name : 'participant'
  for (const key in panes) panes[key].hidden = key !== state.tab
  for (const btn of tabs) {
    if (btn.dataset.tab === state.tab) btn.setAttribute('aria-current', 'page')
    else btn.removeAttribute('aria-current')
  }
  if (pushHash && location.hash !== `#${state.tab}`) history.replaceState(null, '', `#${state.tab}`)
}
for (const btn of tabs) btn.addEventListener('click', () => showTab(btn.dataset.tab))

// 1. 참가자 전자서명
const canvas = document.getElementById('sig-canvas')
const ctx = canvas.getContext('2d')
let drawing = false

const resetCanvas = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#0f172a'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}
resetCanvas()

const pos = (e) => {
  const r = canvas.getBoundingClientRect()
  return [((e.clientX - r.left) * canvas.width) / r.width, ((e.clientY - r.top) * canvas.height) / r.height]
}
canvas.addEventListener('pointerdown', (e) => {
  drawing = true
  const [x, y] = pos(e)
  ctx.beginPath()
  ctx.moveTo(x, y)
  state.participant.hasSignatureInk = true
})
canvas.addEventListener('pointermove', (e) => {
  if (!drawing) return
  const [x, y] = pos(e)
  ctx.lineTo(x, y)
  ctx.stroke()
})
const endDraw = () => {
  if (!drawing) return
  drawing = false
  state.participant.signatureUrl = canvas.toDataURL('image/png')
  renderParticipant()
}
addEventListener('pointerup', endDraw)

document.getElementById('p-sig-sample').addEventListener('click', () => {
  resetCanvas()
  ctx.beginPath()
  ctx.moveTo(68, 92)
  ctx.bezierCurveTo(105, 36, 138, 114, 182, 68)
  ctx.bezierCurveTo(212, 42, 232, 108, 286, 72)
  ctx.bezierCurveTo(324, 48, 364, 96, 426, 62)
  ctx.stroke()
  state.participant.hasSignatureInk = true
  state.participant.signatureUrl = canvas.toDataURL('image/png')
  document.getElementById('p-sign-msg').textContent = ''
  renderParticipant()
})
document.getElementById('p-sig-clear').addEventListener('click', () => {
  resetCanvas()
  state.participant.hasSignatureInk = false
  state.participant.signatureUrl = ''
  renderParticipant()
})
document.getElementById('p-toggle-m2').addEventListener('click', () => {
  state.participant.m2Signed = !state.participant.m2Signed
  state.participant.teamSubmitted = false
  document.getElementById('p-team-msg').textContent = ''
  renderParticipant()
})
document.getElementById('p-submit-team').addEventListener('click', () => {
  state.participant.teamSubmitted = true
  document.getElementById('p-team-msg').textContent = '팀 신청서를 접수했습니다. 내 서류함과 접수증을 확인해 주세요.'
  renderParticipant()
})
document.getElementById('p-sign-btn').addEventListener('click', () => {
  const msg = document.getElementById('p-sign-msg')
  if (!state.participant.hasSignatureInk) { msg.textContent = '먼저 서명 칸에 손글씨 서명을 그려 주세요.'; return }
  if (!document.getElementById('p-confirm-doc').checked) { msg.textContent = '원본 A4 서약서 확인 체크박스를 선택해 주세요.'; return }
  state.participant.m1Signed = true
  msg.textContent = 'A4 서약서 PDF(서명 좌표 p1 합성)를 내 서류함에 저장했습니다.'
  renderParticipant()
})

function renderParticipant() {
  const p = state.participant
  const done = (p.m1Signed ? 1 : 0) + (p.m2Signed ? 1 : 0)
  const gate = document.getElementById('p-gate-pill')
  gate.textContent = `팀원 서명 ${done} / 2 완료`
  gate.className = `pill ${done === 2 ? 'live' : 'warn'}`
  document.getElementById('p-members').innerHTML = `
    <li><span><strong>윤하늘</strong> (조장 · 컴퓨터공학과)</span><span class="pill ${p.m1Signed ? 'live' : 'warn'}">${p.m1Signed ? '서명 완료' : '서명 필요'}</span></li>
    <li><span><strong>오민준</strong> (팀원 · 컴퓨터공학과)</span><span class="pill ${p.m2Signed ? 'live' : 'warn'}">${p.m2Signed ? '서명 완료' : '서명 대기'}</span></li>`
  document.getElementById('p-leader-box').textContent = done === 2
    ? (p.teamSubmitted ? '접수 완료: 예선 단계가 열리면 팀 제출물이 활성화됩니다.' : '팀원 전원이 서명했습니다. 이제 조장이 팀 최종 신청을 제출할 수 있습니다.')
    : '팀원 전원의 서약서 서명이 끝나기 전에는 조장 신청 버튼이 잠겨 있습니다.'
  document.getElementById('p-submit-team').disabled = done < 2 || p.teamSubmitted
  const img = document.getElementById('p-sig-preview')
  const empty = document.getElementById('p-sig-empty')
  img.hidden = !p.signatureUrl
  empty.hidden = !!p.signatureUrl
  if (p.signatureUrl) img.src = p.signatureUrl
}

// 2. 심사위원 채점표
const criteriaDef = [
  { id: 'c1', label: '문제 정의와 현장 적합성', max: 30, desc: '실제 학부·캠퍼스 불편을 명확히 해결하는지 평가합니다.' },
  { id: 'c2', label: '구현 완성도와 안정성', max: 40, desc: '데이터 구조, 예외 처리, 배포 가능성을 확인합니다.' },
  { id: 'c3', label: '사용성과 발표 전달력', max: 30, desc: '초기 사용자도 막힘 없이 쓸 수 있는지 살펴봅니다.' },
]

function renderJudge() {
  const j = state.judge
  const team = j.teams[j.activeIdx]
  const doneCount = j.teams.filter((t) => t.status === 'submitted').length
  document.getElementById('j-progress').textContent = `${j.teams.length}팀 중 ${doneCount}팀 채점`
  const list = document.getElementById('j-team-list')
  list.innerHTML = ''
  j.teams.forEach((t, idx) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-selected', String(idx === j.activeIdx))
    b.textContent = `${t.name} (${t.status === 'submitted' ? (t.recheck ? '재확인' : '완료') : '대기'})`
    b.addEventListener('click', () => { j.activeIdx = idx; document.getElementById('j-msg').textContent = ''; renderJudge() })
    list.append(b)
  })
  document.getElementById('j-recheck').hidden = !team.recheck
  document.getElementById('j-team-title').textContent = `${team.name} — ${team.title}`
  document.getElementById('j-team-code').textContent = team.code
  document.getElementById('j-submission').innerHTML = `
    <div><dt>작품명</dt><dd>${team.title}</dd></div>
    <div><dt>저장소 링크</dt><dd><a href="${team.repo}" target="_blank" rel="noopener">${team.repo}</a></dd></div>
    <div><dt>핵심 요약</dt><dd>${team.summary}</dd></div>`
  const box = document.getElementById('j-criteria')
  box.innerHTML = ''
  const updateTotal = () => {
    const sum = criteriaDef.reduce((acc, c) => acc + (Number(team.scores[c.id]) || 0), 0)
    document.getElementById('j-total').textContent = `${sum} / 100점`
  }
  for (const c of criteriaDef) {
    const row = document.createElement('div')
    row.className = 'crit-row'
    const label = document.createElement('label')
    label.textContent = `${c.label} (${c.max}점 만점)`
    const input = document.createElement('input')
    input.type = 'number'; input.min = '0'; input.max = String(c.max); input.value = String(team.scores[c.id])
    input.addEventListener('input', () => {
      team.scores[c.id] = Math.max(0, Math.min(c.max, Number(input.value) || 0))
      updateTotal()
    })
    const p = document.createElement('p')
    p.textContent = c.desc
    row.append(label, input, p)
    box.append(row)
  }
  const ov = document.getElementById('j-overall')
  ov.value = team.overall
  ov.oninput = () => { team.overall = ov.value }
  updateTotal()
}

document.getElementById('j-draft').addEventListener('click', () => {
  document.getElementById('j-msg').textContent = '심사표를 임시저장했습니다.'
})
document.getElementById('j-submit').addEventListener('click', () => {
  const t = state.judge.teams[state.judge.activeIdx]
  t.status = 'submitted'
  t.recheck = false
  document.getElementById('j-msg').textContent = `${t.name} 점수를 최종 제출했습니다.`
  renderJudge()
})
document.getElementById('j-next').addEventListener('click', () => {
  state.judge.activeIdx = (state.judge.activeIdx + 1) % state.judge.teams.length
  document.getElementById('j-msg').textContent = ''
  renderJudge()
})

// 3. 운영자 양식 & AI 승인
const renderOperator = () => {
  const box = document.getElementById('op-preview')
  const items = []
  if (document.getElementById('op-f-team').checked) items.push(['작품 요약 및 GitHub 링크', '팀 단위 제출 · 매직바이트 검증 파일 포함'])
  if (document.getElementById('op-f-pdf').checked) items.push(['참가 서약서 A4 전자서명', '개인 단위 · 팀원 전원 서명 시 신청 열림'])
  if (document.getElementById('op-f-rrn').checked) items.push(['주민등록번호 · 계좌 사본', 'AES-256-GCM 암호화 · 정산 담당 60초 열람'])
  box.innerHTML = items.length
    ? items.map(([k, v]) => `<div class="preview-item"><strong>${k}</strong><span class="pill">${v}</span></div>`).join('')
    : '<p class="muted">표시할 항목을 하나 이상 선택하세요.</p>'

  const badge = document.getElementById('op-ai-badge')
  const st = state.operator.aiStatus
  badge.textContent = st === 'pending' ? '승인 대기 1건' : st === 'approved' ? '실행 완료' : '거절됨'
  badge.className = `pill ${st === 'pending' ? 'warn' : st === 'approved' ? 'live' : 'danger'}`
  document.getElementById('op-ai-approve').disabled = st !== 'pending'
  document.getElementById('op-ai-reject').disabled = st !== 'pending'
  document.getElementById('op-logs').innerHTML = state.operator.logs.map((l) => `<li>${l}</li>`).join('')
}
for (const id of ['op-f-team', 'op-f-pdf', 'op-f-rrn']) document.getElementById(id).addEventListener('change', renderOperator)
document.getElementById('op-clone').addEventListener('click', () => {
  document.getElementById('op-msg').textContent = '2027년 새 대회로 단계 4개, 양식 버전, A4 PDF 서명 좌표까지 복제했습니다(시뮬레이션).'
})
document.getElementById('op-export').addEventListener('click', () => {
  document.getElementById('op-msg').textContent = '팀별 폴더(서명 PDF + 제출 파일) ZIP과 정산 제외 CSV 구조를 생성했습니다(시뮬레이션).'
})
document.getElementById('op-ai-approve').addEventListener('click', () => {
  state.operator.aiStatus = 'approved'
  state.operator.logs.unshift('방금 김도연 조교 · MCP 요청 승인 및 합격 메일 4건 큐 등록')
  renderOperator()
})
document.getElementById('op-ai-reject').addEventListener('click', () => {
  state.operator.aiStatus = 'rejected'
  state.operator.logs.unshift('방금 김도연 조교 · MCP 요청 거절 (공개 보류)')
  renderOperator()
})

// 4. 정산 60초 열람 & 파기
let revealTimer = 0
const renderSettlement = () => {
  const s = state.settlement
  const statusPill = document.getElementById('s-status-pill')
  statusPill.textContent = s.purged ? '민감 서류 파기됨' : s.settled ? '정산 완료 (수정 잠김)' : '서류 확인 가능'
  statusPill.className = `pill ${s.purged ? 'danger' : s.settled ? 'live' : ''}`

  const m1Text = s.purged ? '파기 완료 (복호화 불가)' : s.m1RevealSec > 0 ? `010101-3000018 · 가온 110-2026-000101 (${s.m1RevealSec}초 남음)` : '010101-3****** · 계좌 암호화 보관'
  document.getElementById('s-members').innerHTML = `
    <div class="m-card">
      <div class="top-row"><strong>윤하늘 (조장 · 1,000,000원)</strong><span class="pill ${s.purged ? 'danger' : 'live'}">${s.purged ? '파기됨' : '서류 완료'}</span></div>
      <div class="secret-row"><span>${m1Text}</span><button type="button" id="s-reveal-btn" ${s.purged ? 'disabled' : ''}>${s.m1RevealSec > 0 ? '열람 중' : '60초 열람'}</button></div>
    </div>
    <div class="m-card">
      <div class="top-row"><strong>오민준 (팀원 · 1,000,000원)</strong><span class="pill ${s.m2Manual ? 'live' : 'warn'}">${s.m2Manual ? '직접 수령 확인' : '미제출'}</span></div>
      <div class="row-actions"><button type="button" id="s-manual-btn" ${s.purged || s.settled ? 'disabled' : ''}>${s.m2Manual ? '직접 수령 취소' : '직접 수령으로 표시'}</button></div>
    </div>`

  document.getElementById('s-reveal-btn')?.addEventListener('click', () => {
    if (s.purged || s.m1RevealSec > 0) return
    s.m1RevealSec = 60
    s.logs.unshift('방금 박서진 주임 · 윤하늘 주민등록번호·계좌 60초 임시 열람 (감사 로그 기록)')
    renderSettlement()
    clearInterval(revealTimer)
    revealTimer = setInterval(() => {
      s.m1RevealSec = Math.max(0, s.m1RevealSec - 1)
      if (s.m1RevealSec === 0) clearInterval(revealTimer)
      renderSettlement()
    }, 1000)
  })
  document.getElementById('s-manual-btn')?.addEventListener('click', () => {
    s.m2Manual = !s.m2Manual
    s.logs.unshift(`방금 박서진 주임 · 오민준 ${s.m2Manual ? '현장 직접 수령 기록' : '직접 수령 취소'}`)
    renderSettlement()
  })

  document.getElementById('s-complete').disabled = s.purged || s.settled || !s.m2Manual
  document.getElementById('s-purge').disabled = s.purged
  document.getElementById('s-logs').innerHTML = s.logs.map((l) => `<li>${l}</li>`).join('')
}

document.getElementById('s-complete').addEventListener('click', () => {
  state.settlement.settled = true
  state.settlement.logs.unshift('방금 박서진 주임 · 정산 완료 처리 (서류 수정 잠김 · 30일 뒤 자동 파기 예약)')
  renderSettlement()
})
document.getElementById('s-purge').addEventListener('click', () => {
  clearInterval(revealTimer)
  state.settlement.purged = true
  state.settlement.m1RevealSec = 0
  state.settlement.logs.unshift('방금 박서진 주임 · 민감 서류 즉시 파기 실행 (암호문 및 통장 사본 삭제)')
  renderSettlement()
})

document.getElementById('reset-demo').addEventListener('click', () => {
  clearInterval(revealTimer)
  const keepTab = state.tab
  state = initialState()
  resetCanvas()
  showTab(keepTab, false)
  renderParticipant(); renderJudge(); renderOperator(); renderSettlement()
})

showTab(location.hash.slice(1) || 'participant', false)
renderParticipant(); renderJudge(); renderOperator(); renderSettlement()
