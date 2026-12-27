(() => {
  const header = document.querySelector('.top')
  if (!header) return
  const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 8)
  sync()
  window.addEventListener('scroll', sync, { passive: true })
})()
