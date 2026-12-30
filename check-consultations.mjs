import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path=>readFileSync(new URL(path,import.meta.url),'utf8')
const host = 'https://www.neoivyedu.com/'
const languages = ['fr','en','zh']
const sitemap = read('sitemap.xml')
assert(read('robots.txt').includes(host+'sitemap.xml'))
const booking = read('booking/booking.js')
assert(booking.includes('https://neo-ivy-booking.neo-ivy-education.workers.dev/consultations'))
assert(booking.includes("credentials:'omit'"))
assert(booking.includes("location.origin+location.pathname+'#manage='"))
assert(!/calendar\.google\.com|system\.neoivyedu\.com|<iframe/.test(booking))
for(const lang of languages){
  for(const section of ['','contact/','portal/','booking/']){
    const path=lang+'/'+section
    const html=read(path+'index.html')
    assert(html.includes('rel="canonical" href="'+host+path+'"'))
    assert(sitemap.includes(host+path+'</loc>'))
    assert(html.includes('<nav id="main-nav">'))
    assert(html.includes('class="wrap foot"'))
    assert(html.includes(`href="/${lang}/booking/"`))
    if(section==='booking/')assert(html.includes('id="calendar"') && html.includes('/booking/booking.js?v='))
    if(section!=='portal/')assert(!html.includes('system.neoivyedu.com'))
    if(section==='portal/'){
      assert(html.includes('href="https://system.neoivyedu.com/?install='+lang+'"'))
      assert(html.includes('src="/portal.js?v=') && html.includes('Windows Hello'))
      for(const userAgent of ['Windows NT 10.0; Win64','iPhone','Linux; Android 15','Windows Phone 10.0; Windows NT']){
        const info={hidden:true}
        const link={textContent:'mobile',dataset:{windows:html.match(/data-windows="([^"]+)"/)[1]},setAttribute(){}}
        runInNewContext(read('portal.js'),{document:{querySelector:()=>link,getElementById:()=>info},navigator:{userAgent}})
        const windows=userAgent.startsWith('Windows NT')
        assert.equal(info.hidden,!windows)
        assert.equal(link.textContent.includes('Windows'),windows)
      }
    }
    assert(!/calendar\.google\.com|system\.neoivyedu\.com\/consult/.test(html))
    for(const link of html.matchAll(/(?:href|src)="\/([^"#?]*)/g)){
      const target=link[1]
      assert(!target.includes('..') && existsSync(target+(target.endsWith('/')?'index.html':'')),target)
    }
    for(const locale of languages)assert(html.includes('href="/'+locale+'/'+section+'"'))
  }
  for(const [search,expected] of [['','maps'],['?from=website','website'],['?from=maps','maps'],['?from=direct','direct']]){
    const urls=[]
    runInNewContext(read('site.js'),{
      document:{body:{dataset:{entry:'booking'}}},
      location:{search,hash:'#manage=test',replace:value=>urls.push(value)},
      navigator:{languages:[lang+'-CA']},URLSearchParams,
    })
    assert.deepEqual(urls,['/'+lang+'/booking/?from='+expected+'#manage=test'])
  }
}
assert(sitemap.includes(host+'booking/</loc>'))
for(const f of ['index.html','booking/index.html','site.js'])assert(!/calendar\.google\.com|system\.neoivyedu\.com/.test(read(f)))
console.log('PASS | website-only booking, 12 pages, local links, redirects, management fragments and sitemap')
