const copy = {
  fr: ['Consultation gratuite de 30 minutes', 'Heure de Montréal · Du lundi au vendredi de 16 h à 21 h, samedi et dimanche de 9 h à 17 h.', 'Ouvrir le calendrier'],
  en: ['Free 30-minute consultation', 'Montréal time · Monday to Friday, 4–9 pm. Saturday and Sunday, 9 am–5 pm.', 'Open booking calendar'],
  zh: ['30 分钟免费咨询', '按蒙特利尔时间。周一至周五 16:00–21:00，周六、周日 09:00–17:00。', '打开预约日历']
};
let savedLanguage;
try { savedLanguage = localStorage.getItem('neo-language'); } catch {}
const language = [document.body.dataset.language, new URLSearchParams(location.search).get('lang'), savedLanguage,
  ...navigator.languages.map(tag => tag.split('-')[0])].find(tag => Object.hasOwn(copy, tag)) || 'fr';
const [title, hours, openCalendar] = copy[language];
document.documentElement.lang = language;
document.title = title + ' · Neo-IVY Education';
document.querySelector('h1').textContent = title;
document.querySelector('#hours').textContent = hours;
if (!document.body.dataset.language) document.querySelector('#home').href = '../' + language + '/';
const link = document.querySelector('#open-calendar');
const url = new URL(link.href);
url.searchParams.set('hl', language === 'zh' ? 'zh_CN' : language);
link.href = url.href;
link.textContent = openCalendar;
url.searchParams.set('gv', 'true');
const frame = document.createElement('iframe');
frame.title = title;
frame.src = url.href;
document.querySelector('#calendar').append(frame);