import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const read = file => readFileSync(new URL(file,import.meta.url),'utf8')
const host = 'https://www.neoivyedu.com/'
const server = 'https://system.neoivyedu.com/api/mcp'
const languages = ['fr','en','zh']
const sitemap = read('sitemap.xml')
const site = read('site.js')
const content = JSON.parse(read('mcp/content.json'))

for(const path of ['mcp/',...languages.map(k=>k+'/mcp/')]){
  const page = read(path+'index.html')
  assert(page.includes(`rel="canonical" href="${host}${path}"`))
  assert(page.includes(`hreflang="x-default" href="${host}mcp/"`))
  assert(sitemap.includes(`<loc>${host}${path}</loc>`))
  for(const lang of languages)assert(page.includes(`href="${host}${lang}/mcp/"`))
  for(const [,file] of page.matchAll(/(?:href|src)="\/([^"#?]*)/g)){
    assert(!file.includes('..'))
    assert(read(file+(file.endsWith('/')?'index.html':'')).length)
  }
  assert(!page.includes('undefined')&&!page.includes('{url}'))
  assert(!/<(?:form|iframe|input)\b/.test(page))
}
for(const k of languages){
  for(const section of ['','contact/','booking/','portal/','mcp/']){
    const html = read(k+'/'+section+'index.html')
    const menu = html.match(/<nav id="main-nav">([\s\S]*?)<\/nav>/)?.[1]
    assert(menu?.includes('href="/'+k+'/portal/"'))
    assert(!menu.includes('/mcp/')&&!html.includes('class="ai-tab"'))
    if(!['portal/','mcp/'].includes(section))assert(!html.includes('href="/'+k+'/mcp/"'))
    if(section==='portal/')assert(html.includes(`class="btn" href="/${k}/mcp/"`))
    if(section!=='mcp/')assert(!html.includes(server))
  }
  const html = read(k+'/mcp/index.html')
  assert(html.includes('https://github.com/WeichenZong/neo-ivy-mcp'))
  assert(html.includes(`<code id="address" dir="ltr">${server}</code>`))
  for(const name of ['ChatGPT','Codex','Claude','Gemini CLI','Muse','Dot','Streamable HTTP','OAuth','school_overview','school_schedule'])assert(html.includes(name))
  const t = content[k]
  const messages = {address:server,instruction:t.instruction.replace('{url}',server),check:t.check,schedule:t.schedule}
  assert(messages.instruction.includes('https://github.com/WeichenZong/neo-ivy-mcp')&&messages.instruction.includes('school_capabilities')&&messages.instruction.includes('DCR'))
  assert(messages.instruction.includes(server)&&messages.instruction.includes('school_overview'))
  const actions = {}
  let text,selected
  const feedback = {}
  runInNewContext(read('mcp/mcp.js'),{
    document:{
      querySelector:()=>({dataset:{success:t.copied,manual:t.manual},
        querySelectorAll:()=>Object.keys(messages).map(copy=>({
          dataset:{copy},addEventListener:(_,handler)=>{actions[copy]=handler}
        }))
      }),
      getElementById:id=>id==='copy-feedback'?feedback:{textContent:messages[id]},
      createRange:()=>({selectNodeContents:node=>{selected=node.textContent}})
    },
    navigator:{clipboard:{writeText:v=>{if(text===false)throw Error('blocked');text=v}}},
    window:{getSelection:()=>({removeAllRanges(){},addRange(){}})},
    clearTimeout(){},setTimeout(){}
  })
  for(const [id,value] of Object.entries(messages)){
    assert(html.includes(`data-copy="${id}"`))
    assert(html.includes(value))
    text=null
    await actions[id]()
    assert.equal(text,value)
    assert.equal(feedback.textContent,t.copied)
    text=false
    await actions[id]()
    assert.equal(selected,value)
    assert.equal(feedback.textContent,t.manual)
  }
}
assert(!read('index.html').includes('/mcp/'))
for(const [search,saved,expected] of [['?lang=zh&url=elsewhere','fr','zh'],['','en','en'],['?lang=bad','','fr']]){
  const urls = []
  runInNewContext(site,{
    document:{body:{dataset:{entry:'mcp'}}},navigator:{languages:['de-DE']},
    location:{search,hash:'#untrusted',replace:path=>urls.push(path)},localStorage:{getItem:()=>saved},URLSearchParams
  })
  assert.deepEqual(urls,['/'+expected+'/mcp/'])
}
console.log('PASS | MCP entry, all navigation, translations, copy and fallback, sitemap, language redirects')

if(process.argv.includes('--browser')){
  // Optional local Playwright check. Fulfil every request from this checkout.
  const {chromium} = await import('playwright')
  const browser = await chromium.launch({channel:process.env.MCP_BROWSER || 'msedge'})
  try{
    const page = await browser.newPage({reducedMotion:'reduce'})
    const origin = 'https://school.test'
    const routes = new Set(['site.js','site.css','mcp/mcp.css','mcp/mcp.js','portal.js','mcp/index.html','images/wordmark.png','images/seal.png'])
    for(const k of languages)for(const path of ['portal','mcp'])routes.add(k+'/'+path+'/index.html')
    const errors = []
    page.on('pageerror',error=>errors.push(error.message))
    await page.route('**/*',async route=>{
      const url = new URL(route.request().url())
      const path = url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'')
      if(url.origin!==origin||!routes.has(path)){errors.push(path);return route.abort()}
      if(path.endsWith('.png'))return route.fulfill({contentType:'image/png',body:readFileSync(new URL(path,import.meta.url))})
      const type = path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html'
      return route.fulfill({contentType:type+'; charset=utf-8',body:read(path)})
    })
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
      value:{writeText:async text=>{if(window.blocked)throw Error('blocked');window.copied=text}}
    }))
    for(const k of languages){
      await page.goto(origin+'/mcp/?lang='+k)
      await page.waitForURL(origin+'/'+k+'/mcp/')
      await page.locator('.brand img').evaluate(img=>img.decode())
      assert.equal(await page.locator('.brand img').getAttribute('alt'),'NÉO-IVY ÉDUCATION')
      for(const width of [320,390,768,941,1151,1261,1440]){
        await page.setViewportSize({width,height:850})
        const overflow = await page.evaluate(()=>Math.max(
          document.documentElement.scrollWidth-innerWidth,
          ...['.mast','.mcp-intro','.server','.mcp-steps'].map(sel=>{
            const el=document.querySelector(sel)
            return el.scrollWidth-el.clientWidth
          })))
        assert(overflow<=1,`${k} width ${width} overflow ${overflow}px`)
        if(width===390){
          await page.click('.hamburger')
          assert.equal(await page.locator('nav [href$="/mcp/"]').count(),0)
          assert(await page.locator('nav [href$="/portal/"]').isVisible())
          await page.keyboard.press('Escape')
          assert(!await page.locator('nav [href$="/portal/"]').isVisible())
        }
        for(const button of await page.locator('[data-copy]').all()){
          await button.click()
          const id = await button.getAttribute('data-copy')
          assert.equal(await page.evaluate(()=>window.copied),await page.textContent('#'+id))
        }
      }
      await page.evaluate(()=>{window.blocked=true})
      await page.click('[data-copy=address]')
      assert.equal(await page.evaluate(()=>window.getSelection().toString()),server)
      for(const guide of await page.locator('details').all()){
        await guide.locator('summary').click()
        assert(await guide.locator('p').isVisible())
      }
      await page.click('a.portal-tab:not(.assessment-tab)')
      await page.click('.portal a[href$="/mcp/"]')
      assert.equal(page.url(),origin+'/'+k+'/mcp/')
      await page.setViewportSize({width:720,height:320})
      await page.click('.hamburger')
      await page.locator('nav [href$="/portal/"]').scrollIntoViewIfNeeded()
      const link = await page.locator('nav [href$="/portal/"]').boundingBox()
      assert(link && link.y>=0 && link.y+link.height<=320,'Portal link must fit the landscape menu')
      await page.click('nav [href$="/portal/"]')
      await page.click('.portal a[href$="/mcp/"]')
      assert.equal(page.url(),origin+'/'+k+'/mcp/')
    }
    assert.deepEqual(errors,[])
    console.log('PASS | three languages, seven screen widths, working copy, mobile navigation, consent guides and portal links')
  }finally{await browser.close()}
}
