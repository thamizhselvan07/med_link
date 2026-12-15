const test=require('node:test')
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {openStore}=require('../config/db')
const {createServer}=require('../server')
const {analyzePatientRisk}=require('../ai/riskModel')
const {seed,queue}=require('../demo')
test('missing measurements do not become normal',()=>{
  for(const text of ['','chest pain','நெஞ்சு வலி']){
    const r=analyzePatientRisk({transcribed_text:text})
    assert.equal(r.priority_score,null)
    assert.equal(r.risk_level,'REVIEW')
    assert.equal(r.flagged,!!text)
  }
  assert.throws(()=>analyzePatientRisk({spo2:101}))
})
test('queue order and score contract',()=>{
  const first=queue(seed())[0]
  assert.equal(first.risk_level,'EMERGENCY')
  assert.equal(first.triage_category,'red')
  assert.equal(first.priority_score,90)
})
async function setup(t){
  const db=await openStore({DEMO_DB_PATH:':memory:'})
  const s=createServer(db)
  await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
  t.after(()=>{s.close();db.close()})
  const workspace=randomUUID()
  let token=''
  async function call(path,body,key=workspace){
    const r=await fetch('http://127.0.0.1:'+s.address().port+path,{method:body?'POST':'GET',
      headers:{'X-Demo-Workspace':key,Authorization:'Bearer '+token},body:JSON.stringify(body)})
    const data=await r.json();return Array.isArray(data)?data:{...data,status:r.status}
  }
  async function login(role){
    const r=await call('/api/auth/login',{role,username:role,password:role+'123'})
    assert.equal(r.status,200); token=r.token
  }
  return {call,login,db}
}
test('kiosk, position and separate workspaces',async t=>{
  const {call,login}=await setup(t)
  const p=await call('/api/analyze-patient',{name:'Test',age:32,symptoms:'Cough'})
  assert.equal(p.risk_level,'REVIEW')
  const path='/api/patients/position?id='+p.id
  assert.ok((await call(path)).position)
  assert.equal((await call(path,undefined,randomUUID())).position,null)
  assert.equal((await call('/api/patients/queue')).status,401)
  await login('patient')
  assert.equal((await call('/api/patients/queue')).status,403)
  assert.equal((await call('/api/patients/me')).id,'P001')
  await login('admin')
  assert.equal((await call('/api/patients/stats')).total,7)
  assert.equal((await call('/api/patients/queue')).length,7)
})
test('simultaneous requests reserve once and enforce role and state transitions',async t=>{
  const {call,login}=await setup(t)
  await login('patient')
  const slot_time=new Date((Math.ceil(Date.now()/1800000)+100)*1800000).toISOString()
  const book=()=>call('/api/appointments/book',{doctor_id:'D1',slot_time})
  const results=await Promise.all([book(),book()])
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  const body={appointment_id:results.find(r=>r.appointment).appointment.appointment_id}
  const confirm=()=>call('/api/doctor/requests/accept',body)
  assert.equal((await confirm()).status,403)
  await login('doctor')
  assert.equal((await confirm()).status,200)
  assert.equal((await confirm()).status,409)
  assert.equal((await call('/api/doctor/appointments/complete',body)).status,200)
  assert.equal((await call('/api/doctor/reports')).reports.length,2)
})
test('failed writes and readiness never report success',async t=>{
  const {call,login,db}=await setup(t)
  await login('patient')
  db.save=db.ping=()=>{throw Error()}
  assert.equal((await call('/health')).status,503)
  const slot_time=new Date((Math.ceil(Date.now()/1800000)+100)*1800000).toISOString()
  assert.equal((await call('/api/appointments/book',{slot_time,doctor_id:'D1'})).status,503)
  assert.equal((await call('/api/appointments')).appointments.length,1)
})
