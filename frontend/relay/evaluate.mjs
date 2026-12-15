import {suggest} from './model.mjs'

// Synthetic challenge set. Keep separate from the exemplars in model.mjs.
const examples = [
  ['Does anyone here understand Tamil?', [0]],
  ['I struggle to get around on foot', [1]],
  ['Could you jot the steps down for me?', [2]],
  ['How do I reach the front desk?', [3]],
  ['Can someone complete my registration paperwork?', [4]],
  ['May my sister stay beside me?', [5]],
  ['தமிழ் தெரிந்தவர்கள் இருக்கிறார்களா', [0]],
  ['எனக்கு நடப்பது கஷ்டம்', [1]],
  ['தயவு செய்து எழுதி தரவும்', [2]],
  ['வரவேற்பு அறைக்கு எப்படிச் செல்வது', [3]],
  ['விண்ணப்பத்தை நிரப்ப உதவ முடியுமா', [4]],
  ['அப்பா என்னுடன் உள்ளே வர முடியுமா', [5]],
  ['tamizh la sollunga, wheel chair iruka', [0,1]],
  ['form fill panna help and write it down', [4,2]],
  ['தமிழில் பேசுங்கள், சக்கர நாற்காலி வேண்டாம்', [0]],
  ['I already have a wheelchair', []],
  ['I can walk just fine', []],
  ['Where is the coffee shop open today?', []],
  ['No interpreter needed', []],
  ['how long is the wait', []]
]
let correct=0, missed=0
for(const [text,expected] of examples){
  const actual=suggest(text)
  if(String(actual.sort())===String(expected.sort()))correct++
  else {
    if(!actual.length)missed++
    console.log({text,expected,actual})
  }
}
console.log({total:examples.length,correct,missed,incorrectSuggestions:examples.length-correct-missed})
if(correct!==examples.length)process.exitCode=1
