import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ai, mcpPage} from './mcp/page.mjs'
// GitHub Pages serves the LF versions of these text assets on every platform.
const version = p => createHash('sha256').update(fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')).digest('hex').slice(0,12)
const styleVersion = version('site.css')
const content = JSON.parse(fs.readFileSync(new URL('content.json',import.meta.url)));
const config = JSON.parse(fs.readFileSync(new URL('contact.json',import.meta.url)));
const base = 'https://' + fs.readFileSync('CNAME','utf8').trim();
const school = 'NÉO-IVY ÉDUCATION'
const seal = '/images/seal.png'
const brandHead = (title,path) => `<title>${title}</title>
<link rel="canonical" href="${base}/${path}">
<link rel="icon" type="image/png" sizes="1001x1001" href="${seal}">
<link rel="apple-touch-icon" sizes="1001x1001" href="${seal}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:url" content="${base}/${path}">
<meta property="og:site_name" content="${school}">
<meta property="og:image" content="${base}/images/stacked.png">
<meta property="og:image:alt" content="${school}">`
const names = {fr:'Français',en:'English',zh:'简体中文'};
const entries = Object.entries(content);
const urls = [...entries.map(([k])=>k+'/'),''];
const portalText = {
  zh: ['校务系统', '进入校务系统', '添加到主屏幕', '学生、家长和老师可在这里查看课表和课程提醒。'],
  en: ['School portal', 'Open school portal', 'Add to Home Screen', 'Students, parents and teachers can check schedules and class reminders here.'],
  fr: ['Portail scolaire', 'Accéder au portail scolaire', 'Ajouter à l’écran d’accueil', 'Élèves, parents et enseignants peuvent consulter les horaires et les rappels de cours.']
};
const testingURL = 'https://testing.neoivyedu.com/my-tests';
const pcText = {
  zh: ['安装 Windows 应用', '用 Edge 安装后，可选择登录 Windows 时自动启动。管理员和排课员可在个人电脑上启用 Windows Hello 快捷登录。'],
  en: ['Install the Windows app', 'Install with Edge and choose whether to start the app when you sign in to Windows. Administrators and schedulers can enable Windows Hello on a private PC.'],
  fr: ['Installer l’application Windows', 'Installez le portail avec Edge et choisissez le démarrage automatique à la connexion Windows. Les administrateurs et responsables des horaires peuvent activer Windows Hello sur leur ordinateur personnel.']
};
const testingText = {
  fr: ['Évaluations', 'Commencer une évaluation'],
  en: ['Assessments', 'Start an assessment'],
  zh: ['入学测评', '开始入学测评']
};
function portalTab(k, prefix, active = false) {
  return `<a class="portal-tab assessment-tab" href="${testingURL}">${testingText[k][0]}</a><a class="portal-tab" href="${prefix}portal/"${active ? ' aria-current="page"' : ''}>${portalText[k][0]}</a>`;
}
function portal(k) {
  const [label, enter, install, intro] = portalText[k];
  const [windows, note] = pcText[k];
  return `<div class="wrap section portal">
    <p class="eyebrow">${school}</p>
    <h1>${label}</h1>
    <p>${intro}</p>
    <div class="actions">
      <a class="btn" href="https://system.neoivyedu.com/">${enter}</a>
      <a class="btn" data-windows="${windows}" href="https://system.neoivyedu.com/?install=${k}">${install}</a>
      <a class="btn" href="${testingURL}">${testingText[k][1]}</a>
      <a class="btn" href="/${k}/mcp/">${ai[k].portal}</a>
    </div>
    <p hidden id="windows-info" style="margin: 24px auto 0; max-width: 64ch; font-size: 15px; line-height: 1.6; text-wrap: balance">${note}</p>
    <script src="/portal.js?v=${version('portal.js')}" defer></script>
  </div>`;
}
const sectionNames = {
  fr: {contact:'Nous joindre', booking:'Réservation'},
  en: {contact:'Contact Us', booking:'Booking'},
  zh: {contact:'联系我们', booking:'预约咨询'}
};
const bookingText = JSON.parse(fs.readFileSync('booking/content.json','utf8'))
const sectionPaths = []
const siteScriptVersion = version('site.js')
const pageAssets = {booking:'booking/booking',mcp:'mcp/mcp'}
function pageResources(type){
  const path=pageAssets[type]
  if(!path)return ''
  return `<link rel="stylesheet" href="/${path}.css?v=${version(path+'.css')}"><script src="/${path}.js?v=${version(path+'.js')}" defer></script>`
}
const actions = {
  zh:['预约免费咨询','预约咨询','菜单','主页','咨询预约隐私说明','选好时间，学校管理员会按预约时间致电，和你聊聊学习需求与课程安排。','免费电话咨询','30 分钟','联系学校'],
  fr:['Réserver ma consultation gratuite','Réserver','Menu','Accueil','Confidentialité des réservations','Choisissez une heure. Un membre de l’administration vous appellera pour discuter des besoins de l’élève et des cours offerts.','Consultation téléphonique gratuite','30 minutes','Contacter l’école'],
  en:['Book a free consultation','Book a call','Menu','Home','Booking privacy','Choose a time for a school administrator to call you about learning needs and course options.','Free phone consultation','30 minutes','Contact the school']
}
const privacy = {
  zh:'未成年人请由家长预约。管理员使用称呼、电话、语言、预约入口和时间安排回电。资料由 Cloudflare 托管，与学员档案分开。取消时立即移除联系方式，其他记录在蒙特利尔预约日结束后首次访问咨询日历时清理。当前标签页保存管理凭据。持有私人链接的人可以查看时间、改期或取消，请勿转发。如需更正或删除资料，请联系学校。',
  en:'A parent should book for a minor. School administrators use your name, phone number, language, booking channel and time to arrange the call. Cloudflare stores these details separately from school records. Contact details are removed on cancellation or the first time the calendar is accessed after the booking day in Montréal. This tab stores a key. Anyone with your private link can view the time, reschedule or cancel. Keep it private. Contact us to correct or delete your details.',
  fr:'Pour un mineur, un parent doit réserver. L’administration utilise le nom, le numéro, la langue, la provenance et l’heure pour organiser l’appel. Cloudflare héberge ces données séparément des dossiers scolaires. Les coordonnées sont supprimées à l’annulation ou au premier accès au calendrier après le jour du rendez-vous à Montréal. Cet onglet conserve une clé. Toute personne disposant du lien privé peut consulter l’heure, modifier ou annuler la réservation. Ne partagez pas ce lien. Contactez-nous pour faire corriger ou supprimer vos données.'
}
const arrow = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const page = (key,section) => `/${key}/`+(section?section+'/':'')
const call = k => `<a class="btn primary" href="${page(k,'booking')}">${actions[k][0]}${arrow}</a>`
const phones = config.phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '+1 $1-$2-$3')
const phone = `<a href="tel:${config.phone}">${phones}</a>`
const mail = `<a href="mailto:${config.email}">${config.email}</a>`
function header(k,type) {
  const d=content[k], h=page(k), a=actions[k]
  const languages=entries.map(([id,v])=>`<a data-lang="${id}" href="${page(id,type)}" lang="${v[0]}" hreflang="${v[0]}" aria-label="${names[id]}" ${id===k?'aria-current="true"':''}>${id==='zh'?'中':id.toUpperCase()}</a>`).join('')
  return `<header class="top"><div class="wrap mast">
    <a class="brand" href="${h}" aria-label="${school} · ${a[3]}"><img src="/images/wordmark.png" width="1450" height="420" alt="${school}"></a>
    <nav id="main-nav"><a href="${h}#team">${d[8]}</a><a href="${h}#courses">${d[9]}</a>
      <a href="${page(k,'contact')}"${type==='contact'?' aria-current="page"':''}>${sectionNames[k].contact}</a>
      ${portalTab(k,h,type==='portal'||type==='mcp')}</nav>
    <div class="langs">${languages}</div>
    <a href="${page(k,'booking')}" class="btn primary top-book"${type==='booking'?' aria-current="page"':''}>${a[1]}${arrow}</a>
    <button type="button" class="hamburger" aria-label="${a[2]}" aria-expanded="false" aria-controls="main-nav"><span></span><span></span></button>
  </div></header>`
}
function writePage(k,type,body,root=false){
  const d=content[k], booking=type==='booking', a=actions[k]
  const path=root?'':page(k,type).slice(1)
  const mcp=type==='mcp'
  const title=(mcp?ai[k].label:type==='portal'?portalText[k][0]:booking?a[6]:type?sectionNames[k][type]:d[1])+' | '+school
  const description=mcp?ai[k].intro:booking?bookingText[k].slice(0,2).join('. '):type?title+' · '+config.address:d[3]+'. '+d[27].format+'. '+d[4]+' '+d[5]
  const variants=entries.map(([id,v])=>`<link rel="alternate" hreflang="${v[0]}" href="${base}${page(id,type)}">`).join('')
  const info={'@context':'https://schema.org','@type':'EducationalOrganization',name:school,logo:base+seal,url:base,address:config.address,areaServed:'Québec',description:d[5],telephone:config.phone}
  const html=`<!doctype html>
<html lang="${d[0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${brandHead(title,path)}
<meta name="description" content="${description}"><meta name="referrer" content="no-referrer">
${variants}${!type||booking||mcp?`<link rel="alternate" hreflang="x-default" href="${base}/${type?type+'/':''}">`:''}
<link rel="stylesheet" href="/site.css?v=${styleVersion}"><script src="/site.js?v=${siteScriptVersion}" defer></script>
${!type?`<script type="application/ld+json">${JSON.stringify(info)}</script>`:''}
${pageResources(type)}
</head><body data-entry="${root?'root':'language'}" data-language="${k}" data-page="${type || 'home'}">
${header(k,type)}
<main id="top">${body}</main>
<footer><div class="wrap foot"><span><img src="${seal}" width="42" height="42" loading="lazy" alt="">${school} · Québec</span>${phone}${mail}<a href="${page(k,'contact')}">${d[10]} ${arrow}</a></div></footer>
</body></html>`
  if(path)fs.mkdirSync(path,{recursive:true})
  fs.writeFileSync(path+'index.html',html)
  if(type)sectionPaths.push(path)
}
function booking(k){
  const t=actions[k]
  return `<section class="wrap booking"><div class="intro">
  <p class="eyebrow">${t[7]}</p><h1>${t[6]}</h1><p>${t[5]}</p><p class="hours">${bookingText[k][1]}</p>
  <div class="questions">${phone}</div></div>
  <div><div class="calendar" id="calendar"><p role="status">${bookingText[k][2]}</p><noscript>${t[8]} · ${phone}</noscript></div>
  <details class="privacy" id="privacy"><summary>${t[4]}</summary><p>${privacy[k]}</p>${mail}</details>
  </div></section>`
}
const board = k => `<figure class="board"><svg viewBox="0 0 480 370" role="img" aria-label="${content[k][25]} · y = x²">
  <defs><pattern id="grid" x="0" y="10" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40V0H40" fill="none" stroke="#a5c4e2" stroke-opacity=".24"/></pattern></defs>
  <rect width="480" height="370" fill="url(#grid)"/>
  <g fill="none" stroke="#b2cbdc" stroke-width="1.5"><path d="M30 290h420l-7-5m7 5-7 5M240 337V27l-5 7m5-7 5 7"/>
  <path stroke-dasharray="5 5" stroke="#f2b288" d="M240 130h80v160"/></g>
  <path d="M140 40Q240 540 340 40" stroke="#fff5dc" stroke-linecap="round" stroke-width="4" fill="none"/>
  <circle cx="320" cy="130" r="7" fill="#ff916b"/><circle cx="240" cy="290" r="4" fill="#fff5dc"/>
  <g font-family="Georgia,serif" font-style="italic" font-size="22" fill="#faf5e9"><text x="253" y="36">y</text><text x="445" y="315">x</text><text x="43" y="93" font-size="30">y = x²</text><text x="337" y="136" fill="#f7b897">(2, 4)</text></g>
  <g fill="#c6d6e6" font-family="Georgia,serif" font-size="15"><text x="220" y="310">0</text><text x="316" y="313">2</text><text x="220" y="135">4</text></g>
  </svg><figcaption>${content[k][25]}<i>ƒ (x)</i></figcaption></figure>`
