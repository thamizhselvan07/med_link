import React,{useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {Activity,ArrowRight,ScanLine,User,Stethoscope,ClipboardList,Building2,ShieldCheck,ChevronRight,QrCode} from 'lucide-react'
import {useAuth} from '../contexts/AuthContext'
import {useLanguage} from '../contexts/LanguageContext'
import LanguageSwitcher from '../components/common/LanguageSwitcher'

const roles=[
    ['patient',User,'Manage visits and view reports','/patient/portal'],
    ['nurse',ClipboardList,'Record measurements and review the queue','/nurse'],
    ['doctor',Stethoscope,'Review requests and manage your schedule','/doctor'],
    ['receptionist',Building2,'Register a walk-in visit','/reception'],
    ['admin',ShieldCheck,'Monitor the queue and workspace activity','/admin']
]
export const Brand=()=> <Link className="brand" to="/"><span><Activity size={25}/></span>MedHub<b>+</b></Link>
export default function Login(){
    const {login}=useAuth()
    const {t,language}=useLanguage()
    const navigate=useNavigate()
    const requested=new URLSearchParams(location.search).get('role')
    const [role,setRole]=useState(roles.find(r=>r[0]===requested)?.[0]||'patient')
    const [doctor,setDoctor]=useState('doctor')
    const [busy,setBusy]=useState(false)
    const [error,setError]=useState('')
    const tamil=language==='ta'
    async function enter(e){
        e.preventDefault()
        if(busy)return
        setBusy(true);setError('')
        const account=role==='doctor'?doctor:role
        try{
            const result=await login(account,account+'123',role)
            if(result.success)navigate(roles.find(r=>r[0]===role)[3],{replace:true})
            else setError(result.message)
        }catch{setError('Unable to start the demo. Please try again.')}
        finally{setBusy(false)}
    }
    return <div className="entry">
        <header><Brand/><div className="lineup"><LanguageSwitcher/><Link className="checkin" to="/patient/start">{tamil?'பதிவு செய்க':'Walk-in check-in'} <ArrowRight size={16}/></Link></div></header>
        <main className="gate">
            <section className="intro">
                <span className="eyebrow"><span className="dot"/> {tamil?'மெட்ஹப் ரிலே':'MedHub+ Relay'}</span>
                <h1>{tamil?'பேசாமல்':'Ask for help'}<br/><em>{tamil?'உதவி கேட்கலாம்.':'without speaking.'}</em></h1>
                <p>{tamil?'தமிழ், ஆங்கிலம் அல்லது தங்கிலீஷில் எழுதுங்கள். உங்கள் போனில் உதவி அட்டையை உருவாக்குங்கள்.':'Type in Tamil, English or Tanglish. Create a bilingual access pass on your phone and show it at reception, even offline after setup.'}</p>
                <div className="relay-links">
                    <a className="primary" href={tamil?'/relay/?lang=ta':'/relay/'}><QrCode size={21}/>{tamil?'உதவி அட்டை உருவாக்கு':'Create access pass'}<ArrowRight size={18}/></a>
                    <a className="secondary" href={tamil?'/relay/?desk=1&lang=ta':'/relay/?desk=1'}><ScanLine size={19}/>{tamil?'ஸ்கேன் செய்க':'Scan a pass'}</a>
                </div>
            </section>
            <form onSubmit={enter} className="portal-card picker">
                <h2>{tamil?'உங்கள் பங்கைத் தேர்வு செய்யுங்கள்':'Choose your role'}</h2>
                <p>{tamil?'கடவுச்சொல் தேவையில்லை.':'Explore the demo without a password.'}</p>
                <fieldset disabled={busy}><legend className="sr-only">Demo role</legend>
                    {roles.map(([id,Icon,desc])=><label key={id} className={role===id?'picked':''}>
                        <input type="radio" name="role" value={id} checked={role===id} onChange={()=>{setRole(id);setError('')}}/>
                        <Icon size={21}/><span><b>{id==='receptionist'?(tamil?'வரவேற்பு':'Reception'):t(id)}</b><small>{desc}</small></span><ChevronRight size={17}/>
                    </label>)}
                    {role==='doctor'&&<select aria-label="Doctor account" className="control" value={doctor} onChange={e=>setDoctor(e.target.value)}>
                        {['Priya Sharma','Arjun Mehta','Sanjay Kumar','Kavya Reddy','Anjali Desai'].map((name,i)=><option key={name} value={['doctor','doctor2','doctor3','doctor4','doctor6'][i]}>Dr. {name}</option>)}
                    </select>}
                </fieldset>
                {error&&<p role="alert" className="warning">{error}</p>}
                <button className="primary" disabled={busy}>{busy?'Opening portal…':t('access_portal')} <ArrowRight size={18}/></button>
            </form>
        </main>
    </div>
}
