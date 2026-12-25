// writes pesquisa/falas/radio.json and mtf.json from the site's own data (key = what radio.ts asks for)
const ts=require('typescript'),fs=require('fs'),vm=require('vm')
const js=ts.transpileModule(fs.readFileSync('src/data/radio.ts','utf8'),{compilerOptions:{module:'commonjs'}}).outputText
const m={exports:{}};vm.runInNewContext(js,{exports:m.exports,module:m,require:()=>({})})
const d=m.exports,quem='locução do rádio interno, meia-idade, voz calma e institucional',estilo='seca, educada, sem ironia na voz; a graça está no texto',o=[]
const add=(k,t)=>o.push({key:'radio.'+k,quem,estilo,en:t.en,pt:t['pt-BR']})
d.BULLETINS.forEach((t,i)=>add('b'+i,t));Object.entries(d.ABOUT).forEach(([k,t])=>add('f'+k,t));d.ABOUT_ANY.forEach((t,i)=>add('any'+i,t))
d.NUMBERS.forEach(n=>add('n'+n,{en:[...n].map(c=>d.DIGITS.en[+c]).join('. ')+'.','pt-BR':[...n].map(c=>(d.DIGITS['pt-BR']||d.DIGITS.pt)[+c]).join('. ')+'.'}))
fs.writeFileSync('../pesquisa/falas/radio.json',JSON.stringify(o,null,1));console.log(o.length,o.reduce((a,x)=>a+x.en.length+x.pt.length,0),o.at(-1))
