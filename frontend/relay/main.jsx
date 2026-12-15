import {urgent} from './guard.mjs'
import {save,restore,forget,ttl} from './session.mjs'
import {Listen,Conversation,Aloud} from './Conversation'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Activity,ArrowRight,Languages,Accessibility,PenLine,MapPin,ClipboardList,Users,Check,ScanLine,ShieldCheck,ArrowLeft,Smartphone,CheckCircle2,Ticket,Download,RotateCcw,ChevronRight} from 'lucide-react'
import QRCode from 'qrcode'
import {needs,suggest} from './model.mjs'
import {encode} from './pass.mjs'
import Board from './Board'
import Scanner from './Scanner'
import './style.css'

const icons=[Languages,Accessibility,PenLine,MapPin,ClipboardList,Users]
const samples=['I need a wheelchair and help with my form','தமிழில் பேசுங்கள், வழி காட்டுங்கள்','Tamil la pesunga, nadakka mudiyala']
const params=new URLSearchParams(location.search)
const compact=params.get('desk')==='1'
function QR({code}){
  const canvas=useRef(null)
  useEffect(()=>{QRCode.toCanvas(canvas.current,'MH:'+code,{width:216,margin:4,errorCorrectionLevel:'M',color:{dark:'#092c3b'}})},[code])
  return <div className="qr"><canvas ref={canvas} aria-label={'Relay QR '+code}/><strong>{code}</strong></div>
}
function Requests({ids,ta}){
  return <ul className="requests">{ids.map(id=>{
    const Icon=icons[id]
    return <li key={id}><Icon/><div><strong lang={ta?'ta':'en'}>{needs[id][ta?3:2]}</strong><span lang={ta?'en':'ta'}>{needs[id][ta?2:3]}</span></div></li>
  })}</ul>
}
function Relay(){
  const [saved]=useState(()=>compact?null:restore())
  const [expiry,expires]=useState(saved?.until||0)
  const [volatile,temporary]=useState(false)
  const [ta,lang]=useState(saved?.ta??(params.get('lang')==='ta'))
  const [screen,setScreen]=useState(compact?'scan':saved?'pass':'make')
  const card=useRef(null)
  const [text,edit]=useState('')
  const [chosen,select]=useState(saved?.ids||[])
  const [result,setResult]=useState(null)
  const [received,read]=useState(null)
  const [offline,cache]=useState(false)
  const [install,prompt]=useState(null)
  const [online,network]=useState(navigator.onLine)
  const [checked,check]=useState([])
  const t=(a,b)=>ta?b:a
  const staff=['scan','review','done'].includes(screen)
  function go(to){
    setScreen(to)
    requestAnimationFrame(()=>{
      const heading=card.current?.querySelector('h2')
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
      card.current?.scrollIntoView({block:'start'})
    })
  }
  function discard(){forget();expires(0);temporary(false)}
  function reset(to){discard();edit('');select([]);setResult(null);check([]);read(null);go(to)}
  useEffect(()=>{
    const connection=()=>network(navigator.onLine)
    const ask=e=>{e.preventDefault();prompt(e)}
    addEventListener('beforeinstallprompt',ask)
    addEventListener('online',connection);addEventListener('offline',connection)
    if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(async()=>{
      const files=await Promise.all([...document.querySelectorAll('script[type=module],link[rel=stylesheet],link[rel=modulepreload]')].map(e=>caches.match(e.src||e.href)))
      const page=await caches.match('/relay/index.html',{ignoreSearch:true})
      cache(Boolean(page)&&files.every(Boolean))
    }).catch(()=>{})
    return ()=>{removeEventListener('beforeinstallprompt',ask);removeEventListener('online',connection);removeEventListener('offline',connection)}
  },[])
  useEffect(()=>{document.documentElement.lang=ta?'ta':'en'},[ta])
  useEffect(()=>{
    if(!expiry)return
    const verify=()=>{if(Date.now()>=expiry)reset('make')}
    const timer=setTimeout(verify,Math.max(0,expiry-Date.now()))
    document.addEventListener('visibilitychange',verify)
    window.addEventListener('pageshow',verify)
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',verify);window.removeEventListener('pageshow',verify)}
  },[expiry])
  function alarm(){
    reset('urgent')
    window.speechSynthesis?.cancel()
    navigator.vibrate?.([180,100,180])
    window.scrollTo(0,0)
  }
  function input(value,match=false){
    if(urgent(value)){alarm();return}
    edit(value.slice(0,240));setResult(null)
    if(match)analyze(value)
  }
  function create(){
    const until=save(encode(chosen,ta))
    temporary(!until)
    expires(until||Date.now()+ttl)
    edit('');setResult(null);go('pass')
  }
  function analyze(value){
    if(urgent(value)){alarm();return}
    const ids=suggest(value)
    setResult({ids})
  }
  const toggle=(id,ids,update)=>update(ids.includes(id)?ids.filter(i=>i!==id):[...ids,id])
  const accept=p=>{read(p);check([]);go('review')}
  if(screen==='urgent')return <main className="urgent" role="alert">
    <h1 lang="en">Call staff now</h1>
    <h2 lang="ta">உடனே மருத்துவப் பணியாளரை அழைக்கவும்</h2>
    <p lang="en">Show this screen to someone nearby. Get immediate help from hospital staff or local emergency services. No call has been made.</p>
    <p lang="ta">இந்தத் திரையை அருகில் உள்ளவரிடம் காட்டுங்கள். உடனே உதவி பெறுங்கள். அழைப்பு எதுவும் செய்யப்படவில்லை.</p>
    <Aloud ta={ta} en="Please call hospital staff now. I need immediate help." tm="உடனே மருத்துவப் பணியாளரை அழைக்கவும். எனக்கு இப்போது உதவி தேவை."/>
    <button onClick={()=>reset('make')}>{t('Dismiss and clear','மூடி அழிக்கவும்')}</button>
  </main>
  return <div className="frame">
    <header><a className="logo" href="/relay/"><Activity/>Relay</a><div className="row">
      {install&&<button aria-label="Install Relay" onClick={()=>{install.prompt();prompt(null)}}><Download/></button>}
      <button className="language" onClick={()=>{if(screen==="pass"){const until=expiry;lang(!ta);temporary(!save(encode(chosen,!ta),until))}else lang(!ta)}}><Languages/>{ta?'English':'தமிழ்'}</button>
    </div></header>
    <main>
      <div className="intro">
        <div className="eyebrow"><span/> {t('RELAY  /  ACCESS SUPPORT','ரிலே  /  அணுகல் உதவி')}</div>
        <h1>{t('Ask for help','உதவி கேட்க')}<br/> <em>{t('without speaking.','பேச வேண்டியதில்லை.')}</em></h1>
        <p>{t('Turn your words into a bilingual pass. Show it at the desk, even when the network drops.','உங்கள் தேவைகளை இருமொழி அட்டையாக மாற்றுங்கள். இணையம் இல்லாமலும் அதை வரவேற்பில் காட்டலாம்.')}</p>
        <div className="device"><Smartphone/>{!online?t('Offline','இணையம் இல்லை'):offline?t('Ready offline','இணையமின்றி தயார்'):t('On-device matching','சாதனத்தில் இயங்கும்')}<i/> {t('No account','கணக்கு தேவையில்லை')}</div>
        <div className="desktop-note"><ShieldCheck/><p>{t('Only confirmed choices and language enter the code. Anyone with the code can read it.','தேர்வுகளும் மொழியும் மட்டும் குறியீட்டில் இருக்கும். குறியீடு உள்ளவர்கள் படிக்கலாம்.')}</p></div>
      </div>
      <section ref={card} className="card" aria-label="Relay">
        <button className="helpNow" onClick={alarm}>{t('Urgent help · Show staff','அவசர உதவி · திரையைக் காட்டு')}</button>
        <nav>
          <button aria-pressed={['make','pass'].includes(screen)} onClick={()=>{if(staff)reset('make');else if(screen!=='pass')go('make')}}><Ticket/>{t('Patient','நோயாளி')}</button>
          <button aria-pressed={staff} onClick={()=>{if(!staff)reset('scan')}}><ScanLine/>{t('Staff scanner','பணியாளர்')}</button>
          <button aria-pressed={screen==='board'} onClick={()=>{reset('board')}}>{t('Talk board','உரையாடல்')}</button>
          <button aria-pressed={screen==='talk'} onClick={()=>reset('talk')}>{t('Staff message','பணியாளர் செய்தி')}</button>
        </nav>
        {screen==='talk'&&<Conversation ta={ta} alarm={alarm} reply={()=>reset('make')}/>}
        {screen==='board'&&<>
          <h2>{t('Quick communication','விரைவு உரையாடல்')}</h2>
          <p>{t('Tap a message and show the screen.','ஒரு செய்தியைத் தொட்டு திரையைக் காட்டுங்கள்.')}</p>
          <Board ta={ta}/>
        </>}
        {screen==='make'&&<>
          <h2>{t('What would help today?','என்ன உதவி வேண்டும்?')}</h2>
          <p>{t('Choose below or type in English, Tamil or Tanglish. Leave out names and medical details.','கீழே தேர்வு செய்யவும் அல்லது தமிழ், ஆங்கிலம், தங்கிலீஷில் எழுதவும். பெயர், மருத்துவ விவரங்கள் வேண்டாம்.')}</p>
          <Listen ta={ta} onText={v=>input(v,true)}/>
          <textarea aria-label={t('Support request','உதவிக் கோரிக்கை')} maxLength={240} rows={2} spellCheck={false} autoComplete="off" placeholder={ta?'எ.கா. படிவம் நிரப்ப உதவி':'e.g. Tamil la pesunga, nadakka mudiyala'} value={text} onChange={e=>input(e.target.value)}/>
          <div className="samples"><span>{t('Try','உதாரணம்')}</span>{samples.map((s,i)=><button key={i} onClick={()=>{edit(s);analyze(s)}}>{['English','தமிழ்','Tanglish'][i]}</button>)}</div>
          <button className="suggest" disabled={!text.trim()} onClick={()=>analyze(text)}><Activity/>{t('Suggest support','உதவிகளைப் பரிந்துரை')}</button>
          {result&&<div className="match" role="status"><strong>{result.ids.length?t('Review the suggested options below.','பரிந்துரைகளைச் சரிபார்க்கவும்.'):t('No clear match. Choose manually.','சரியான பொருத்தம் இல்லை. நீங்களே தேர்வு செய்யவும்.')}</strong>
            {result.ids.length>0&&<Aloud ta={ta} en={result.ids.map(i=>needs[i][2]).join(' ')} tm={result.ids.map(i=>needs[i][3]).join(' ')}/>}</div>}
          <div className="section-label">{t('Select what to share','பகிர வேண்டியதைத் தேர்வு செய்க')} <b>{chosen.length}/6</b></div>
          <div className="choices">{needs.map((need,id)=>{
            const Icon=icons[id], active=chosen.includes(id),hint=result?.ids.includes(id)
            return <button key={id} className={hint?'hint':''} aria-pressed={active} onClick={()=>toggle(id,chosen,select)}><Icon/><span>{need[ta?1:0]}{hint&&<small>{t('Suggested','பரிந்துரை')}</small>}</span>{active&&<Check/>}</button>
          })}</div>
          <button className="action" disabled={!chosen.length} onClick={create}>{t('Create my pass','அட்டை உருவாக்கு')} <ArrowRight/></button>
        </>}
        {screen==='pass'&&<>
          <h2>{t('Show this to staff','பணியாளரிடம் காட்டவும்')}</h2>
          <p>{t('Scan with Relay or read the five digits. This code is visible to anyone who sees it.','ரிலே மூலம் ஸ்கேன் செய்யவும் அல்லது ஐந்து இலக்கங்களைப் படிக்கவும். குறியீடு அனைவருக்கும் தெரியும்.')}</p>
          <p role="status">{volatile?t('Storage unavailable. Reload clears this pass.','புதுப்பித்தால் அட்டை அழியும்.'):t('Saved in this tab until ','இந்தத் தாவலில் மட்டும் ')+new Date(expiry).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+t('. Clear after use. Copies of the code still work.',' வரை. பயன்படுத்தியதும் அழிக்கவும். நகல்கள் தொடர்ந்து செயல்படும்.')}</p>
          <QR code={encode(chosen,ta)}/>
          <Aloud ta={ta} en={chosen.map(i=>needs[i][2]).join(' ')} tm={chosen.map(i=>needs[i][3]).join(' ')}/>
          <Requests ids={chosen} ta={ta}/>
          <button className="action" onClick={()=>accept({ta,ids:chosen})}>{t('Hand phone to staff','பணியாளரிடம் போனைக் கொடு')}<ArrowRight/></button>
          <div className="between"><button onClick={()=>{discard();go('make')}}><ArrowLeft/>{t('Edit','திருத்து')}</button><button onClick={()=>reset('make')}>{t('Clear','அழி')}</button></div>
        </>}
        {screen==='scan'&&<Scanner ta={ta} accept={accept}/>}
        {screen==='review'&&<>
          <h2>{t('Confirm with the patient','நோயாளியிடம் உறுதி செய்க')}</h2>
          <p>{t('Check each request together. This does not book assistance.','ஒவ்வொரு தேவையையும் சரிபார்க்கவும். இது முன்பதிவு அல்ல.')}</p>
          {received.ids.map(id=><label className="verify" key={id}><input type="checkbox" checked={checked.includes(id)} onChange={()=>toggle(id,checked,check)}/><Requests ids={[id]} ta={ta}/></label>)}
          <button className="action" disabled={checked.length!==received.ids.length} onClick={()=>{if(chosen.length)forget();lang(received.ta);go('done')}}>{t('Show acknowledgement','உறுதியைக் காட்டு')}<Check/></button>
          <button className="plain" onClick={()=>chosen.length?go('pass'):reset('scan')}>{t('Go back','திரும்பு')}</button>
        </>}
        {screen==='done'&&<>
          <CheckCircle2 className="success"/>
          <h2>{t('Requests understood','தேவைகள் புரிந்தன')}</h2>
          <p>{t('These requests were reviewed on this screen. No service has been dispatched.','கோரிக்கைகள் இத்திரையில் சரிபார்க்கப்பட்டன. சேவை அனுப்பப்படவில்லை.')}</p>
          <Requests ids={received.ids} ta={received.ta}/>
          <button className="action" onClick={()=>reset(chosen.length?'make':'scan')}><RotateCcw/>{t('Clear & finish','அழித்து முடிக்கவும்')}</button>
        </>}
      </section>
    </main>
    <footer>{t('Accessibility prototype · Use fictional examples · No diagnosis or emergency dispatch','அணுகல் முன்மாதிரி · கற்பனைத் தகவல்கள் மட்டும் · மருத்துவ அல்லது அவசர சேவை அல்ல')}</footer>
  </div>
}
createRoot(document.getElementById('root')).render(<Relay/>)
