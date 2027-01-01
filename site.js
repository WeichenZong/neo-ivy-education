const entry = document.body.dataset.entry
const params = new URLSearchParams(location.search)
if (entry === 'root' || entry === 'booking' || entry === 'mcp') {
  let saved
  try { saved = localStorage.getItem('neo-language') } catch {}
  const langs = (navigator.languages || [navigator.language]).map(tag=>tag.split('-')[0])
  const lang = [params.get('lang'),saved,...langs].find(v=>['fr','en','zh'].includes(v)) || 'fr'
  const source = ['website','direct'].includes(params.get('from')) ? params.get('from') : 'maps'
  const route = entry==='booking' ? 'booking/?from='+source : location.search
  location.replace('/'+lang+'/'+(entry==='mcp'?'mcp/':route+location.hash))
} else {
  const menu = document.querySelector('.hamburger')
  const toggle = open => {
    menu.setAttribute('aria-expanded',String(open))
    document.querySelector('.mast').classList.toggle('open',open)
  }
  menu.addEventListener('click',()=>toggle(menu.getAttribute('aria-expanded')!=='true'))
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}})
  for (const link of document.querySelectorAll('[data-lang]')) {
    if (document.body.dataset.page==='booking' && params.get('from')==='maps') link.search='?from=maps'
    link.addEventListener('click',()=>{
      try {localStorage.setItem('neo-language',link.dataset.lang)} catch {}
      if(document.body.dataset.page==='home')link.hash=location.hash
    })
  }
}
