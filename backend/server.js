const http=require('node:http')
const crypto=require('node:crypto')
const {openStore}=require('./config/db')
const {seed,now}=require('./demo')
const {check}=require('./ai/riskModel')
const {route,profile}=require('./routes/demo')
const version='2.1.0'
const hash=value=>crypto.createHash('sha256').update(value).digest('hex')
function createServer(store){
  const origins=new Set(['https://med-link-ten.vercel.app','http://localhost:5173','http://127.0.0.1:5173',process.env.FRONTEND_ORIGIN].filter(Boolean))
  const limits=new Map()
  const server=http.createServer(async(req,res)=>{
    const reply=(status,data)=>{res.writeHead(status);res.end(JSON.stringify(data))}
    res.setHeader('Content-Type','application/json')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Vary','Origin')
    try{
      if(req.headers.origin){
        check(origins.has(req.headers.origin),'Origin unavailable',403)
        res.setHeader('Access-Control-Allow-Origin',req.headers.origin)
        res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type,X-Demo-Workspace')
        res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,OPTIONS')
      }
      const method=req.method
      if(method==='OPTIONS')return reply(204,{})
      const {pathname:path,searchParams:q}=new URL(req.url,'http://localhost')
      if(path==='/health'||path==='/'){
        await store.ping()
        return reply(200,{ok:true,version,database:store.engine,mode:'synthetic-demo'})
      }
      const key=req.headers['x-demo-workspace']
      check(typeof key==='string'&&/^[\da-f-]{36}$/.test(key),'Open the updated MED+ app to start a demo',400)
      const id=hash(key)
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){
        body+=chunk.toString()
        check(body.length<=64000,'Payload too large',413)
      }
      let b
      try{b=JSON.parse(body||'{}')}catch{check(false,'Invalid JSON')}
      check(b&&typeof b==='object'&&!Array.isArray(b),'Invalid request')
      if(method!=='GET'){
        const minute=Math.floor(Date.now()/60000)
        const bucket=limits.get(id)
        const count=bucket?.minute===minute?bucket.count+1:1
        if(limits.size>10000)limits.clear()
        limits.set(id,{minute,count})
        check(count<=60,'Try again later',429)
      }
      // Do not allocate workspaces for anonymous reads.
      for(let attempt=0;attempt<8;attempt++){
        const row=await store.read(id)
        const fresh=!row||+row.expires<=Date.now()
        const db=fresh?seed():row.data
        const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
        const user=token&&db.session?.digest===hash(token)&&db.session.until>Date.now()?profile(db.session.username):null
        let result
        if(method==='POST'&&path==='/api/auth/login'){
          const actor=profile(b.username)
          check(actor.role===b.role&&b.password===actor.username+'123','Check demo credentials',401)
          const token=crypto.randomBytes(32).toString('hex')
          db.session={digest:hash(token),until:Date.now()+4*3600000,username:actor.username}
          result={auth:true,...actor,token}
        }else if(method==='POST'&&path==='/api/auth/logout'){
          if(user)delete db.session
          result={success:true}
        }else result=route(db,method,path,b,q,user)
        if(method!=='GET'&&path!=='/api/translate'){
          db.audit.unshift({time:now(),actor:result.username||user?.username||'kiosk',path})
          db.audit=db.audit.slice(0,150)
        }
        if(method==='GET'||path==='/api/translate'||await store.save(id,row?.rev||0,db))return reply(200,result)
      }
      reply(409,{message:'Concurrent update. Please retry.'})
    }catch(error){
      if(!error.status)console.error('Service failure',error.name,error.code)
      reply(error.status||503,{ok:false,message:error.status?error.message:'Storage unavailable'})
    }
  })
  return server
}
async function start(){
  if(process.loadEnvFile&&require('node:fs').existsSync('.env'))process.loadEnvFile()
  const store=await openStore()
  await store.ping()
  const server=createServer(store)
  server.listen(process.env.PORT||5000,'0.0.0.0',()=>console.log('MED+ demo ready',version,store.engine))
  process.on('SIGTERM',()=>server.close(()=>store.close()))
}
if(require.main===module)start().catch(e=>{console.error('Startup failed',e.name,e.code);process.exit(1)})
module.exports={createServer}
