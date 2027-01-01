// The only clipboard content is public, visible text already on this page.
const portal = document.querySelector('.mcp')
const feedback = document.getElementById('copy-feedback')
let timer
function notify(message) {
  clearTimeout(timer)
  feedback.textContent = message
  timer = setTimeout(() => { feedback.textContent = '' }, 4500)
}
for (const button of portal.querySelectorAll('button[data-copy]')) {
  const source = document.getElementById(button.dataset.copy)
  if (!source) continue
  button.hidden = false
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent)
      notify(portal.dataset.success)
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(source)
      selection.removeAllRanges()
      selection.addRange(range)
      notify(portal.dataset.manual)
    }
  })
}
