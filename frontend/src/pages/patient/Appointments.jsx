import React,{useState,useEffect} from 'react'
import axios from 'axios'
import {Link,useLocation} from 'react-router-dom'
import PatientLayout from '../../layouts/PatientLayout'
import {dateTime} from './DoctorsList'
function calendar(a){
    const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    const start=Date.parse(a.slot_time)
    const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MED+//Demo//EN','BEGIN:VEVENT','UID:'+a.appointment_id+'@med-link-ten.vercel.app','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+1800000),'SUMMARY:Demo visit with '+a.doctor_name,'LOCATION:Main Branch','END:VEVENT','END:VCALENDAR',''].join('\r\n')
    return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(content)
}
export default function Appointments(){
    const [rows,setRows]=useState(null)
    const [filter,setFilter]=useState('All')
    const [query,setQuery]=useState('')
    const [message,setMessage]=useState(useLocation().state?.notice)
    const [error,fail]=useState('')
    const [confirm,ask]=useState(null)
    const [busy,setBusy]=useState(false)
    const [revision,reload]=useState(0)
    useEffect(()=>{
        const controller=new AbortController()
        const load=()=>axios.get('/appointments',{signal:controller.signal}).then(r=>setRows(r.data.appointments)).catch(e=>{if(!axios.isCancel(e))fail('Visits could not be refreshed. Retry to check their current status.')})
        load()
        const timer=setInterval(load,30000)
        return ()=>{clearInterval(timer);controller.abort()}
    },[revision])
    async function cancel(a){
        setBusy(true);fail('');setMessage('')
        try{
            await axios.post('/appointments/cancel',{appointment_id:a.appointment_id,previous_slot:a.slot_time})
            setMessage('Appointment cancelled. The time is now available.')
        }catch(e){fail(e.response?.data?.message||'Check the visit status before retrying.')}
        finally{ask(null);reload(n=>n+1);setBusy(false)}
    }
    const active=a=>['pending','booked'].includes(a.status)&&Date.parse(a.slot_time)>Date.now()
    const visible=rows?.filter(a=>(filter==='All'||(filter==='Upcoming'?active(a):!active(a)))&&(a.doctor_name+' '+a.doctor_dept).toLowerCase().includes(query.toLowerCase()))
        .sort((a,b)=>active(a)===active(b)?(active(a)?1:-1)*a.slot_time.localeCompare(b.slot_time):active(a)?-1:1)
    return <PatientLayout><div className="module">
        <div className="spread"><h1>Appointments</h1><Link className="primary" to="/patient/portal/doctors">Request a visit</Link></div>
        {message&&<div className="details" role="status">{message}</div>}
        {error&&<div role="alert" className="warning">{error} <button className="underline" onClick={()=>{fail('');reload(n=>n+1)}}>Retry</button></div>}
        <section className="portal-card">
            <div className="two"><input className="control" aria-label="Search visits" placeholder="Doctor or specialty" value={query} onChange={e=>setQuery(e.target.value)}/>
            <select className="control" aria-label="Visit status" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Upcoming</option><option>Past and closed</option></select></div>
            {!rows&&!error&&<p>Loading your visits…</p>}
            {visible?.length===0&&<p>No visits match this view.</p>}
            {visible?.map(a=><article key={a.appointment_id} className="item">
                <div className="spread"><div><h2>{a.doctor_name}</h2><p>{a.doctor_dept} · {dateTime(a.slot_time)}</p></div><span className={'chip '+a.status}>{a.status}</span></div>
                {active(a)&&<div className="lineup mt-4">
                    {a.status==='booked'&&<a download="medplus-visit.ics" className="secondary" href={calendar(a)}>Add to calendar</a>}
                    <Link className="secondary" to="/patient/portal/doctors" state={{visit:a}}>Change time</Link>
                    <button className="secondary danger" onClick={()=>ask(a.appointment_id)}>Cancel visit</button>
                </div>}
                {confirm===a.appointment_id&&<div className="details mt-4"><h3>Release this appointment?</h3><div className="lineup mt-3"><button className="primary" disabled={busy} onClick={()=>ask(null)}>Keep visit</button><button className="secondary danger" disabled={busy} onClick={()=>cancel(a)}>Confirm cancellation</button></div></div>}
            </article>)}
        </section>
    </div></PatientLayout>
}
