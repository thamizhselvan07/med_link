import React,{useState,useEffect} from 'react'
import {useLocation,Link} from 'react-router-dom'
import axios from 'axios'
import GlobalLayout from '../layouts/GlobalLayout'
import {useTheme} from '../contexts/ThemeContext'
import {useAuth} from '../contexts/AuthContext'
import LanguageSwitcher from '../components/common/LanguageSwitcher'
import {dateTime} from './patient/DoctorsList'
export default function WorkspaceTools(){
    const {user}=useAuth()
    const {theme,toggleTheme}=useTheme()
    const {pathname}=useLocation()
    const audit=pathname==='/activity'
    const inbox=pathname.endsWith('notifications')
    const [rows,setRows]=useState(null)
    const [error,setError]=useState(false)
    const [revision,reload]=useState(0)
    useEffect(()=>{
        if(!audit&&!inbox)return
        const controller=new AbortController()
        const load=()=>axios.get(audit?'/admin/activity':'/notifications',{signal:controller.signal})
            .then(r=>{setRows(audit?r.data.events:r.data.notifications);setError(false)})
            .catch(e=>{if(!axios.isCancel(e))setError(true)})
        load()
        const timer=setInterval(load,20000)
        return ()=>{controller.abort();clearInterval(timer)}
    },[audit,inbox,revision])
    return <GlobalLayout><div className="module">
        <h1>{audit?'Workspace activity':inbox?'Notifications':'Settings'}</h1>
        {audit||inbox?<section className="portal-card">
            {inbox&&rows?.some(n=>!n.read)&&<button className="secondary" onClick={()=>axios.post('/notifications/read',{}).then(()=>reload(n=>n+1)).catch(()=>setError(true))}>Mark all as read</button>}
            {error?<p role="alert">Unable to sync. <button onClick={()=>reload(n=>n+1)}>Retry</button></p>:!rows?<p>Loading…</p>:!rows.length?<p>No activity yet.</p>:rows.map((r,i)=><div className="item" key={r.id||i}>
                <div className="spread"><h3>{audit?r.actor:r.title}</h3><small>{dateTime(r.time||r.created_at)}</small></div>
                <p>{inbox&&!r.read&&<span className="chip">New</span>} {audit?r.path.replace(/^\/api\//,'').replaceAll('/',' › '):r.message.replace(/\d{4}-\d\d-\d\dT[0-9:.]+Z/g,dateTime)}</p>
            </div>)}
        </section>:<section className="portal-card">
            <h2>{user.name} · {user.role}</h2>
            <p>Public demo role · Sessions last four hours. This browser’s workspace expires 24 hours after the last change.</p>
            <div className="spread item"><b>Appearance</b><button className="secondary" onClick={toggleTheme}>Use {theme==='dark'?'light':'dark'} mode</button></div>
            <div className="spread item"><b>Interface language</b><LanguageSwitcher/></div>
            <p>Some screens use English only.</p>
            <Link className="linkish mt-5 block" to="/login">Switch demo role →</Link>
        </section>}
    </div></GlobalLayout>
}
