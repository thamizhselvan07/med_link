import React,{useState} from 'react'
import axios from 'axios'
import GlobalLayout from '../layouts/GlobalLayout'
import {Link} from 'react-router-dom'
export default function ReceptionDashboard(){
    const [busy,save]=useState(false)
    const [error,fail]=useState('')
    const [visit,setVisit]=useState(null)
    async function submit(e){
        e.preventDefault()
        const form=e.currentTarget
        save(true);fail('')
        try{
            const res=await axios.post('/patients/intake',Object.fromEntries(new FormData(form)))
            setVisit(res.data);form.reset()
        }catch(e){fail(e.response?.data?.message||'Registration unavailable. Try again.')}
        finally{save(false)}
    }
    return <GlobalLayout><div className="module">
        <a className="secondary" href="/relay/?desk=1">Scan a MedHub+ Relay access pass</a>
        <h1>Register a walk-in</h1><div className="two">
            <form className="portal-card grid gap-4" onSubmit={submit}>
                <label>Fictional name<input className="control" name="name" maxLength={70} required/></label>
                <label>Age in years<input className="control" type="number" name="age" min="0" max="125" required/></label>
                <label>Gender<select className="control" name="gender"><option>Unspecified</option><option>Female</option><option>Male</option><option>Other</option></select></label>
                <label>Reason for visit<textarea className="control" name="symptoms" maxLength={600} required/></label>
                {error&&<div className="warning" role="alert">{error}</div>}
                <button className="primary" disabled={busy}>{busy?'Saving…':'Register and issue token'}</button>
            </form>
            <div className="portal-card" role="status">
                {visit?<><span className="chip">Added to queue</span><h2 className="mt-5">{visit.name}</h2><p>{visit.id}</p><p>Switch to Nurse in the same browser to record measurements.</p></>:<><h2>Intake desk</h2><p>Each registration creates a separate visit. Only use fictional details. For self check-in, open the guided intake form.</p></>}
                <Link className="linkish block mt-5" to="/patient/start">Open self check-in →</Link>
            </div>
        </div>
    </div></GlobalLayout>
}
