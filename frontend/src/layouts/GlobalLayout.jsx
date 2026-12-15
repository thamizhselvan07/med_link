import React,{useState} from 'react'
import {NavLink,Link,useLocation} from 'react-router-dom'
import {Home,Users,CalendarDays,FileText,Stethoscope,Activity,Bell,Repeat,LogOut,Menu,X,ClipboardList,Clock,Settings,UserPlus} from 'lucide-react'
import {Brand} from '../pages/Login'
import {useAuth} from '../contexts/AuthContext'
import {useLanguage} from '../contexts/LanguageContext'
import LanguageSwitcher from '../components/common/LanguageSwitcher'
const pt='/patient/portal'
const queue=['triage_queue','/triage-queue',ClipboardList]
const reports=['reports','/doctor/reports',FileText]
const nurse=['nurse','/nurse',Activity]
const reception=['reception','/reception',UserPlus]
const inbox=['notifications',pt+'/notifications',Bell]
const routes={
    patient:[['dashboard',pt,Home],['doctors',pt+'/doctors',Stethoscope],['appointments',pt+'/appointments',CalendarDays],['vitals',pt+'/health',Activity],['reports',pt+'/reports',FileText],['history',pt+'/history',Clock],inbox],
    doctor:[['dashboard','/doctor',Home],['appointments','/doctor/appointments',CalendarDays],['Schedule','/doctor/schedule',Clock],queue,reports,inbox],
    nurse:[nurse,queue],
    receptionist:[reception],
    admin:[['dashboard','/admin',Home],['patients','/admin/patients',Users],queue,nurse,reception,['doctor','/doctor',Stethoscope],reports,['Activity log','/activity',Clock]]
}
export default function GlobalLayout({children}){
    const {user,logout}=useAuth()
    const {t}=useLanguage()
    const {pathname}=useLocation()
    const [open,setOpen]=useState(false)
    if(!user)return null
    const links=routes[user.role]||[]
    return <div className="workspace" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
        <a className="sr-only focus:not-sr-only" href="#main">Skip to content</a>
        {open&&<button className="veil" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
        <aside id="side" className={open?'side expanded':'side'}>
            <div className="lineup"><Brand/><button aria-label="Close menu" className="mobile-nav" onClick={()=>setOpen(false)}><X/></button></div>
            <span className="eyebrow">{user.role} workspace</span>
            <nav>{[...links,['settings','/settings',Settings]].map(([key,url,Icon])=><NavLink end key={url} to={url} onClick={()=>setOpen(false)}><Icon size={19}/>{t(key).replaceAll('_',' ')}</NavLink>)}</nav>
            <footer>
                <Link to="/login"><Repeat size={18}/> Switch role</Link>
                <button onClick={logout}><LogOut size={18}/> {t('logout')}</button>
            </footer>
        </aside>
        <div className="desk">
            <header className="deskbar">
                <div className="lineup"><button className="mobile-nav" aria-controls="side" aria-expanded={open} aria-label="Open menu" onClick={()=>setOpen(true)}><Menu/></button>
                <strong>{t(links.find(l=>l[1]===pathname)?.[0]||'MED+').replaceAll('_',' ')}</strong></div>
                <div className="lineup"><LanguageSwitcher/><Link to="/settings" className="lineup"><span className="avatar">{user.name[0]}</span><b>{user.name}</b></Link></div>
            </header>
            <main id="main" className="canvas">{children}</main>
        </div>
    </div>
}
