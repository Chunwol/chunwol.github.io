const REPO = 'Chunwol/gen5w-kr', MAIL = 'chunwol@kakao.com'

// 자주 묻는 질문 찾기
const input = document.getElementById('find'), none = document.getElementById('none')
if (input && none) {
  const find = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let shown = 0
    for (const item of document.querySelectorAll('.qa details')) {
      const hit = words.every((word) => item.textContent.toLowerCase().includes(word))
      item.hidden = !hit
      shown += hit ? 1 : 0
    }
    for (const group of document.querySelectorAll('.qa section')) {
      group.hidden = !group.querySelector('details:not([hidden])')
    }
    none.hidden = shown > 0
  }
  input.addEventListener('input', find)
  const openLinked = () => {
    const id = decodeURIComponent(location.hash.slice(1))
    const item = id ? document.getElementById(id) : null
    if (item?.matches('details')) { item.open = true; item.scrollIntoView() }
  }
  addEventListener('hashchange', openLinked)
  openLinked()
}

// 질문 보내기
const form = document.getElementById('ask'), error = document.getElementById('ask-error'), done = document.getElementById('ask-done')
if (form && error && done) {
  const read = () => {
    const { kind, car, text } = Object.fromEntries(new FormData(form))
    const missing = String(text ?? '').trim().length < 5
    error.hidden = !missing
    done.textContent = ''
    form.elements.text.toggleAttribute('aria-invalid', missing)
    if (missing) { form.elements.text.focus(); return null }
    const clean = String(text).trim()
    const info = String(car ?? '').trim()
    return {
      title: `[Gen5W KR][${kind}] ${clean.split('\n')[0].slice(0, 48)}`,
      body: `${clean}${info ? `\n\n차종 / 펌웨어 버전: ${info}` : ''}\n\n(주의: VIN·전화번호·MAC 주소·Wi-Fi 이름/비밀번호·제조사 파일은 올리지 마세요.)`,
      text: clean,
    }
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const value = read(); if (!value) return
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(value.title)}&body=${encodeURIComponent(value.body)}`
    done.textContent = `메일 앱이 열리지 않으면 내용을 복사해 ${MAIL}으로 보내 주세요.`
  })
  document.getElementById('ask-copy').addEventListener('click', async () => {
    const value = read(); if (!value) return
    try { await navigator.clipboard.writeText(`${value.title}\n\n${value.body}`); done.textContent = '질문 내용을 복사했습니다.' }
    catch { done.textContent = '복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.' }
  })
  document.getElementById('ask-public').addEventListener('click', () => {
    const value = read(); if (!value) return
    window.open(`https://github.com/${REPO}/issues/new?title=${encodeURIComponent(value.title)}&body=${encodeURIComponent(value.body)}`, '_blank', 'noopener')
    done.textContent = '새 창에서 개인정보가 없는지 확인하고 GitHub 이슈로 올려 주세요.'
  })
}

// 공개 이슈(설치 결과 · 질문) 목록 불러오기
const list = document.getElementById('public'), state = document.getElementById('public-state')
if (list && state) {
  const get = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${REPO}/issues${path}`, { headers: { accept: 'application/vnd.github+json' } })
    if (!response.ok) throw new Error(String(response.status))
    return response.json()
  }
  const day = (value) => new Date(value).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
  try {
    const issues = (await get('?state=all&per_page=15')).filter((issue) => !issue.pull_request && !issue.title.startsWith('0.3.'))
    state.textContent = issues.length ? `GitHub 저장소의 최근 공개 이슈 ${issues.length}건입니다.` : '공개 이슈 목록은 GitHub 저장소에서 바로 확인할 수 있습니다.'
    for (const issue of issues.slice(0, 8)) {
      const item = document.createElement('details'), title = document.createElement('summary'), body = document.createElement('div')
      title.textContent = `#${issue.number} ${issue.title}`
      body.className = 'answer'
      const p = document.createElement('p')
      p.textContent = `${day(issue.created_at)} · 상태: ${issue.state === 'open' ? '열림' : '닫힘'}`
      const a = document.createElement('a')
      a.href = issue.html_url
      a.target = '_blank'
      a.rel = 'noopener'
      a.textContent = 'GitHub에서 원문과 댓글 보기'
      body.append(p, a)
      item.append(title, body)
      list.append(item)
    }
  } catch {
    state.textContent = '공개 이슈를 불러오지 못했습니다. '
    const link = document.createElement('a')
    link.href = `https://github.com/${REPO}/issues`
    link.textContent = 'GitHub에서 보기'
    state.append(link)
  }
}
