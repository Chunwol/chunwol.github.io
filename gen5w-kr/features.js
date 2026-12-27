// 기능 찾기, 사진 크게 보기, 지금 보는 묶음 표시
const input = document.getElementById('find'), count = document.getElementById('count'), none = document.getElementById('none')
const items = [...document.querySelectorAll('.feature')].map((node) => ({
  node,
  name: document.querySelector(`.plan a[href="#${node.id}"]`),
  text: `${node.closest('.group').querySelector('h2').textContent} ${node.textContent}`.toLowerCase(),
}))
if (input && count && none) {
  const find = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let shown = 0
    for (const { node, name, text } of items) {
      const hit = words.every((word) => text.includes(word))
      node.hidden = !hit
      shown += hit ? 1 : 0
      if (name) {
        if (words.length) name.dataset.hit = hit ? '1' : '0'
        else delete name.dataset.hit
      }
    }
    for (const group of document.querySelectorAll('.group')) {
      group.hidden = !group.querySelector('.feature:not([hidden])')
    }
    none.hidden = shown > 0
    count.textContent = words.length ? `${shown}개 찾음` : `모두 ${items.length}개`
  }
  input.closest('.find').hidden = false
  input.addEventListener('input', find)
  for (const { node, name } of items) {
    if (name) name.addEventListener('click', () => { if (node.hidden) { input.value = ''; find() } })
  }
  find()
}

const dialog = document.getElementById('viewer')
if (dialog) {
  const big = dialog.querySelector('img'), title = dialog.querySelector('p')
  for (const button of document.querySelectorAll('.zoom')) {
    button.addEventListener('click', () => {
      const small = button.querySelector('img')
      big.src = small.src
      big.alt = small.alt
      title.textContent = small.alt
      dialog.showModal()
    })
  }
  dialog.querySelector('button').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close() })
}

const jumps = [...document.querySelectorAll('.jump a')], strip = document.querySelector('.jump')
if (jumps.length && strip) {
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      const id = target.querySelector('h2')?.id
      for (const jump of jumps) {
        if (jump.hash !== `#${id}`) { jump.removeAttribute('aria-current'); continue }
        jump.setAttribute('aria-current', 'true')
        strip.scrollLeft = Math.max(0, jump.offsetLeft - 40)
      }
    }
  }, { rootMargin: '-30% 0px -65% 0px' })
  document.querySelectorAll('.group').forEach((group) => watch.observe(group))
}
