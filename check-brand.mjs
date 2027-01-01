import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const school = 'NÉO-IVY ÉDUCATION'
const host = 'https://www.neoivyedu.com/'
const read = file => readFileSync(new URL(file,import.meta.url),'utf8')
const paths = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
for(const asset of ['wordmark','seal','stacked']){
  const png = readFileSync(new URL('images/'+asset+'.png',import.meta.url))
  assert.equal(png.toString('ascii',1,4),'PNG',asset)
}
assert(paths.includes(host))
for(const url of paths){
  assert(url.startsWith(host))
  const path = url.slice(host.length)
  const html = read(path+'index.html')
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  assert(title?.endsWith(school),url)
  assert(html.includes(`property="og:title" content="${title}"`),url)
  assert(html.includes(`property="og:url" content="${url}"`),url)
  assert(html.includes(`property="og:site_name" content="${school}"`),url)
  assert(html.includes(`property="og:image" content="${host}images/stacked.png"`),url)
  for(const rel of ['icon','apple-touch-icon']){
    assert.match(html,new RegExp(`rel="${rel}"[^>]*href="/images/seal\\.png"`),url)
  }
  // Technical identifiers and URLs keep their original spelling.
  const visible = html.replace(/https?:\/\/[^\s"<]+/g,'')
  for(const [name] of visible.matchAll(/N[ÉE]O[- ]IVY(?: [ÉE]DUCATION)?/gi)){
    assert(name===school||name==='NÉO-IVY',url+' '+name)
  }
  if(['booking/','mcp/'].includes(path)){
    assert(html.includes('<h1>'+school),url)
    continue
  }
  const lang = path.split('/')[0]||'fr'
  assert(html.includes(`class="brand" href="/${lang}/" aria-label="${school} · `),url)
  assert(html.includes(`src="/images/wordmark.png" width="1450" height="420" alt="${school}"`),url)
  assert(html.includes(school+' · Québec'),url)
  if(path===''||path===lang+'/'){
    const info = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert.equal(info.name,school)
    assert.equal(info.logo,host+'images/seal.png')
  }
}
console.log('PASS | school name, wordmark, icons and sharing metadata on',paths.length,'pages')
