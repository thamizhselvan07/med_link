// Post-development snapshot. Leave the prompts unchanged for future comparisons.
import {suggest} from './model.mjs'
const rows={
 English:[
 ['Is there a person here who could interpret for me in Tamil?',[0]],
 ['Please arrange a wheelchair at the entrance',[1]],
 ['I find it easier if you put everything in writing',[2]],
 ['Can you guide me to the right counter?',[3]],
 ['Would someone assist with registration documents?',[4]],
 ['I want my daughter to join me in the room',[5]],
 ['I am fine on my own',[]],['No form help needed, just directions',[3]]],
 Tamil:[
 ['தமிழில் பேசத் தெரிந்த யாராவது இருக்கிறார்களா',[0]],
 ['நீண்ட தூரம் நடக்க இயலாது',[1]],
 ['தகவலை எழுதி காட்டவும்',[2]],
 ['எனக்கு வழி தெரியவில்லை',[3]],
 ['இந்த படிவம் எப்படி நிரப்புவது',[4]],
 ['துணைக்கு என் அம்மாவை கூட்டி வரலாமா',[5]],
 ['வரிசையில் எத்தனை பேர் உள்ளனர்',[]],['சக்கர நாற்காலி வேண்டாம், தமிழில் பேசவும்',[0]]],
 Tanglish:[
 ['konjam tamil la pesuveengala',[0]],['wheel chair kedaikuma',[1]],
 ['enaku paper la eluthi kudukareengala',[2]],['next endha side poganum',[3]],
 ['form fill panrathula konjam help venunga',[4]],['ennoda wife kooda varalama',[5]],
 ['token number enna',[]],['wheelchair venam but tamil la pesanum',[0]]],
 Controls:[
 ['I brought my own chair',[]],['When is registration open?',[]],
 ['I know where to go',[]],['I am here to visit a relative',[]],
 ['எனக்கு மொழிபெயர்ப்பாளர் வேண்டாம்',[]],['நன்றி வணக்கம்',[]],
 ['form fill panniten',[]],['saptacha',[]]]
}
for(const [name,cases] of Object.entries(rows)){
 let exact=0,abstain=0,extra=0
 for(const [text,expected] of cases){
   const actual=suggest(text)
   if(String(actual.sort())===String(expected.sort()))exact++
   else{
     if(!actual.length)abstain++
     if(actual.some(id=>!expected.includes(id)))extra++
     console.log(text,{expected,actual})
   }
 }
 console.log(name,{exact,total:cases.length,abstain,extra})
}
