import fs from 'node:fs';
import {createHash} from 'node:crypto';
const styleVersion = createHash('sha256').update(fs.readFileSync(new URL('site.css', import.meta.url))).digest('hex').slice(0,12);
const content = JSON.parse(fs.readFileSync(new URL('content.json',import.meta.url)));
const config = JSON.parse(fs.readFileSync(new URL('contact.json',import.meta.url)));
const base = 'https://' + fs.readFileSync('CNAME','utf8').trim();
const names = {fr:'Français',en:'English',zh:'简体中文'};
const entries = Object.entries(content);
const urls = [...entries.map(([k])=>k+'/'),''];
const alternates = urls.map(path=>`<link rel="alternate" hreflang="${content[path.slice(0,-1)]?.[0] || 'x-default'}" href="${base}/${path}">`).join('');
const portalText = {
  zh: ['校务系统', '进入校务系统', '添加到主屏幕', '学生、家长和老师可在这里查看课表和课程提醒。'],
  en: ['School portal', 'Open school portal', 'Add to Home Screen', 'Students, parents and teachers can check schedules and class reminders here.'],
  fr: ['Portail scolaire', 'Accéder au portail scolaire', 'Ajouter à l’écran d’accueil', 'Élèves, parents et enseignants peuvent consulter les horaires et les rappels de cours.']
};
const testingURL = 'https://testing.neoivyedu.com/my-tests';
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
  return `<div class="wrap section portal">
    <p class="eyebrow">NÉO-IVY Education</p>
    <h1>${label}</h1>
    <p>${intro}</p>
    <div class="actions">
      <a class="btn" href="https://system.neoivyedu.com/">${enter}</a>
      <a class="btn" href="https://system.neoivyedu.com/?install=${k}">${install}</a>
      <a class="btn" href="${testingURL}">${testingText[k][1]}</a>
    </div>
  </div>`;
}
const sectionNames = {
  fr: {contact:'Nous joindre', booking:'Réservation'},
  en: {contact:'Contact Us', booking:'Booking'},
  zh: {contact:'联系我们', booking:'预约咨询'}
};
const bookingUrl = lang => 'https://system.neoivyedu.com/consult?from=website&amp;lang=' + lang;
const bookingText = JSON.parse(fs.readFileSync('booking/content.json','utf8'));
const sectionPaths = [];
function writeSection(k, type, body) {
  const path = k+'/'+type+'/';
  const label = type==='portal' ? portalText[k][0] : sectionNames[k][type];
  const localizedLinks = entries.map(([lang]) => `<a lang="${content[lang][0]}" href="../../${lang}/${type}/">${names[lang]}</a>`).join(' ');
  const variants = entries.map(([lang]) => `<link rel="alternate" hreflang="${content[lang][0]}" href="${base}/${lang}/${type}/">`).join('');
  const description = type==='booking' ? bookingText[k].slice(0,2).join('. ') : label+' · Neo-IVY Education · '+config.address;
  const html = `<!doctype html><html lang="${content[k][0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${label} | Neo-IVY Education</title><meta name="description" content="${description}"><link rel="canonical" href="${base}/${path}">${variants}<link rel="stylesheet" href="../../site.css?v=${styleVersion}">${type==='booking'?'<link rel="stylesheet" href="../../booking/booking.css"><script src="../../booking/booking.js?v=consult" defer></script>':''}</head><body data-language="${k}"><header><a id="home" class="brand" href="../">NÉO-IVY Education</a><nav><a href="../contact/">${sectionNames[k].contact}</a><a href="${bookingUrl(k)}">${sectionNames[k].booking}</a>${portalTab(k,'../',type==='portal')}</nav><div class="langs">${localizedLinks}</div></header><main>${body}</main></body></html>`;
  fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',html);
  sectionPaths.push(path);
}
for(const path of urls){
 const k=path.slice(0,-1)||'fr', d=content[k], pre=path?'../':'./';
 const labels={fr:{phone:'Téléphone',email:'Courriel',address:'Adresse'},en:{phone:'Phone',email:'Email',address:'Address'},zh:{phone:'电话',email:'邮箱',address:'教室地址'}}[k];
 const {format,directions,map}=d[27];
 const destination=encodeURIComponent(config.address);
 const title=d[1]+' | Neo-IVY Education';
 const links=entries.map(([id,v])=>`<a data-lang="${id}" lang="${v[0]}" hreflang="${v[0]}" href="${pre}${id}/" ${id===k?'aria-current="true"':''}>${names[id]}</a>`).join('');
 const buttons = config.confirmed
   ? `<a class="btn call-contact" href="#contact-phone">${d[6]}</a><a class="btn call-dial" href="tel:${config.phone}">${d[6]}</a><a class="btn" href="mailto:${config.email}?subject=${encodeURIComponent(d[1])}">${d[7]}</a>`
   : [d[6],d[7]].map(label => `<a class="btn" href="#contact">${label}</a>`).join('');
 const bookingLink = `<a class="btn" href="${bookingUrl(k)}">${{fr:"Réserver ma consultation gratuite",en:"Book a free consultation",zh:"预约免费咨询"}[k]}</a>`;
 const cards=rows=>rows.map(([title,body])=>`<article class="item"><h3>${title}</h3><p>${body}</p></article>`).join('');
 const contactSection=`<section class="dark" id="contact" aria-labelledby="contact-heading">
<div class="wrap section">
  <div class="contact-grid">
    <div>
      <h2 id="contact-heading">${d[10]}</h2>
      <dl class="contact-list">
        ${config.confirmed ? `<div><dt>${labels.phone}</dt><dd><a id="contact-phone" href="tel:${config.phone}">${config.phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '+1 $1-$2-$3')}</a></dd></div>
        <div><dt>${labels.email}</dt><dd><a href="mailto:${config.email}">${config.email}</a></dd></div>` : ''}
        <div><dt>${labels.address}</dt><dd><address>${config.address}</address><a class="directions" href="https://www.google.com/maps/dir/?api=1&amp;destination=${destination}">${directions}</a></dd></div>
      </dl>
      ${config.confirmed ? '' : `<p>${d[24]}</p>`}
    </div>
    <aside class="wechat">
      <h3>${d[27].wechatTitle}</h3>
      <a href="${pre}images/wechat-qr.png"><img width="192" height="192" loading="lazy" src="${pre}images/wechat-qr.png" alt="${d[27].wechatTitle} · QR"></a>
      <p>${d[27].wechatHelp}</p>
    </aside>
  </div>
  <iframe class="location-map" title="${map}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${destination}&amp;hl=${k}&amp;z=16&amp;output=embed"></iframe>
</div></section>`;
 const html=`<!doctype html><html lang="${d[0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title><meta name="description" content="${d[3]}. ${format}. ${d[4]}. ${d[5]}"><link rel="canonical" href="${base}/${path}">${alternates}<link rel="stylesheet" href="${pre}site.css?v=${styleVersion}"><script src="${pre}site.js" defer></script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'EducationalOrganization',name:'Neo-IVY Education',url:base,address:config.address,areaServed:'Québec',description:d[5]})}</script></head><body data-entry="${path?'language':'root'}"><header><a class="brand" href="#top"><i>N</i>ÉO-IVY <small>Education</small></a><nav><a href="#team">${d[8]}</a><a href="#courses">${d[9]}</a><a href="${pre}${k}/contact/">${sectionNames[k].contact}</a><a href="${bookingUrl(k)}">${sectionNames[k].booking}</a>${portalTab(k,pre+k+'/')}</nav><div class="langs">${links}</div></header><main id="top"><div class="wrap hero"><div><p class="eyebrow">${d[3]}</p><h1>${d[2]}</h1><strong class="formats">${format}</strong><span>${d[4]}</span><p>${d[5]}</p><div class="actions">${bookingLink}${buttons}</div></div><figure class="board"><svg viewBox="0 0 400 280" aria-hidden="true"><g stroke="#a6c5cc" stroke-width="1.5"><path d="M25 225H375 M200 15V255"/><path stroke-dasharray="4 5" d="M98 110H302V225"/></g><path d="M67 35 Q200 414 333 35" fill="none" stroke="#fff5da" stroke-width="4"/><circle cx="302" cy="112" r="6" fill="#ff987e"/><g fill="#fff5da" font-family="Georgia,serif" font-style="italic"><text x="34" y="48" font-size="25">ƒ(x)</text><text x="360" y="246">x</text><text x="212" y="25">y</text></g></svg><figcaption>${d[25]} &nbsp; / &nbsp; y = x²</figcaption></figure></div><section class="band" id="team"><div class="wrap section"><p class="eyebrow">${d[8]}</p><h2>${d[11]}</h2><div class="grid">${cards(d.slice(12,15))}</div></div></section><section class="wrap section" id="courses"><p class="eyebrow">${d[9]}</p><div class="lead"><h2>${d[15]}</h2><p>${d[16]}</p></div><div class="grid">${cards(d.slice(17,20))}</div></section><section class="band"><div class="wrap section"><h2>${d[20]}</h2>${d.slice(21,23).map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>${contactSection}</main><footer>Neo-IVY Education · Québec</footer><div class="mobile">${buttons}</div></body></html>`;
 if(path){
   writeSection(k,'portal',portal(k));
   writeSection(k,'contact',contactSection.replace('<h2 id="contact-heading">'+d[10]+'</h2>', '<h1 id="contact-heading">'+sectionNames[k].contact+'</h1>').replaceAll('../images/','../../images/'));
   const [heading,hours,open] = bookingText[k];
   const link = `<a id="open-calendar" href="${bookingUrl(k)}">`;
   writeSection(k,'booking',`<div class="wrap section"><h1>${heading}</h1><p id="hours">${hours}</p><div id="calendar">${link}${open}</a></div><a href="../contact/">${sectionNames[k].contact}</a></div>`);
 }
 if(path) fs.mkdirSync(path,{recursive:true});
 fs.writeFileSync(path+'index.html',html);
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...urls,...sectionPaths].map(p=>'<url><loc>'+base+'/'+p+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');

