import React,{useEffect,useRef,useState} from 'react'
import {Check,X,Repeat,PenLine,Languages,Accessibility,MapPin,Users,ClipboardList,Hand,Volume2,ArrowLeft} from 'lucide-react'
import {needs} from './model.mjs'
import './board.css'

const phrases=[
  ['Yes','ஆம்','Yes, I understand.','ஆம், புரிகிறது.'],
  ['No','இல்லை','No. Please check with me again.','இல்லை. மீண்டும் என்னிடம் கேளுங்கள்.'],
  ['Repeat','மீண்டும்','Please say that again slowly.','மெதுவாக மீண்டும் சொல்லுங்கள்.'],
  ['Pause','காத்திருங்கள்','Please give me a moment.','சிறிது நேரம் கொடுங்கள்.'],
  ...needs
]
const symbols=[Check,X,Repeat,Hand,Languages,Accessibility,PenLine,MapPin,ClipboardList,Users]

export default function Board({ta}){
  const [selected,choose]=useState(null)
  const [error,report]=useState(false)
  const dialog=useRef(null)
  const t=(en,tm)=>ta?tm:en
  const audio=useRef(null)
  const stop=()=>{if(audio.current){audio.current=null;window.speechSynthesis?.cancel()}}
  useEffect(()=>{
    const hide=()=>{if(document.hidden){stop();dialog.current?.close()}}
    document.addEventListener('visibilitychange',hide)
    return ()=>{stop();document.removeEventListener('visibilitychange',hide)}
  },[])
  function play(tamil){
    stop()
    const engine=window.speechSynthesis
    const voice=engine?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(tamil?'ta-':'en-'))
    if(!voice){report(true);return}
    report(false)
    const msg=new SpeechSynthesisUtterance(phrases[selected][tamil?3:2])
    audio.current=msg
    msg.voice=voice
    msg.lang=voice.lang
    msg.rate=.86
    msg.onerror=()=>{if(audio.current===msg)report(true)}
    msg.onend=()=>{if(audio.current===msg)audio.current=null}
    engine.speak(msg)
  }
  return <div className="talk">
    <div className="talk-grid">{phrases.map(([en,tm],i)=>{
      const Icon=symbols[i]
      return <button key={en} onClick={()=>{choose(i);report(false);dialog.current.showModal();window.speechSynthesis?.getVoices()}}>
        <Icon aria-hidden="true"/><span>{t(en,tm)}</span>
      </button>
    })}</div>
    <dialog ref={dialog} aria-label={t('Show this message','செய்தியைக் காட்டு')} onClose={()=>{stop();choose(null)}}>
      <button className="talk-back" onClick={()=>dialog.current.close()}><ArrowLeft/>{t('Back to board','திரும்பு')}</button>
      {selected!==null&&<>
        <div aria-live="polite">
          <strong lang={ta?'ta':'en'}>{phrases[selected][ta?3:2]}</strong>
          <strong lang={ta?'en':'ta'}>{phrases[selected][ta?2:3]}</strong>
        </div>
        <p>{t('Play aloud using an installed voice','சாதனக் குரலில் கேட்கவும்')}</p>
        <div className="talk-audio">{['English','தமிழ்'].map((s,i)=><button lang={i?'ta':'en'} key={s} onClick={()=>play(i===1)}><Volume2/>{s}</button>)}</div>
        {error&&<p role="status">{t('Local voice unavailable. Show the text instead.','சாதனக் குரல் இல்லை. திரையைக் காட்டுங்கள்.')}</p>}
      </>}
    </dialog>
  </div>
}
