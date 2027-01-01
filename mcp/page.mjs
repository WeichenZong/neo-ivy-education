import {readFileSync} from 'node:fs'

export const ai = JSON.parse(readFileSync(new URL('content.json', import.meta.url),'utf8'))
const server = 'https://system.neoivyedu.com/api/mcp'
const project = 'https://github.com/WeichenZong/neo-ivy-mcp'
const products = [
  ['chatgpt', 'ChatGPT', 'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt'],
  ['codex', 'Codex', 'https://developers.openai.com/codex/mcp/'],
  ['claude', 'Claude', 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp'],
  ['geminiWeb', 'Gemini', 'https://support.google.com/gemini/answer/17209137?hl=en'],
  ['gemini', 'Gemini CLI', 'https://geminicli.com/docs/tools/mcp-server/'],
  ['other', 'Muse · Dot']
]
const copyIcon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></svg>'
export function mcpPage(lang, enter, arrow){
  const t = ai[lang]
  const copy = (id, label = t.copyPrompt) => `<button class="copy" type="button" hidden data-copy="${id}" aria-describedby="${id}">${copyIcon}<span>${label}</span></button>`
  const link = (url, text) => `<a class="guide" href="${url}">${text} <span aria-hidden="true">↗</span></a>`
  const prompt = key => `<div class="example"><p id="${key}">${t[key]}</p>${copy(key)}</div>`
  const list = products.map(([key,name,url]) => `<details name="client">
    <summary>${name}</summary><p>${t.products[key]}</p>${url?link(url,name+' · '+t.official):''}
  </details>`).join('')
  return `<div class="mcp" data-success="${t.copied}" data-manual="${t.manual}">
    <section class="wrap mcp-intro">
      <div>
        <p class="eyebrow">${t.label}</p>
        <h1>${t.title.replace('，','，<br>')}</h1>
        <p>${t.intro}</p>
        <div class="actions"><a class="btn primary" href="#clients">${t.start}${arrow}</a>
        <a href="https://system.neoivyedu.com/">${enter}</a></div>
      </div>
      <div class="server">
        <div class="server-label"><h2>${t.server}</h2>${copy('address',t.copyURL)}</div>
        <code id="address" dir="ltr">${server}</code>
        <p lang="en">Streamable HTTP <span aria-hidden="true">·</span> OAuth</p>
        <div class="server-label"><h3>${t.setup}</h3>${copy('instruction')}</div>
        <p id="instruction">${t.instruction.replace('{url}',server)}</p>
      </div>
    </section>
    <div class="band" id="clients"><div class="wrap section mcp-steps">
      <section>
        <h2><span>01</span>${t.client}</h2>
        <p>${t.compatibility}</p>
        ${list}
      </section>
      <section>
        <h2><span>02</span>${t.consent}</h2>
        <p>${t.signIn}</p><p>${t.readOnly}</p><p>${t.confirm}</p>
        <div class="actions"><a class="btn" href="https://system.neoivyedu.com/">${enter}${arrow}</a></div>
      </section>
    </div></div>
    <section class="wrap section mcp-examples">
      <h2><span>03</span>${t.try}</h2>
      <div>${prompt('check')}${prompt('schedule')}</div>
      ${link(project,t.project)}
    </section>
    <div id="copy-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
  </div>`
}
