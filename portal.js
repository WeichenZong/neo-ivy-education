// Both routes use the school origin so installation and keys belong to the portal.
const install = document.querySelector('a[data-windows]')
if (install && /Windows NT/i.test(navigator.userAgent) && !/Windows Phone|Android/i.test(navigator.userAgent)) {
  install.textContent = install.dataset.windows
  document.getElementById('windows-info').hidden = false
  install.setAttribute('aria-describedby', 'windows-info')
}
