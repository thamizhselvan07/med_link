const {active,slots,reserve}=require('../scheduling')
const {randomUUID}=require('node:crypto')
const {check,analyzePatientRisk}=require('../ai/riskModel')
const {patient,assess,queue,doctors,day,now,field}=require('../demo')
const accounts=['admin','doctor','nurse','patient','receptionist','doctor2','doctor3','doctor4','doctor6']
function profile(username){
  check(accounts.includes(username),'Invalid demo account',401)
  const role=username.startsWith('doctor')?'doctor':username
  const doctor=role==='doctor'?doctors.find(d=>d.id==='D'+(username.slice(6)||1)):null
  return {username,role,name:doctor?.name||(role==='patient'?'Asha Demo':username),doctor_id:doctor?.id,id:doctor?.id||(role==='patient'?'P001':role)}
}
function route(db,method,path,b,q,user) {
  const post=method==='POST'
  const get=method==='GET'
  const role=user?.role
  const allow=(...roles)=>check(role==='admin'||roles.includes(role),'Sign in with the required demo role',role?403:401)
  const find=id=>{
    const p=db.patients.find(x=>x.id===id)
    check(p,'Unknown patient',404)
    return p
  }
  const all=queue(db)
  if(post&&['/api/analyze-patient','/api/triage/analyze','/api/patients/intake'].includes(path)){
    check(db.patients.length<100,'Demo workspace full',409)
    const p=patient(b)
    db.patients.push(p)
    return {...p,success:true,triage:p.triage_category,score:p.priority_score,analysis:p.ai_analysis}
  }
  if(get&&path==='/api/patients/position'){
    const index=all.findIndex(p=>p.id===q.get('id')&&p.id.startsWith('VT-'))
    return {position:index<0?null:index+1,tokens:all.slice(0,4).map(p=>({id:p.id}))}
  }
  if(post&&path==='/api/translate')return {translated_text:field(b.text,2000),translated:false}
  check(user,'Sign in required',401)
  if(get&&path==='/api/auth/me')return user
  if(get&&path==='/api/admin/activity'){allow();return {events:db.audit}}
  if(get&&path==='/api/auth/users'){allow();return accounts.map(profile)}
  if(get&&path==='/api/patients/stats'){
    allow()
    const rows=db.patients.filter(p=>day(p.created_at)===day(now()))
    const scored=rows.filter(p=>p.priority_score!=null)
    const count=c=>rows.filter(p=>p.triage_category===c).length
    return {total:rows.length,red:count('red'),yellow:count('yellow'),green:count('green'),review:count('review'),
      avg_score:scored.length?scored.reduce((s,p)=>s+p.priority_score,0)/scored.length:null}
  }
  if(get&&path==='/api/patients/reports'){
    allow('patient')
    return {reports:db.reports.filter(r=>r.patient_id==='P001')}
  }
  if(get&&path==='/api/patients/me'){allow('patient');return find('P001')}
  if(get&&path==='/api/patients/queue'){allow('doctor','nurse');return all}
  if(get&&path==='/triage/queue'){
    allow('doctor','nurse')
    const group=c=>all.filter(p=>p.triage_category===c)
    return {all,critical:group('red'),review:group('review'),medium:group('yellow'),low:group('green')}
  }
  const match=path.match(/^\/api\/patients\/([\w-]+)(?:\/(vitals|notes|status))?$/)
  if(match){
    allow('doctor','nurse')
    const p=find(match[1])
    if(get&&!match[2])return p
    if(post&&match[2]==='vitals'){
      check(p.status!=='discharged','Patient discharged',409)
      assess(p,b)
      if(!p.doctor_id)p.status='with_nurse'
      return {success:true,triage:p.triage_category,score:p.priority_score,analysis:p.ai_analysis}
    }
    allow('doctor')
    if(post&&match[2]==='notes'){
      p.notes.unshift({note:field(b.note||b.content||b.note_text,1000),created_at:now(),author:user.name})
      p.notes=p.notes.slice(0,10)
      return {success:true}
    }
    if(method==='PATCH'&&match[2]==='status'){
      check(['waiting','with_nurse','with_doctor','discharged'].includes(b.status),'Invalid status')
      p.status=b.status
      return {success:true}
    }
  }
  const roster=doctors.map(d=>{
    const n=all.filter(p=>p.doctor_id===d.id).length
    return {...d,current_patients:n,available:n<d.max_patients}
  })
  if(get&&path==='/booking/doctors'){allow('doctor','nurse','patient');return roster}
  if(post&&['/booking/book','/api/triage/assign'].includes(path)){
    allow('doctor','nurse')
    const p=find(b.patient_id)
    const d=roster.find(x=>x.id===(role==='doctor'?user.doctor_id:b.doctor_id))
    check(d?.available&&!p.doctor_id&&p.status!=='discharged','Assignment unavailable',409)
    Object.assign(p,{doctor_id:d.id,doctor_assigned:d.name,booking_status:'Booked',status:'with_doctor',department:d.department})
    return {success:true,message:'Assigned',booking:{patient:p,doctor:d}}
  }
  if(post&&path==='/api/notifications/read'){
    for(const n of db.notifications)if(n.target_id===user.id)n.read=true
    return {success:true}
  }
  if(get&&path==='/api/notifications')return {notifications:db.notifications.filter(n=>n.target_id===user.id)}
  if(get&&path==='/api/sms/logs')return {logs:[]}
  if(post&&path==='/api/emergency/triage'){
    const r=analyzePatientRisk(b)
    return {...r,success:true,urgency_score:r.priority_score,recommended_department:r.department}
  }
  if(post&&path.startsWith('/api/emergency/'))return {success:false,message:'Simulation only. No services were contacted.'}
  const notify=(id,message)=>{
    db.notifications.unshift({id:randomUUID(),target_id:id,message,title:'Demo appointment',created_at:now()})
    db.notifications=db.notifications.slice(0,100)
  }
  const doctorId=user.doctor_id||'D1'
  if(get&&path==='/api/appointments/availability'){
    allow('patient')
    const date=q.get('date')
    return {date, doctors:doctors.map(d=>({...d,slots:slots(db.appointments,d.id,'P001',date)}))}
  }
  if(post&&['/api/appointments/cancel','/api/appointments/reschedule'].includes(path)){
    allow('patient')
    const a=db.appointments.find(row=>row.appointment_id===b.appointment_id&&row.patient_id==='P001')
    check(a,'Appointment not found',404)
    check(active(a)&&Date.parse(a.slot_time)>Date.now()&&a.slot_time===b.previous_slot,'Visit changed or closed. Refresh your visits.',409)
    if(path.endsWith('/cancel')){
      a.status='cancelled'
    }else{
      a.slot_time=reserve(db.appointments,a.doctor_id,a.patient_id,b.slot_time)
      a.status='pending'
    }
    a.updated_at=now()
    const message=(a.status==='cancelled'?'Visit cancelled':'New time awaiting approval')+' · '+a.slot_time
    notify(a.doctor_id,message)
    notify(a.patient_id,message)
    return {success:true,appointment:a}
  }
  if(post&&path==='/api/appointments/book'){
    allow('patient')
    const d=doctors.find(x=>x.id===b.doctor_id)
    check(d,'Choose a doctor')
    const pid='P001'
    const slot_time=reserve(db.appointments,d.id,pid,b.slot_time)
    check(db.appointments.length<250,'Workspace full',409)
    const appointment={appointment_id:randomUUID(),doctor_id:d.id,patient_id:pid,slot_time,status:'pending',branch:'Main Branch',created_at:now()}
    db.appointments.push(appointment)
    notify(d.id,'New request for '+slot_time)
    return {success:true,appointment}
  }
  if(get&&path==='/api/appointments'){
    allow('patient')
    return {success:true,appointments:db.appointments.filter(a=>a.patient_id==='P001').map(a=>{
      const d=doctors.find(x=>x.id===a.doctor_id)
      return {...a,doctor_name:d.name,doctor_dept:d.department}
    })}
  }
  allow('doctor')
  const actions={'/api/doctor/requests/accept':'booked','/api/doctor/requests/reject':'rejected',
    '/api/appointments/accept':'booked','/api/appointments/reject':'rejected','/api/doctor/appointments/complete':'completed'}
  const rows=db.appointments.filter(a=>a.doctor_id===doctorId)
  if(post&&actions[path]){
    const a=rows.find(a=>a.appointment_id===b.appointment_id)
    const status=actions[path]
    check(a,'Request not found',404)
    if(b.previous_slot)check(b.previous_slot===a.slot_time,'Appointment changed. Refresh requests.',409)
    check(a.status===(status==='completed'?'booked':'pending'),'Invalid transition',409)
    if(status==='booked')check(Date.parse(a.slot_time)>Date.now()&&!rows.some(x=>x.status==='booked'&&x.slot_time===a.slot_time),'Slot unavailable',409)
    a.status=status
    a.updated_at=now()
    if(status==='completed')db.reports.push({id:randomUUID(),patient_id:a.patient_id,doctor_id:doctorId,type:'Visit summary',date:day(now()),status:'Available'})
    notify(a.patient_id,'Appointment '+status+' · '+a.slot_time)
    return {success:true,message:'Appointment '+status}
  }
  if(get&&path==='/api/doctor/reports')return {success:true,reports:db.reports.filter(r=>r.doctor_id===doctorId).map(r=>({...r,patient_name:find(r.patient_id).name}))}
  const list=rows.map(a=>{
    const p=find(a.patient_id)
    return {...a,patient_name:p.name,patient:{name:p.name,patient_id:p.id,age:p.age,gender:p.gender,risk_level:p.risk_level},
      time_str:new Date(a.slot_time).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})}
  }).sort((a,b)=>a.slot_time.localeCompare(b.slot_time))
  const today=day(now())
  const pending=list.filter(a=>a.status==='pending')
  const booked=list.filter(a=>a.status==='booked')
  const completed=list.filter(a=>a.status==='completed')
  const daily=booked.filter(a=>day(a.slot_time)===today)
  if(get&&path==='/api/doctor/dashboard')return {success:true,stats:{pending_requests:pending.length,today_appointments:daily.length,
    completed_today:completed.filter(a=>day(a.updated_at||a.slot_time)===today).length,critical_patients:all.filter(p=>p.triage_category==='red').length},
    next_appointment:booked.find(a=>Date.parse(a.slot_time)>Date.now())||null,
    recent_activity:list.map(a=>({type:a.status,text:a.patient_name+' · '+a.status,time:a.updated_at||a.created_at})).sort((a,b)=>b.time.localeCompare(a.time)).slice(0,6)}
  if(get&&['/api/doctor/appointments','/api/doctor/requests'].includes(path))return {success:true,pending,requests:pending,today:daily,upcoming:booked.filter(a=>day(a.slot_time)>today),completed}
  const items=date=>list.filter(a=>!['rejected','cancelled'].includes(a.status)&&day(a.slot_time)===date)
  if(get&&path==='/api/doctor/schedule')return {success:true,items:items(q.get('date')||today)}
  if(get&&path==='/api/doctor/schedule/week'){
    const start=Date.parse(q.get('weekStart')||today)
    check(Number.isFinite(start),'Invalid week')
    return {success:true,days:Array.from({length:7},(_,i)=>{const date=day(start+i*86400000);return {date,count:items(date).length}})}
  }
  check(false,'Unknown route',404)
}
module.exports={route,profile}
