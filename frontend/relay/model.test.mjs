import {test} from 'node:test'
import assert from 'node:assert/strict'
import {suggest,trainingSize} from './model.mjs'
import {encode,decode} from './pass.mjs'
import QRCode from 'qrcode'
import jsQR from 'jsqr'

const examples={
 English:['Could I get a Tamil interpreter here','Is a wheel chair available','Please give me this in writing','Which way is the reception counter','I need assistance filling a form','Can my caregiver come with me'],
 Tamil:['தமிழில் பேச முடியுமா','சக்கர நாற்காலி தர முடியுமா','எழுதிக் கொடுங்கள்','வழி காட்ட முடியுமா','இந்தப் படிவம் நிரப்ப வேண்டும்','அம்மா உடன் வரலாமா'],
 Tanglish:['tamil la pesa mudiyuma','wheel chair venunga','ezhuthi kudunga please','naan enga poganum','intha form fill pannanum','amma kooda varalama']
}
test('report exact matches on synthetic evaluation phrases',()=>{
  let correct=0
  for(const [lang,lines] of Object.entries(examples)){
    let hits=0
    lines.forEach((s,i)=>{if(String(suggest(s))===String(i))hits++;else console.log('miss',s,suggest(s))})
    console.log(lang,hits,'/',lines.length)
    correct+=hits
  }
  console.log(trainingSize,'examples;',correct,'/ 18 exact matches')
  assert.equal(correct,18)
})
test('abstain and split',()=>{
  for(const s of ['','thank you','what time is lunch','no wheelchair','சக்கர நாற்காலி வேண்டாம்','wheelchair venam','I need help'])assert.deepEqual(suggest(s),[])
  assert.deepEqual(suggest('Tamil interpreter and wheelchair please'),[0,1])
})
test('all pass combinations, single-digit mistakes and QR round trips',async()=>{
 for(let n=1;n<128;n++){
   if(n===64)continue
   const ids=[0,1,2,3,4,5].filter(i=>n&(1<<i)),ta=!!(n&64)
   const code=encode(ids,ta)
   assert.deepEqual(decode(code),{ids,ta})
   for(let i=0;i<5;i++)for(let j=0;j<10;j++)if(Number(code[i])!==j)assert.equal(decode(code.slice(0,i)+j+code.slice(i+1)),null)
   const qr=QRCode.create('MH:'+code,{errorCorrectionLevel:'M'}).modules
   const w=(qr.size+8)*4
   const data=new Uint8ClampedArray(w*w*4).fill(255)
   for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)if(qr.get(y,x))
     for(let i=0;i<4;i++)for(let j=0;j<4;j++){const start=4*((16+y*4+i)*w+16+x*4+j);data.fill(0,start,start+3)}
   assert.equal(jsQR(data,w,w).data,'MH:'+code)
 }
 for(const bad of ['10123','123','https://example.com',null,'10000','1e3'])assert.equal(decode(bad),null)
})
