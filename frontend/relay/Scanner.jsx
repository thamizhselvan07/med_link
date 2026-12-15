import React,{useEffect,useRef,useState} from 'react'
import {ScanLine,Camera,ArrowRight} from 'lucide-react'
import jsQR from 'jsqr'
import {decode} from './pass.mjs'

export default function Scanner({ta,accept}){
  const t=(a,b)=>ta?b:a
  const video=useRef(null)
  const [active,start]=useState(false)
  const [digits,type]=useState('')
  const [error,report]=useState('')
  useEffect(()=>{
    if(!active)return
    let cancelled=false,stream,timer
    const camera=video.current
    const stop=()=>stream?.getTracks().forEach(track=>track.stop())
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const scan=()=>{
      if(cancelled)return
      if(camera.readyState>=2&&camera.videoWidth){
        const side=Math.min(camera.videoWidth,camera.videoHeight)
        const w=canvas.width=canvas.height=Math.min(550,side)
        ctx.drawImage(camera,(camera.videoWidth-side)/2,(camera.videoHeight-side)/2,side,side,0,0,w,w)
        const code=jsQR(ctx.getImageData(0,0,w,w).data,w,w,{inversionAttempts:'dontInvert'})?.data
        if(code){
          const pass=code.startsWith('MH:')&&decode(code.slice(3))
          if(pass){stop();accept(pass);return}
          report('invalid')
        }
      }
      timer=setTimeout(scan,180)
    }
    async function open(){
      try{
        stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
        if(cancelled){stop();return}
        camera.srcObject=stream
        await camera.play()
        scan()
      }catch{if(!cancelled){report('denied');start(false)}}
    }
    const hide=()=>{if(document.hidden){stop();start(false)}}
    document.addEventListener('visibilitychange',hide)
    open()
    return ()=>{cancelled=true;stop();clearTimeout(timer);document.removeEventListener('visibilitychange',hide)}
  },[active])
  return <>
    <h2>{t('Read a patient pass','உதவி அட்டையைப் படிக்கவும்')}</h2>
    <p>{t('Scan the other screen or enter its five digits. Camera frames stay on this device.','மற்ற திரையை ஸ்கேன் செய்யவும் அல்லது ஐந்து இலக்கங்களை உள்ளிடவும். படம் இச்சாதனத்தில் மட்டுமே இருக்கும்.')}</p>
    {active?<div className="camera"><video ref={video} muted playsInline/><ScanLine size={96}/></div>:null}
    <button className="action" onClick={()=>{report('');start(!active)}}><Camera/>{active?t('Stop camera','நிறுத்து'):t('Open camera','கேமராவைத் திற')}</button>
    <form onSubmit={e=>{e.preventDefault();const pass=decode(digits);if(pass)accept(pass);else report('invalid')}}>
      <label htmlFor="digits">{t('Pass code','அட்டைக் குறியீடு')}</label>
      <div className="row"><input id="digits" placeholder="00000" inputMode="numeric" autoComplete="off" maxLength={5} value={digits} onChange={e=>{type(e.target.value.replace(/\D/g,''));report('')}}/>
      <button className="action">{t('Read','படி')} <ArrowRight/></button></div>
    </form>
    {error&&<p role="alert">{error==='denied'?t('Camera unavailable. Use the five digits instead.','கேமரா கிடைக்கவில்லை. ஐந்து இலக்கங்களை உள்ளிடவும்.'):t('Invalid pass. Check the code and try again.','குறியீட்டைச் சரிபார்த்து மீண்டும் முயலுங்கள்.')}</p>}
  </>
}
