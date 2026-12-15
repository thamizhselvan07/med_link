import {test} from 'node:test'
import assert from 'node:assert/strict'
import {suggest} from './model.mjs'
import {urgent} from './guard.mjs'
const cases=[
 ['en amma ku nadakka kashtama irukku, padi era mudiyathu',[1]],
 ['I do not need a wheelchair, I am deaf and cannot hear the staff',[2]],
 ['kaadhu kekkadhu, ezhudhi kaatunga',[2]],
 ['scan room enga iruku, thaniya poga bayama iruku',[3,5]],
 ['my legs are weak and I get tired on stairs',[1]],
 ['enaku padikka theriyadhu, yaaravadhu fill panni kudunga',[4]],
 ["Can't read, please fill it for me",[4]],
 ['எனக்கு படிக்க தெரியாது, நிரப்பித் தரவும்',[4]],
 ['I cannot read this form',[4]],['I am unable to read',[4]],['I can’t read English',[4]],
 ['I do not need help filling a form',[]]
]
test('desk requests and literacy',()=>{
 for(const [phrase,ids] of cases){assert.equal(urgent(phrase),false);assert.deepEqual(suggest(phrase),ids,phrase)}
})
test('urgent phrases bypass matching',()=>{
 for(const phrase of ['nenju romba valikudhu, moochu vida mudiyala','chest pain and breathlessness','I can’t breathe','pain in my chest','மூச்சு விட முடியவில்லை','நெஞ்சு வலிக்கிறது','மார்பு வலி','மூச்சுத்திணறல்','மூச்சு வரவில்லை','wheelchair and difficulty breathing']){
   assert.equal(urgent(phrase),true,phrase)
   assert.deepEqual(suggest(phrase),[])
 }
})
import {save,restore,forget,ttl} from './session.mjs'
import {encode} from './pass.mjs'
test('pass restoration, deletion and expired data',()=>{
 const map=new Map()
 globalThis.sessionStorage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k),removeItem:k=>map.delete(k)}
 const code=encode([4],true)
 const until=save(code)
 assert.deepEqual(restore(),{ids:[4],ta:true,until})
 forget()
 assert.equal(restore(),null)
 save(code,Date.now()-1)
 assert.equal(restore(),null)
 assert.equal(map.size,0)
 save(code,Date.now()+ttl*2)
 assert.equal(restore(),null)
 delete globalThis.sessionStorage
 assert.equal(save(code),null)
})
