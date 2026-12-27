// 첫 화면의 대회 단계 미리보기: 접수·A4 서명, 심사, 60초 정산, 수상작 전시, AI 승인을 직접 눌러 확인한다.
(() => {
  const box = document.getElementById('stage-box'), say = document.getElementById('say'), nextBtn = document.getElementById('stage-next')
  const tabs = [...document.querySelectorAll('.stage-bar [data-stage]')]
  if (!box || !say || !tabs.length) return

  const order = ['apply', 'judge', 'award', 'showcase', 'ai']
  const state = { current: 'apply', m2Signed: false, recheck: false, revealed: false, aiApproved: false, userInteracted: false }

  const views = {
    apply() {
      const m2Badge = state.m2Signed ? '<span class="stage-badge on">A4 서명 완료</span>' : '<span class="stage-badge busy">서명 대기</span>'
      const gateBadge = state.m2Signed ? '<span class="stage-badge on">2 / 2 완료 · 신청 가능</span>' : '<span class="stage-badge busy">팀원 서명 1 / 2</span>'
      box.innerHTML = `
        <div class="stage-head"><strong>해달랩 · T001 참가 모집</strong>${gateBadge}</div>
        <div class="stage-rows">
          <div class="stage-row"><span><b>윤하늘</b> (조장 · 참가자_윤리서약서_A4.pdf)</span><span class="stage-badge on">A4 서명 완료</span></div>
          <div class="stage-row"><span><b>오민준</b> (팀원 · 1쪽 좌표 58.8%, 80.2%)</span>${m2Badge}</div>
        </div>
        <div class="stage-foot">
          <small>${state.m2Signed ? '팀원 전원 서명이 끝나 조장 신청 버튼이 열렸습니다.' : '팀원이 모두 서명하기 전에는 팀 제출이 잠겨 있습니다.'}</small>
          <button type="button" class="${state.m2Signed ? '' : 'main'}" data-act="toggle-sign">${state.m2Signed ? '서명 대기 상태로 돌리기' : '오민준 서명 완료 확인'}</button>
        </div>`
      say.textContent = '기존 A4 PDF 서약서에 좌표를 찍어 두면 팀원 전원이 브라우저에서 서명한 뒤 신청을 마칩니다.'
    },
    judge() {
      box.innerHTML = `
        <div class="stage-head"><strong>예선 심사 · 해달랩 (2인 평가 평균)</strong><span class="stage-badge">92.5 / 100점</span></div>
        ${state.recheck ? '<div class="stage-alert" role="alert">점수를 제출한 뒤에 팀이 제출물을 바꿨습니다. 변경 내용을 확인하고 다시 제출해 주세요.</div>' : ''}
        <div class="stage-rows">
          <div class="stage-row"><span>문제 정의와 현장 적합성 (배점 30)</span><strong>28점</strong></div>
          <div class="stage-row"><span>구현 완성도와 안정성 (배점 40)</span><strong>37점</strong></div>
          <div class="stage-row"><span>사용성과 발표 전달력 (배점 30)</span><strong>27점</strong></div>
        </div>
        <div class="stage-foot">
          <small>외부 심사위원은 초대 링크로 들어와 배정된 팀만 보고 채점합니다.</small>
          <button type="button" class="${state.recheck ? '' : 'main'}" data-act="toggle-recheck">${state.recheck ? '재확인 경고 끄기' : '팀 수정 제출 시 재확인 보기'}</button>
        </div>`
      say.textContent = '심사위원은 모바일·PC 채점표로 평가하고, 제출물이 바뀌면 자동으로 재확인 경고를 받습니다.'
    },
    award() {
      const rrn = state.revealed ? '010101-3000018 · 가온은행 110-2026-000101' : '010101-3****** · AES-256-GCM 암호화됨'
      const badge = state.revealed ? '<span class="stage-badge on">60초 열람 중 · 로그 기록됨</span>' : '<span class="stage-badge">정산 담당 전용 권한</span>'
      box.innerHTML = `
        <div class="stage-head"><strong>상금 정산 · 대상 해달랩 (1인 1,000,000원)</strong>${badge}</div>
        <div class="stage-rows">
          <div class="stage-row"><span>윤하늘 (조장)</span><code>${rrn}</code></div>
          <div class="stage-row"><span>오민준 (팀원)</span><span class="stage-badge on">현장 직접 수령 확인</span></div>
        </div>
        <div class="stage-foot">
          <small>2020년 10월 이후 발급 번호 확인 안내 · 정산 완료 후 30일 자동 파기</small>
          <button type="button" class="${state.revealed ? '' : 'main'}" data-act="toggle-reveal">${state.revealed ? '다시 가리기' : '60초 열람 눌러 보기'}</button>
        </div>`
      say.textContent = '대회를 여는 운영자와 정산 담당 계정을 분리해, 사유를 남긴 정산 담당만 60초 동안 복호화해 봅니다.'
    },
    showcase() {
      box.innerHTML = `
        <div class="stage-head"><strong>수상작 전시 · 캠퍼스 빈자리 레이더</strong><span class="stage-badge on">대상 · 공개 중</span></div>
        <div class="stage-rows">
          <div class="stage-row"><span>실습실 좌석 점유 상태와 수업 시간표를 연동한 층별 빈자리 안내 서비스</span></div>
          <div class="stage-row"><span>공개 동의 상태</span><span class="stage-badge on">팀원 2명 전원 동의 완료</span></div>
          <div class="stage-row"><span>등록된 기술 · 링크</span><code>Next.js · PostgreSQL · GitHub</code></div>
        </div>
        <div class="stage-foot">
          <small>수상 팀이 작성한 소개글에 팀원 전원이 동의해야 운영자 검수 후 공개됩니다.</small>
          <a class="more" style="margin:0;min-height:36px" href="https://umc.kro.kr/showcase" target="_blank" rel="noopener">예시 전시실 ↗</a>
        </div>`
      say.textContent = '대회가 끝나도 수상작의 요약, 시연 영상, GitHub 링크를 연도별 전시실에 남겨 다음 학기 참고 자료로 씁니다.'
    },
    ai() {
      const badge = state.aiApproved ? '<span class="stage-badge on">승인 후 실행 완료</span>' : '<span class="stage-badge busy">운영자 승인 대기</span>'
      box.innerHTML = `
        <div class="stage-head"><strong>Claude · 예선 결과 공개 &amp; 메일 초안</strong>${badge}</div>
        <div class="stage-rows">
          <div class="stage-row"><span>대상 단계</span><span>2026 가온 소프트웨어 경진대회 · 예선</span></div>
          <div class="stage-row"><span>결과 상태 변경</span><span>미공개 → <b>대상·최우수·우수 3팀 공개</b></span></div>
          <div class="stage-row"><span>참가자 안내 메일</span><span>${state.aiApproved ? '메일 큐 4건 적재 완료' : '승인 시 팀원 4명에게 발송'}</span></div>
        </div>
        <div class="stage-foot">
          <small>AI는 초안만 올리며 주민등록번호·계좌 사본에는 접근하지 못합니다.</small>
          <button type="button" class="${state.aiApproved ? '' : 'main'}" data-act="toggle-ai">${state.aiApproved ? '대기 상태로 돌리기' : '승인하고 바로 실행'}</button>
        </div>`
      say.textContent = 'OAuth 2.1로 연결한 Claude·Codex가 초안을 만들면, 운영자가 변경 내역을 보고 승인 버튼을 눌러야 적용됩니다.'
    },
  }

  const render = () => {
    for (const tab of tabs) tab.setAttribute('aria-selected', String(tab.dataset.stage === state.current))
    views[state.current]()
  }

  const selectStage = (name, fromUser = false) => {
    if (fromUser) state.userInteracted = true
    state.current = name
    const rect = box.getBoundingClientRect()
    window.ripple?.(rect.left + rect.width / 2, rect.bottom)
    render()
  }

  for (const tab of tabs) tab.addEventListener('click', () => selectStage(tab.dataset.stage, true))

  box.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]')
    if (!btn) return
    state.userInteracted = true
    if (btn.dataset.act === 'toggle-sign') state.m2Signed = !state.m2Signed
    if (btn.dataset.act === 'toggle-recheck') state.recheck = !state.recheck
    if (btn.dataset.act === 'toggle-reveal') state.revealed = !state.revealed
    if (btn.dataset.act === 'toggle-ai') state.aiApproved = !state.aiApproved
    const rect = box.getBoundingClientRect()
    window.ripple?.(rect.left + rect.width / 2, rect.bottom)
    render()
  })

  nextBtn?.addEventListener('click', () => {
    const next = order[(order.indexOf(state.current) + 1) % order.length]
    selectStage(next, true)
  })

  render()
})()
