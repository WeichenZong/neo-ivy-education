const available = ['fr','en','zh'];
if (document.body.dataset.entry === 'root') {
 let saved;
 try { saved = localStorage.getItem('neo-language'); } catch {}
 const preferred = (navigator.languages || [navigator.language]).map(v=>v.split('-')[0]).find(v=>available.includes(v));
 const language = available.includes(saved) ? saved : preferred || 'fr';
 location.replace('./'+language+'/'+location.search+location.hash);
}
for (const link of document.querySelectorAll('[data-lang]')) {
 link.addEventListener('click',()=>{
  try {localStorage.setItem('neo-language',link.dataset.lang);} catch {}
  link.hash = location.hash;
 });
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){entry.target.classList.add('enter');observer.unobserve(entry.target);}
 });
 document.querySelectorAll('.item,.lead').forEach(node=>observer.observe(node));
}
