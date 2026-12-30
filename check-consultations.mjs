// Run with node after build.mjs. Test redirects in memory, without any network request.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const root = 'https://system.neoivyedu.com/consult?from=website'
const target = lang => root + '&lang=' + lang
const landing = read('booking/booking.js')
const map = read('sitemap.xml')
assert(read('robots.txt').includes('https://www.neoivyedu.com/sitemap.xml'))
function verify(path, lang, from, locale, search = '') {
  const html = read(path + 'index.html')
  const link = { href: html.match(/id="open-calendar" href="([^"]+)"/)[1].replaceAll('&amp;', '&') }
  const opened = []
  runInNewContext(landing, {
    location: { search, replace: url => opened.push(url) },
    document: { body: { dataset: { language: locale } }, documentElement: {},
      querySelector: sel => sel === '#open-calendar' ? link : {} },
    navigator: { languages: [lang] }, URL, URLSearchParams
  })
  assert.deepEqual(opened, [target(lang).replace('website', from)])
}
for (const lang of ['zh','fr','en']) {
  for (const section of ['', 'contact/', 'portal/', 'booking/']) {
    const path = lang + '/' + section
    const html = read(path + 'index.html')
    const links = [...html.matchAll(/href="([^"]*\/consult\?[^"]+)"/g)].map(m => m[1].replaceAll('&amp;', '&'))
    assert.deepEqual(links, Array(section === '' || section === 'booking/' ? 2 : 1).fill(target(lang)), path)
    assert(!html.includes('calendar.google.com'))
    assert(map.includes('https://www.neoivyedu.com/' + path))
  }
  verify(lang + '/booking/', lang, 'website', lang)
  verify('booking/', lang, 'maps')
  verify('booking/', lang, 'website', undefined, '?from=website')
  verify(lang + '/booking/', lang, 'maps', lang, '?from=maps')
}
assert.equal(read('index.html').split(target('fr').replace('&','&amp;')).length, 3)
console.log('PASS | home, 12 localized pages, 12 booking redirects, sitemap and robots')
