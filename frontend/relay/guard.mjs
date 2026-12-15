// Conservative communication escalation only. This is not a triage system.
// A possible match takes priority even if negated. Only the user can dismiss it.
const signals=[
 /\b(?:chest|heart)\b.{0,28}\b(?:ache|aches|aching|pain\w*|hurt\w*|tight\w*|pressure|heavy|heaviness)\b|\b(?:pain|pressure|tightness)\b.{0,22}\bchest\b/,
 /\b(?:can ?not|can'?t|unable to|hard to|struggling to|difficult to|not) (?:really )?breath\w*|\b(?:short(?:ness)? of breath|breathless\w*|trouble breathing|difficulty (?:in )?breathing|breathing (?:difficulty|problem|trouble)|gasping|choking|unconscious|severe bleeding|emergency)\b/,
 /(?:nenj|nench|maarbu|marbu).{0,30}(?:vali|valli|pain|erich|adaik)|(?:m[ou]+c+h|swaasa|suvaasa).{0,32}(?:mudi|muta|mutta|moota|thinar|kast|kasht|varala|illa|vidamud)/,
 /(?:நெஞ்|மார்ப).{0,28}(?:வலி|வலிக்|இறுக்|அடை)|(?:மூச்ச|சுவாச).{0,32}(?:முடி|திணற|தினற|கஷ்ட|சிரம|வரல|வரவில்|வராது|இல்லை|முட்ட)|அவசர உதவி|மயங்கி விழ/
]
export function urgent(value){
 const text=value.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z'\u0b80-\u0bff]+/g,' ')
 return signals.some(re=>re.test(text))
}
