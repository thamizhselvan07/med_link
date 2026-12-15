import React from 'react'
import {Link} from 'react-router-dom'
import {Brand} from '../Login'
import {useLanguage} from '../../contexts/LanguageContext'
export default function WelcomeScreen(){
 const {language,changeLanguage}=useLanguage()
 const ta=language==='ta'
 return <div className="entry" lang={ta?'ta':'en'}>
  <header><Brand/><button className="secondary" onClick={()=>changeLanguage(ta?'en':'ta')}>{ta?'English':'தமிழ்'}</button></header>
  <main className="portal-card mx-auto mt-10 max-w-xl space-y-6">
    <h1 className="text-3xl font-bold">{ta?'நேரடி பதிவு':'Walk-in check-in'}</h1>
    <p>{ta?'கற்பனைத் தகவல்களை மட்டும் பயன்படுத்தவும். இது மருத்துவ சேவை அல்ல.':'Use fictional details only. This practice visit does not contact a hospital.'}</p>
    <Link className="primary" to="/patient/form">{ta?'பதிவைத் தொடங்கு':'Start check-in'}</Link>
    <a className="secondary" href={ta?'/relay/?lang=ta':'/relay/'}>{ta?'உதவி அட்டை உருவாக்கு':'Create a bilingual access pass'}</a>
  </main>
 </div>
}
