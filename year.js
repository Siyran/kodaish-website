(() => {
  const label = document.getElementById('copyright-year')
  // Use Srinagar time (IST, UTC+05:30) for all visitors.
  const offset = 330 * 60 * 1000
  let timer
  function updateYear() {
    clearTimeout(timer)
    const now = Date.now() + offset
    const year = new Date(now).getUTCFullYear()
    label.textContent = '© ' + year
    // Stay within browser timer limits even in January.
    const remaining = Date.UTC(year + 1, 0, 1) - now
    timer = setTimeout(updateYear, Math.min(remaining, 86400000))
  }
  updateYear()
  window.addEventListener('pageshow', updateYear)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateYear()
  })
})()
