import React from 'react'
import {Link} from 'react-router-dom'
import {ArrowRight,ScanLine,Languages,ClipboardList,MessagesSquare,ShieldCheck,WifiOff,ChevronDown} from 'lucide-react'
import {Brand} from './Login'
import Board from '../../relay/Board'
import {useLanguage} from '../contexts/LanguageContext'
import './landing.css'

export default function LandingPage(){
    const {language,changeLanguage}=useLanguage()
    const ta=language==='ta', t=(en,tm)=>ta?tm:en
    return <div className="arrival" lang={ta?'ta':'en'}>
      <header><Brand/><div>
        <button onClick={()=>changeLanguage(ta?'en':'ta')}><Languages size={19}/>{t('தமிழ்','English')}</button>
        <Link to="/login">{t('Portal','உள்நுழைவு')} <ArrowRight size={17}/></Link>
      </div></header>
      <main>
        <div className="arrival-hero">
          <section>
            <span className="arrival-label">MedHub+ Relay</span>
            <h1>{t('Ask for help','உதவி கேட்க')} <em>{t('without speaking.','பேச வேண்டியதில்லை.')}</em></h1>
            <p>{t('Choose what you need in English, Tamil or Tanglish. Show a bilingual pass at the hospital desk, even when the network drops.','தமிழ், ஆங்கிலம் அல்லது தங்கிலீஷில் உதவி கேளுங்கள். இருமொழி அட்டையை வரவேற்பில் காட்டுங்கள்.')}</p>
            <div className="arrival-actions">
              <a href={ta?'/relay/?lang=ta':'/relay/'}>{t('Create access pass','அட்டை உருவாக்கு')}<ArrowRight size={19}/></a>
              <a href={ta?'/relay/?desk=1&lang=ta':'/relay/?desk=1'}><ScanLine size={19}/>{t('Scan a pass','ஸ்கேன் செய்க')}</a>
            </div>
            <small><WifiOff size={17}/>{t('Open Relay online once and wait for “Ready offline”.','இணையத்தில் ரிலேவைத் திறந்து “இணையமின்றி தயார்” வரும் வரை காத்திருக்கவும்.')}</small>
          </section>
          <section className="arrival-board">
            <h2><MessagesSquare/>{t('Quick communication','விரைவு உரையாடல்')}</h2>
            <p>{t('Tap a message to show it in both languages.','இரு மொழிகளிலும் காட்ட ஒரு செய்தியைத் தொடவும்.')}</p>
            <Board ta={ta}/>
          </section>
        </div>
        <div className="arrival-services">
          <Link to="/patient/start"><ClipboardList/><span>{t('Walk-in check-in','நேரடி பதிவு')}<small>{t('Start a fictional visit','மாதிரி வருகை')}</small></span><ArrowRight/></Link>
          <Link to="/login?role=patient"><ShieldCheck/><span>{t('Patient portal','நோயாளி தளம்')}<small>{t('Appointments and reports','சந்திப்புகள் மற்றும் அறிக்கைகள்')}</small></span><ArrowRight/></Link>
          <Link to="/login?role=receptionist"><ScanLine/><span>{t('Staff workspace','பணியாளர் தளம்')}<small>{t('Reception, nursing and clinical teams','வரவேற்பு மற்றும் மருத்துவக் குழு')}</small></span><ArrowRight/></Link>
        </div>
        <details><summary>{t('What does a pass share?','அட்டையில் என்ன பகிரப்படும்?')}<ChevronDown/></summary><p>{t('Anyone with the code can read your selected requests and display language. The pass excludes your typed words. It does not book assistance. Use fictional details only.','குறியீட்டை அறிந்தவர் உங்கள் தேர்வுகள் மற்றும் மொழியைப் படிக்கலாம். நீங்கள் எழுதிய சொற்கள் பகிரப்படாது. இது முன்பதிவு அல்ல. கற்பனைத் தகவல்கள் மட்டும்.')}</p></details>
      </main>
    </div>
}
