import React,{useEffect,useState} from 'react'
import {useLocation} from 'react-router-dom'
import axios from 'axios'
import GlobalLayout from '../layouts/GlobalLayout'
import {useAuth} from '../contexts/AuthContext'
import {useLanguage} from '../contexts/LanguageContext'
import {dateTime} from './patient/DoctorsList'

const fields=[['bp_systolic','Systolic (mmHg)'],['bp_diastolic','Diastolic (mmHg)'],['heart_rate','Pulse (bpm)'],['temperature','Temperature (°C)'],['spo2','SpO₂ (%)']]
const states={waiting:'Waiting',with_nurse:'With nurse',with_doctor:'With doctor'}
export default function VisitBoard(){
    const {user}=useAuth()
    const {t}=useLanguage()
    const nurse=useLocation().pathname==='/nurse'
    const [patients,setPatients]=useState(null)
    const [doctors,setDoctors]=useState([])
    const [search,query]=useState('')
    const [state,filter]=useState('')
    const [selected,select]=useState(null)
    const [error,fail]=useState('')
    const [message,notice]=useState('')
    const [busy,setBusy]=useState(false)
    const [revision,refresh]=useState(0)
    const [queueFailed,setQueueFailed]=useState(false)
    const [rosterFailed,setRosterFailed]=useState(false)
    const needsRoster=!nurse && user.role!=='doctor'
    useEffect(()=>{
        const controller=new AbortController()
        const {signal}=controller
        const poll=(url,options,update,setFailed)=>{
            let timer
            async function load(){
                try{
                    const {data}=await axios.get(url,{...options,signal,timeout:45000})
                    if(!Array.isArray(data))throw new Error('Unexpected response')
                    if(!signal.aborted){update(data);setFailed(false)}
                }catch{
                    if(!signal.aborted)setFailed(true)
                }finally{
                    if(!signal.aborted)timer=setTimeout(load,15000)
                }
            }
            load()
            signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
        }
        poll('/patients/queue',{},setPatients,setQueueFailed)
        // The booking service is mounted outside /api. Vitals never need the roster.
        if(needsRoster)poll('/booking/doctors',{baseURL:new URL(axios.defaults.baseURL,window.location.origin).origin},setDoctors,setRosterFailed)
        return ()=>controller.abort()
    },[revision,needsRoster])
    const visible=patients?.filter(p=>(!nurse||p.status!=='with_doctor')&&(!state||state===p.status)&&
        (p.name+' '+p.id+' '+p.department+' '+(p.doctor_assigned||'')).toLowerCase().includes(search.toLowerCase()))
    async function act(url,data,message,method='post'){
        if(busy)return
        setBusy(true);fail('');notice('')
        try{
            await axios[method](url,data)
            notice(message);select(null);refresh(n=>n+1)
        }catch(e){fail(e.response?.data?.message||'Could not save. Refresh the queue and try again.')}
        finally{setBusy(false)}
    }
    return <GlobalLayout><div className="module">
        <div className="spread"><div><h1>{nurse?t('vitals'):t('triage_queue')}</h1><p>Active visits · Order reflects simulated priority · Updates every 15 seconds</p></div>
        <div className="lineup"><a className="secondary" href="/relay/?desk=1">Scan access pass</a>
        <button className="secondary" onClick={()=>{fail('');refresh(n=>n+1)}}>Refresh</button></div></div>
        <div className="two"><input className="control" aria-label="Search queue" value={search} placeholder="Patient name, token, doctor or department" onChange={e=>query(e.target.value)}/>
        <select className="control" aria-label="Filter by status" value={state} onChange={e=>filter(e.target.value)}>
            <option value="">All active visits</option>{Object.entries(states).filter(([k])=>!nurse||k!=='with_doctor').map(([k,v])=><option key={k} value={k}>{v}</option>)}
        </select></div>
        {message&&<div className="details" role="status">{message}</div>}
        {error&&<div className="warning" role="alert">{error}</div>}
        <section className="portal-card">
            {queueFailed&&<p role="alert" className="warning">Queue refresh failed. Refresh before editing visits.</p>}
            {needsRoster&&rosterFailed&&<p role="alert" className="warning">Doctor list unavailable. Refresh to enable assignment.</p>}
            {!patients&&!queueFailed&&<p>Loading queue…</p>}
            {visible?.length===0&&<p>No active visits match your filters.</p>}
            {visible?.map(p=><article key={p.id} className="item">
                <div className="spread"><div><small>{p.id} · {dateTime(p.created_at)}</small><h2>{p.name}</h2><p>{states[p.status]} · {p.doctor_assigned||'Unassigned'}</p></div>
                <div className="lineup"><span className={'chip '+p.risk_level.toLowerCase()}>{p.risk_level} · {p.priority_score??'Unscored'}</span>
                <button disabled={busy||queueFailed} className="secondary" aria-expanded={selected===p.id} onClick={()=>{select(selected===p.id?null:p.id);notice('')}}>{selected===p.id?'Close':nurse?'Record vitals':'Review visit'}</button></div></div>
                {!queueFailed&&selected===p.id&&<div className="details mt-4">
                    <h3>{p.age} years · {p.gender}</h3><p>{p.symptoms}</p>
                    <div className="two my-4">{fields.map(([key,label])=><span key={key}>{label} · <b>{p[key]??'—'}</b></span>)}</div>
                    {nurse?<form onSubmit={e=>{e.preventDefault();act('/patients/'+p.id+'/vitals',Object.fromEntries(new FormData(e.currentTarget)),'Measurements recorded for '+p.name)}}>
                        <div className="two">{fields.map(([name,label])=><label key={name}>{label}<input className="control" type="number" required name={name} min="0.1" step={name==='temperature'?'0.1':'any'}/></label>)}</div>
                        <button className="primary mt-4" disabled={busy}>Save measurements</button>
                    </form>:<>
                        {!p.doctor_id&&(!needsRoster||!rosterFailed)&&<form className="lineup" onSubmit={e=>{e.preventDefault();act('/triage/assign',{patient_id:p.id,doctor_id:user.doctor_id||new FormData(e.currentTarget).get('doctor')},'Doctor assigned to '+p.name)}}>
                            {user.role!=='doctor'&&<label>Assign to<select required name="doctor" className="control"><option value="">Choose a doctor</option>{doctors.map(d=><option disabled={!d.available} key={d.id} value={d.id}>{d.name} · {d.department} ({d.current_patients}/{d.max_patients})</option>)}</select></label>}
                            <button disabled={busy} className="primary">{user.role==='doctor'?'Take visit':'Assign doctor'}</button>
                        </form>}
                        {p.notes.map((note,i)=><p key={i}>{note.author} · {note.note}</p>)}
                        {p.doctor_id&&(user.role==='admin'||p.doctor_id===user.doctor_id)&&<>
                            <form className="my-4" onSubmit={e=>{e.preventDefault();act('/patients/'+p.id+'/notes',{note:new FormData(e.currentTarget).get('note')},'Visit note saved')}}>
                                <label>Simulation note<textarea name="note" required maxLength={1000} className="control"/></label>
                                <button className="secondary mt-3" disabled={busy}>Save note</button>
                            </form>
                            <button className="secondary danger" disabled={busy} onClick={()=>{if(window.confirm('Close this simulated visit and remove it from the active queue?'))act('/patients/'+p.id+'/status',{status:'discharged'},'Visit closed','patch')}}>Close visit</button>
                        </>}
                    </>}
                </div>}
            </article>)}
        </section>
    </div></GlobalLayout>
}
