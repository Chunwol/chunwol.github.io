// 기능 찾기: 맞는 자리에 불이 켜지고 맞는 기능만 남는다.
const input = document.getElementById('find'), count = document.getElementById('count'), none = document.getElementById('none')
const items = [...document.querySelectorAll('.feature')].map((node) => ({ node, seat: document.querySelector(`.plan a[href="#${node.id}"]`), text: `${node.closest('.group').querySelector('h2').textContent} ${node.innerText} ${node.dataset.words ?? ''}`.toLowerCase() }))
const find = () => {
  const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  let shown = 0
  for (const { node, seat, text } of items) {
    const hit = words.every((word) => text.includes(word))
    node.hidden = !hit; shown += hit
    if (words.length) seat.dataset.hit = hit ? '1' : '0'; else delete seat.dataset.hit
  }
  for (const group of document.querySelectorAll('.group')) group.hidden = !group.querySelector('.feature:not([hidden])')
  none.hidden = shown > 0
  count.textContent = words.length ? `${shown}개 찾음` : `모두 ${items.length}개`
}
input.addEventListener('input', find)
// 가려진 기능의 자리를 누르면 찾기를 비우고 그리로 간다.
for (const { node, seat } of items) seat.addEventListener('click', () => { if (node.hidden) { input.value = ''; find() } })
find()

const dialog = document.getElementById('viewer'), big = dialog.querySelector('img'), title = dialog.querySelector('p')
for (const button of document.querySelectorAll('.zoom')) button.addEventListener('click', () => {
  const small = button.querySelector('img')
  big.src = button.dataset.big; big.alt = small.alt; title.textContent = small.alt
  dialog.showModal()
})
dialog.querySelector('button').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close() })
