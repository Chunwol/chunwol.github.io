const REPO = 'Chunwol/chunwol.github.io', MAIL = 'chunwol@kakao.com'

// 자주 묻는 질문 찾기
const input = document.getElementById('find'), none = document.getElementById('none')
if (input && none) {
  const find = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let shown = 0
    for (const item of document.querySelectorAll('.qa details')) {
      const hit = words.every((word) => item.textContent.toLowerCase().includes(word))
      item.hidden = !hit
      shown += hit
    }
    for (const group of document.querySelectorAll('.qa section')) group.hidden = !group.querySelector('details:not([hidden])')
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

// 질문 보내기: 정적 홈페이지라 메일 앱, GitHub 이슈, 내용 복사 중 편한 방식을 연다.
const form = document.getElementById('ask'), error = document.getElementById('ask-error'), done = document.getElementById('ask-done')
if (form && error && done) {
  const read = () => {
    const { kind, place, text } = Object.fromEntries(new FormData(form))
    const missing = String(text ?? '').trim().length < 5
    error.hidden = !missing
    done.textContent = ''
    form.elements.text.toggleAttribute('aria-invalid', missing)
    if (missing) { form.elements.text.focus(); return null }
    const clean = String(text).trim()
    const org = String(place ?? '').trim()
    return {
      title: `[경진대회][${kind}] ${clean.split('\n')[0].slice(0, 48)}`,
      body: `${clean}${org ? `\n\n소속/규모: ${org}` : ''}`,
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
    window.open(`https://github.com/${REPO}/issues/new?title=${encodeURIComponent(value.title)}&body=${encodeURIComponent(value.text)}`, '_blank', 'noopener')
    done.textContent = '새 창에서 내용을 확인하고 올려 주세요. 답변이 달리면 아래 목록에 표시됩니다.'
  })
}

// 공개 질문과 답변
const list = document.getElementById('public'), state = document.getElementById('public-state')
if (list && state) {
  const get = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${REPO}/issues${path}`, { headers: { accept: 'application/vnd.github+json' } })
    if (!response.ok) throw new Error(String(response.status))
    return response.json()
  }
  const day = (value) => new Date(value).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
  try {
    const issues = (await get(`?labels=${encodeURIComponent('경진대회,답변')}&state=all&per_page=30`)).filter((issue) => !issue.pull_request)
    state.textContent = issues.length ? `${issues.length}개의 공개 질문에 답했습니다.` : '아직 경진대회 운영 플랫폼 관련 공개 질문이 없습니다. 첫 질문을 남겨 주세요.'
    for (const issue of issues) {
      const item = document.createElement('details'), title = document.createElement('summary'), body = document.createElement('div')
      title.textContent = issue.title; body.className = 'answer'; body.textContent = '불러오는 중입니다.'
      item.append(title, body); list.append(item)
      item.addEventListener('toggle', async () => {
        try {
          const answers = (await get(`/${issue.number}/comments?per_page=100`)).filter((c) => c.author_association === 'OWNER')
          body.textContent = [`질문 (${day(issue.created_at)})\n${issue.body ?? ''}`, ...answers.map((c) => `답변 (${day(c.created_at)})\n${c.body}`)].join('\n\n')
        } catch {
          body.textContent = '답변을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.'
        }
      }, { once: true })
    }
  } catch {
    state.textContent = '공개 질문을 불러오지 못했습니다. '
    const link = document.createElement('a')
    link.href = `https://github.com/${REPO}/issues`
    link.textContent = 'GitHub에서 보기'
    state.append(link)
  }
}