for (const [k,d] of entries) {
 const labels={fr:['Téléphone','Courriel','Adresse'],en:['Phone','Email','Address'],zh:['电话','邮箱','教室地址']}[k]
 const {format,directions,map,wechatTitle,wechatHelp}=d[27]
 const destination=encodeURIComponent(config.address)
 const cards=rows=>rows.map(([title,body],i)=>`<article class="item"><span>0${i+1}</span><h3>${title}</h3><p>${body}</p></article>`).join('')
 const contact=(single=false)=>`<section class="dark" id="contact" aria-labelledby="contact-heading">
  <div class="wrap section"><div class="contact-grid"><div>
   <p class="eyebrow">Pointe-Claire · Québec</p>
   <${single?'h1':'h2'} id="contact-heading">${d[10]}</${single?'h1':'h2'}>
   <dl>${config.confirmed?`<div><dt>${labels[0]}</dt><dd>${phone}</dd></div><div><dt>${labels[1]}</dt><dd>${mail}</dd></div>`:''}
   <div><dt>${labels[2]}</dt><dd><address>${config.address}</address><a class="directions" href="https://www.google.com/maps/dir/?api=1&amp;destination=${destination}">${directions} ↗</a></dd></div></dl>
   ${call(k)}</div>
   <aside><h3>${wechatTitle}</h3><a href="/images/wechat-qr.png"><img width="176" height="176" loading="lazy" src="/images/wechat-qr.png" alt="${wechatTitle}"></a><p>${wechatHelp}</p></aside>
  </div>
  <iframe class="location-map" title="${map}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${destination}&amp;hl=${k}&amp;z=16&amp;output=embed"></iframe>
  </div></section>`
 const home=`<section class="wrap hero"><div>
    <p class="eyebrow">${d[3]}</p><h1>${d[2]}</h1>
    <strong>${format}</strong><p>${d[4]}</p><p>${d[5]}</p>
    <div class="actions">${call(k)}<a href="tel:${config.phone}">${d[6]}</a><a href="mailto:${config.email}">${d[7]}</a></div>
  </div>${board(k)}</section>
  <section class="band" id="team"><div class="wrap section"><p class="eyebrow">${d[8]}</p><h2>${d[11]}</h2><div class="grid">${cards(d.slice(12,15))}</div></div></section>
  <section class="wrap section" id="courses"><p class="eyebrow">${d[9]}</p><div class="lead"><h2>${d[15]}</h2><p>${d[16]}</p></div><div class="grid">${cards(d.slice(17,20))}</div></section>
  <section class="band"><div class="wrap section faq"><h2>${d[20]}</h2><div>${d.slice(21,23).map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
  ${contact()}`
 writePage(k,'',home)
 if(k==='fr')writePage(k,'',home,true)
 writePage(k,'contact',contact(true))
 writePage(k,'portal',portal(k))
 writePage(k,'mcp',mcpPage(k,portalText[k][1],arrow))
 writePage(k,'booking',booking(k))
}
fs.writeFileSync('booking/index.html',`<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${brandHead('Consultation · '+school,'booking/')}
<link rel="stylesheet" href="/site.css?v=${styleVersion}"><script src="/site.js?v=${siteScriptVersion}" defer></script></head>
<body data-entry="booking"><main class="wrap section"><h1>${school}</h1><div class="actions">${entries.map(([k])=>`<a class="btn" href="${page(k,'booking')}?from=maps">${actions[k][6]}</a>`).join('')}</div>${phone}</main></body></html>`)
fs.writeFileSync('mcp/index.html',`<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${brandHead('Portail IA · '+school,'mcp/')}
<meta name="referrer" content="no-referrer">
${entries.map(([k,d])=>`<link rel="alternate" hreflang="${d[0]}" href="${base}${page(k,'mcp')}">`).join('')}<link rel="alternate" hreflang="x-default" href="${base}/mcp/">
<link rel="stylesheet" href="/site.css?v=${styleVersion}"><script src="/site.js?v=${siteScriptVersion}" defer></script></head>
<body data-entry="mcp"><main class="wrap section"><h1>${school} · MCP</h1><div class="actions">${entries.map(([k,d])=>`<a class="btn" lang="${d[0]}" href="${page(k,'mcp')}">${names[k]}</a>`).join('')}</div></main></body></html>`)
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...urls,...sectionPaths,'booking/','mcp/'].map(p=>'<url><loc>'+base+'/'+p+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
