import React,{useEffect,useState} from 'react'
import {Link,useNavigate,useLocation} from 'react-router-dom'
import axios from 'axios'
import PatientLayout from '../../layouts/PatientLayout'
import {CalendarDays} from 'lucide-react'

export const indiaDate = (offset=0)=>new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10)
export const dateTime = iso=>new Date(iso).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST'
const hour = iso=>new Date(iso).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
export default function DoctorsList(){
    const navigate=useNavigate()
    const visit=useLocation().state?.visit
    const [date,setDate]=useState(indiaDate(1))
    const [search,setSearch]=useState('')
    const [list,setList]=useState(null)
    const [selected,select]=useState(null)
    const [error,fail]=useState('')
    const [saving,save]=useState(false)
    const [revision,reload]=useState(0)
    useEffect(()=>{
        const controller=new AbortController()
        setList(null);select(null)
        axios.get('/appointments/availability',{params:{date},signal:controller.signal})
            .then(r=>setList(r.data.doctors))
            .catch(e=>{if(!axios.isCancel(e))fail(e.response?.data?.message||'Unable to load times. Please retry.')})
        return ()=>controller.abort()
    },[date,revision])
    async function book(){
        if(saving||!selected)return
        save(true);fail('')
        try{
            await axios.post(visit?'/appointments/reschedule':'/appointments/book',{
                doctor_id:selected.doctor.id,slot_time:selected.slot,
                appointment_id:visit?.appointment_id,previous_slot:visit?.slot_time
            })
            navigate('/patient/portal/appointments',{replace:true,state:{notice:visit?'New time requested. Your previous slot was released.':'Request sent. Check back for confirmation.'}})
        }catch(e){
            fail(e.response?.data?.message||'Confirmation unavailable. Check your appointments before retrying.')
            reload(n=>n+1);save(false)
        }
    }
    const shown=list?.filter(d=>visit?d.id===visit.doctor_id:(d.name+' '+d.department).toLowerCase().includes(search.toLowerCase()))
    return <PatientLayout><div className="module">
        <div className="spread"><h1>{visit?'Change visit time':'Find a doctor'}</h1><Link className="linkish" to="/patient/portal/appointments">My appointments →</Link></div>
        <div className="portal-card">
            {visit&&<p>Current appointment · {visit.doctor_name} · {dateTime(visit.slot_time)}. Changing the time requires a new approval.</p>}
            <div className="two">
                {!visit&&<label>Doctor or specialty<input className="control" placeholder="Search by name or specialty" value={search} disabled={saving} onChange={e=>{setSearch(e.target.value);select(null)}}/></label>}
                <label>Visit date · India time<input className="control" type="date" min={indiaDate()} max={indiaDate(90)} value={date} disabled={saving} onChange={e=>{fail('');select(null);setList(null);setDate(e.target.value)}}/></label>
            </div>
            <p>30-minute visits · Main branch · All times in IST</p>
        </div>
        {error&&<div role="alert" className="warning">{error} <button className="underline" onClick={()=>{fail('');reload(n=>n+1)}}>Refresh times</button></div>}
        {!list&&!error&&<p role="status">Loading available times…</p>}
        {shown?.length===0&&<p>No match. Try another name or specialty.</p>}
        <div className="two">{shown?.map(d=><section key={d.id} className="portal-card">
            <div className="spread"><div><h2>{d.name}</h2><p>{d.department}</p></div><span className="chip">{d.slots.length} open</span></div>
            <div className="slots">{d.slots.map(slot=>{
                const picked=selected?.doctor.id===d.id&&selected.slot===slot
                return <button key={slot} className={'slot '+(picked?'selected':'')} disabled={saving} aria-pressed={picked} aria-label={d.name+' '+hour(slot)} onClick={()=>select({doctor:d,slot})}>{hour(slot)}</button>
            })}</div>
            {!d.slots.length&&<p>No available times. Choose a different date.</p>}
            {selected?.doctor.id===d.id&&<div className="details mt-4" aria-live="polite">
                <h3>{dateTime(selected.slot)}</h3>
                <button className="primary mt-3" disabled={saving} onClick={book}><CalendarDays size={17}/>{saving?'Saving…':visit?'Request time change':'Request appointment'}</button>
            </div>}
        </section>)}</div>
    </div></PatientLayout>
}
