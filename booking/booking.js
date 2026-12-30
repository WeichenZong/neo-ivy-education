'use strict'
;(() => {
  const words = {
    zh: ['选择咨询时间','蒙特利尔时间','更早日期','更晚日期','怎么称呼你','回电号码','确认预约咨询','请核对称呼和回电号码','资料仅供管理员联系。未成年人请由家长预约。','未来两周暂无空位，请致电学校。','暂时无法查看预约，请重试或致电学校。','重试','咨询已预约','请保存私人链接，预约开始前可凭链接改期或取消。请勿转发。','复制私人链接','已复制私人链接','改期','取消咨询','确定取消这次咨询？','保留预约','确认取消咨询','咨询已取消','重新预约咨询','选择新的咨询时间','确认改期','保留原时间','咨询时段已更新，请重新核对。','请稍后重试或致电学校确认。','当地时间','私人链接','预约已开始。如有疑问，请致电学校。','正在核对预约…','预约结果暂时无法确认。请重试查询或致电学校。'],
    en: ['Choose a time','Montréal time','Earlier dates','Later dates','Your name','Phone number','Book consultation','Check your name and phone number.','Only school administrators use these details to call you. A parent should book for a minor.','No openings in the next two weeks. Please call us.','We couldn’t load the calendar. Try again or call us.','Try again','Consultation booked','Save your private link to reschedule or cancel before the call. Keep it private.','Copy private link','Private link copied','Reschedule','Cancel consultation','Cancel this consultation?','Keep booking','Confirm cancellation','Consultation cancelled','Book another consultation','Choose a new time','Confirm new time','Keep original time','Availability changed. Check the date and time again.','Try again later or call the school to confirm.','Your local time','Private link','Your appointment has started. Please call us if you need help.','Checking your appointment…','We couldn’t confirm the result. Check again or call us.'],
    fr: ['Choisir un créneau','Heure de Montréal','Dates précédentes','Dates suivantes','Votre nom','Numéro de téléphone','Réserver la consultation','Vérifiez votre nom et votre numéro de téléphone.','Seule l’administration utilisera ces renseignements pour vous appeler. Pour un mineur, un parent doit réserver.','Aucune disponibilité dans les deux prochaines semaines. Appelez-nous.','Calendrier indisponible. Réessayez ou appelez-nous.','Réessayer','Consultation réservée','Gardez ce lien privé pour modifier ou annuler votre réservation avant l’appel. Ne le partagez pas.','Copier le lien privé','Lien privé copié','Reporter','Annuler la consultation','Annuler cette consultation ?','Garder la réservation','Confirmer l’annulation','Consultation annulée','Réserver une autre consultation','Choisir un autre créneau','Confirmer le nouveau créneau','Garder le créneau initial','Les disponibilités ont changé. Vérifiez la date et l’heure.','Réessayez plus tard ou appelez l’école pour confirmer.','Votre heure locale','Lien privé','Le rendez-vous a commencé. Appelez-nous au besoin.','Vérification de la réservation…','Impossible de confirmer le résultat. Vérifiez de nouveau ou appelez-nous.']
  }
  const lang = document.body.dataset.language
  const t = words[lang]
  const locale = document.documentElement.lang
  const source = new URLSearchParams(location.search).get('from') === 'maps' ? 'maps' : 'website'
  const target = 'https://neo-ivy-booking.neo-ivy-education.workers.dev/consultations'
  const root = document.querySelector('#calendar')
  const key = 'ivy.consultation'
  const incoming = new URLSearchParams(location.hash.slice(1)).get('manage')
  if (incoming) history.replaceState(null, '', location.pathname + location.search)
  let token = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(incoming) ? incoming : null
  try { token ||= sessionStorage.getItem(key) } catch {}
  token ||= crypto.randomUUID()
  const remember = () => { try { sessionStorage.setItem(key, token) } catch {} }
  if (incoming) remember()
  let data, date, selected, changing = false, cancelling = false, busy = false
  let name = '', phone = ''
  const node = (tag, label, className) => {
    const item = document.createElement(tag)
    if (label) item.textContent = label
    if (className) item.className = className
    return item
  }
  const button = (label, click, style = '') => {
    const el = node('button',label,style)
    el.type = 'button'
    el.addEventListener('click',()=>{ if(!busy) click(el) })
    return el
  }
  const day = (date, options) => new Intl.DateTimeFormat(locale,{timeZone:'UTC',...options}).format(new Date(date+'T12:00Z'))
  function instant(slot) {
    const noon = Date.parse(slot.date+'T12:00Z')
    const hours = new Intl.DateTimeFormat('en-GB',{timeZone:'America/Toronto',hour:'2-digit',hourCycle:'h23'}).format(noon)
    return Date.parse(slot.date+'T'+slot.start+':00Z') + (12-Number(hours))*3600000
  }
  function summary(slot) {
    const wrap = node('div','','summary')
    wrap.append(node('strong',day(slot.date,{dateStyle:'full'})),node('span',slot.start+'–'+slot.end+' · '+t[1]))
    const time = instant(slot)
    if (new Date(time).getTimezoneOffset() !== (time-Date.parse(slot.date+'T'+slot.start+':00Z'))/60000) {
      const fmt = new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short'})
      wrap.append(node('small',t[28]+' · '+fmt.formatRange(new Date(time),new Date(time+1800000))))
    }
    return wrap
  }
  function fields(form) {
    const group = node('div','','fields')
    for (const [type,title,value] of [['text',t[4],name],['tel',t[5],phone]]) {
      const label = node('label',title)
      const input = node('input')
      input.type = type
      input.autocomplete = type === 'text' ? 'name' : 'tel'
      input.maxLength = type === 'text' ? 60 : 28
      input.required = true
      input.value = value
      input.addEventListener('input',()=>{ if(type==='text') name=input.value; else phone=input.value })
      label.append(input)
      group.append(label)
    }
    const trap = node('input')
    trap.name = 'company'
    trap.tabIndex = -1
    trap.hidden = true
    trap.autocomplete = 'off'
    form.append(group,trap,node('p',t[8],'notice'))
  }
  function picker(form) {
    const days = [...new Set(data.available.map(slot=>slot.date))]
    if (!days.includes(date)) date = days[0]
    if (!date) return form.append(node('p',t[9]))
    const pos = Math.floor(days.indexOf(date)/4)*4
    const pick = d => { date=d; selected=undefined; render(); root.querySelector('.dates [aria-pressed=true]')?.focus({preventScroll:true}) }
    const dates = node('div','','dates')
    const previous = button('‹',()=>pick(days[pos-4]))
    const next = button('›',()=>pick(days[pos+4]))
    previous.setAttribute('aria-label',t[2]); next.setAttribute('aria-label',t[3])
    previous.disabled = !pos; next.disabled = pos+4>=days.length
    dates.append(previous)
    for (const d of days.slice(pos,pos+4)) {
      const btn = button('',()=>pick(d))
      btn.setAttribute('aria-label',d)
      btn.setAttribute('aria-pressed',String(date===d))
      btn.append(node('small', day(d,{weekday:'short'})),node('strong',lang==='fr'?d.slice(8)+'/'+d.slice(5,7):day(d,{month:'numeric',day:'numeric'})))
      dates.append(btn)
    }
    dates.append(next)
    const times = node('div','','times')
    for (const slot of data.available.filter(s=>s.date===date)) {
      const btn = button(slot.start,()=>{
        selected=slot
        render()
        const active=root.querySelector('.times [aria-pressed=true]')
        active.focus({preventScroll:true})
        const detail=root.querySelector('.summary')
        if (detail.getBoundingClientRect().bottom>window.innerHeight-90) detail.scrollIntoView({block:'center'})
      })
      btn.setAttribute('aria-pressed',String(slot===selected))
      times.append(btn)
    }
    form.append(dates,times)
    if (selected) {
      form.append(summary(selected))
      if (!changing) fields(form)
      const submit=node('button',changing?t[24]:t[6],'btn primary')
      submit.type='submit'
      form.append(submit)
    }
  }
  function render(message='') {
    const booked=data?.reservation
    const form=node('form')
    const status=node('p',message,'error')
    status.setAttribute('role','alert')
    root.replaceChildren(form)
    root.setAttribute('aria-busy','false')
    if(!data) {
      form.append(status,button(t[11],()=>sync('read')))
    } else if(data.cancelled) {
      form.append(node('h2',t[21]),button(t[22],()=>{
        token=crypto.randomUUID()
        remember()
        sync('read')
      },'btn primary'))
    } else if(booked && !changing) {
      form.append(node('h2',cancelling?t[18]:t[12]),summary(booked),status)
      const actions=node('div','','actions')
      if (instant(booked)<=Date.now()) {
        form.append(node('p',t[30]))
      } else if(cancelling) {
        actions.append(button(t[20],()=>sync('cancel'),'danger'),button(t[19],()=>{cancelling=false;render()}))
      } else {
        form.append(node('p',t[13]),button(t[14],async el=>{
          const link=location.origin+location.pathname+'#manage='+token
          try { await navigator.clipboard.writeText(link); el.textContent=t[15] }
          catch {
            if (form.querySelector('input')) return
            const manual=node('input')
            manual.readOnly=true
            manual.value=link
            manual.setAttribute('aria-label',t[29])
            el.after(manual)
            manual.select()
          }
        },'save-link'))
        actions.append(button(t[16],()=>{date=booked.date;changing=true;render()},'btn primary'),
          button(t[17],()=>{cancelling=true;render()}))
      }
      form.append(actions)
    } else {
      form.append(node('h2',changing?t[23]:t[0]),node('p',t[1]),status)
      picker(form)
      if (changing) form.append(button(t[25],()=>{changing=false;selected=undefined;render()}))
      form.onsubmit=e=>{
        e.preventDefault()
        if(!selected || busy) return
        if(!booked && (!name.trim() || !/^\+?[\d .()-]{7,28}$/.test(phone.trim()) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')))) {
          status.textContent=t[7]
          status.scrollIntoView({block:'nearest'})
          return
        }
        sync(booked?'move':'book',form.elements.namedItem('company')?.value)
      }
    }
  }
  async function request(mode, company) {
    const details = mode==='book' ? { language:lang,source,phone,name,company } : {}
    const time = ['move','book'].includes(mode) ? {date:selected.date,start:selected.start} : {}
    const res=await fetch(target,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),
      body:JSON.stringify({token,mode,...details,...time,revision:data?.reservation?.revision})})
    if(!res.ok) throw res.status
    const result=await res.json()
    if(!Array.isArray(result?.available))throw Error()
    return result
  }
  async function sync(mode,company) {
    if(busy) return
    busy=true
    remember()
    root.setAttribute('aria-busy','true')
    root.querySelectorAll('button,input').forEach(el=>el.disabled=true)
    const progress=node('p',t[31])
    progress.setAttribute('role','status')
    root.append(progress)
    let message=''
    try {
      data=await request(mode,company)
      name=phone=''
    } catch(e) {
      if(mode==='read') { data=null; message=t[10] }
      else {
        try {
          data=await request('read')
          message=t[e===409?26:e===400?7:e===429?27:32]
        } catch { data=null;message=t[32] }
      }
    } finally {
      changing=cancelling=busy=false
      selected=undefined
      render(message)
      if(mode!=='read')root.scrollIntoView({block:'nearest'})
    }
  }
  sync('read')
})()
