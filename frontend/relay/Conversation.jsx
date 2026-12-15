import React,{useEffect,useRef,useState} from 'react'
import {Mic,Volume2} from 'lucide-react'
import {urgent} from './guard.mjs'

// Fixed translations only. Never manufacture a translation for an unknown phrase.
const replies=[
 ['Please take a seat','தயவுசெய்து உட்காருங்கள்'],
 ['Please wait here','தயவுசெய்து இங்கே காத்திருங்கள்'],
 ['Please follow me','தயவுசெய்து என்னுடன் வாருங்கள்'],
 ['Please show your pass','உங்கள் அட்டையைக் காட்டுங்கள்'],
 ['Do you need help','உங்களுக்கு உதவி வேண்டுமா'],
 ['Please point to what you need','உங்களுக்கு என்ன தேவை என்று சுட்டிக்காட்டுங்கள்'],
 ['Can you repeat that','மீண்டும் சொல்ல முடியுமா'],
 ['Do you understand','உங்களுக்குப் புரிகிறதா']
]
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[.,?!]/g,'').trim().replace(/\s+/g,' ')
export function Aloud({en,tm,ta}){
 const [error,set]=useState(false)
 const current=useRef(null)
 useEffect(()=>{
   const stop=()=>{if(current.current){current.current=null;window.speechSynthesis?.cancel()}}
   window.speechSynthesis?.getVoices()
   document.addEventListener('visibilitychange',stop)
   return ()=>{stop();document.removeEventListener('visibilitychange',stop)}
 },[en,tm])
 function play(lang,text){
   const engine=window.speechSynthesis
   const voice=engine?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang+'-'))
   if(!voice){set(true);return}
   engine.cancel()
   set(false)
   const msg=new SpeechSynthesisUtterance(text)
   current.current=msg
   msg.voice=voice
   msg.lang=voice.lang
   msg.rate=.88
   msg.onerror=()=>{if(current.current===msg)set(true)}
   msg.onend=()=>{if(current.current===msg)current.current=null}
   engine.speak(msg)
 }
 return <div className="aloud">
   {en&&<button lang="en" onClick={()=>play('en',en)}><Volume2/> English</button>}
   {tm&&<button lang="ta" onClick={()=>play('ta',tm)}><Volume2/> தமிழ்</button>}
   {error&&<p role="status">{ta?'குரல் கிடைக்கவில்லை. திரையைக் காட்டவும்.':'Local voice unavailable. Show the screen instead.'}</p>}
 </div>
}

export function Listen({ta,onText}){
 const [state,status]=useState('')
 const active=useRef(null)
 const t=(en,tm)=>ta?tm:en
 function stop(){
   const old=active.current
   active.current=null
   old?.abort?.()
   status('')
 }
 useEffect(()=>{
   const hide=()=>{if(document.hidden)stop()}
   document.addEventListener('visibilitychange',hide)
   return ()=>{stop();document.removeEventListener('visibilitychange',hide)}
 },[])
 async function begin(lang){
   stop()
   const token={}
   active.current=token
   status('busy')
   try{
     const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
     if(!Recognition?.available||!('processLocally' in Recognition.prototype))throw Error()
     const available=await Recognition.available({langs:[lang],processLocally:true})
     if(active.current!==token)return
     if(available!=='available')throw Error()
     const rec=new Recognition()
     rec.processLocally=true
     if(rec.processLocally!==true)throw Error()
     rec.lang=lang
     rec.interimResults=false
     token.abort=()=>rec.abort()
     rec.onresult=e=>{
       if(active.current!==token)return
       const text=e.results[0][0].transcript
       stop()
       onText(text)
     }
     rec.onerror=()=>{if(active.current===token){stop();status('failed')}}
     rec.onend=()=>{if(active.current===token)stop()}
     status('listening')
     rec.start()
   }catch{if(active.current===token){stop();status('failed')}}
 }
 return <div className="listen">
   {state==='busy'||state==='listening'?<button onClick={stop}>{state==='busy'?t('Checking device','சரிபார்ப்பு'):t('Listening','கேட்கிறது')} · {t('Stop','நிறுத்து')}</button>:<>
     <button onClick={()=>begin('en-US')}><Mic/> English</button>
     <button onClick={()=>begin('ta-IN')}><Mic/> தமிழ்</button>
   </>}
   {state==='failed'&&<p role="status">{t('Offline microphone unavailable. Check permissions and installed language packs, or type or tap below.','சாதனத்தில் குரல் உள்ளீடு கிடைக்கவில்லை. எழுதவும் அல்லது தேர்வு செய்யவும்.')}</p>}
 </div>
}

export function Conversation({ta,alarm,reply}){
 const [text,type]=useState('')
 const t=(en,tm)=>ta?tm:en
 function input(value){if(urgent(value))alarm();else type(value.slice(0,240))}
 const pair=replies.find(row=>row.some(x=>normalize(x)===normalize(text)))
 return <>
   <h2>{t('Staff message','பணியாளர் செய்தி')}</h2>
   <p>{t('Speak one phrase with an installed offline language pack, type or tap. Check captions together. Only listed phrases have translations.','சாதனத்தில் பேசவும், எழுதவும் அல்லது தொடவும். பட்டியலில் உள்ளவற்றுக்கு மட்டும் மொழிபெயர்ப்பு உண்டு.')}</p>
   <Listen ta={ta} onText={input}/>
   <textarea maxLength={240} rows={2} autoComplete="off" spellCheck={false} aria-label={t('Staff caption','பணியாளர் உரை')} value={text} onChange={e=>input(e.target.value)}/>
   {text.trim()&&<div role="status" className="caption">
     {pair?<><strong lang="ta">{pair[1]}</strong><span lang="en">{pair[0]}</span></>:<><strong>{text}</strong><small>{t('Original only · Check with staff','மூல உரை மட்டும் · சரிபார்க்கவும்')}</small></>}
     <button onClick={()=>type('')}>{t('Clear','அழி')}</button>
   </div>}
   <button className="action" onClick={reply}>{t('Patient reply','நோயாளியின் பதில்')}</button>
   <div className="phrases">{replies.map(([en,tm])=><button key={en} onClick={()=>input(en)}>{t(en,tm)}</button>)}</div>
 </>
}
