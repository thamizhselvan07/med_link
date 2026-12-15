// One bounded demo workspace per browser. Compare-and-swap makes each mutation atomic.
const lifetime = 24*3600*1000
async function openStore(env=process.env) {
  if(env.MONGODB_URI) {
    const {MongoClient}=require('mongodb')
    const client=await new MongoClient(env.MONGODB_URI,{serverSelectionTimeoutMS:8000}).connect()
    const collection=client.db().collection('medlink_demo_v2')
    await collection.createIndex({expires:1},{expireAfterSeconds:0})
    return {
      engine:'mongodb', ping:()=>client.db().command({ping:1}), close:()=>client.close(),
      read:id=>collection.findOne({_id:id}),
      async save(id,rev,data) {
        const next={_id:id,rev:rev+1,data,expires:new Date(Date.now()+lifetime)}
        if(rev) return (await collection.replaceOne({_id:id,rev},next)).matchedCount===1
        try {await collection.insertOne(next);return true}
        catch(e){if(e.code===11000)return false;throw e}
      }
    }
  }
  const {DatabaseSync}=require('node:sqlite')
  const db=new DatabaseSync(env.DEMO_DB_PATH||'medlink-demo.sqlite')
  db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY,rev INTEGER,data TEXT,expires INTEGER)')
  const insert=db.prepare('INSERT OR IGNORE INTO workspaces VALUES(?,1,?,?)')
  const update=db.prepare('UPDATE workspaces SET rev=rev+1,data=?,expires=? WHERE id=? AND rev=?')
  const read=db.prepare('SELECT * FROM workspaces WHERE id=?')
  const purge=db.prepare('DELETE FROM workspaces WHERE expires<=?')
  return {
    engine:'sqlite',ping:()=>db.prepare('SELECT count(*) FROM workspaces').get(),close:()=>db.close(),
    read(id){const row=read.get(id);return row&&{...row,data:JSON.parse(row.data)}},
    save(id,rev,data){
      const expiry=Date.now()+lifetime
      const json=JSON.stringify(data)
      const result=rev?update.run(json,expiry,id,rev):insert.run(id,json,expiry)
      if(!rev) purge.run(Date.now())
      return result.changes===1
    }
  }
}
module.exports={openStore}
