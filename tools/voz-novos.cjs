// writes pesquisa/falas/3000.json and 5000.json from the pages' own lines
const ts=require('typescript'),fs=require('fs'),vm=require('vm')
const tr=(en,pt)=>({en,'pt-BR':pt}),row=(key,quem,estilo,t)=>({key,quem,estilo,en:t.en,pt:t['pt-BR']})
const run=(f,pre='')=>{const js=ts.transpileModule(pre||fs.readFileSync(f,'utf8'),{compilerOptions:{module:'commonjs',target:'es2022'}}).outputText;const m={exports:{}};vm.runInNewContext(js,{exports:m.exports,module:m,require:()=>({tr}),tr});return m.exports}
const src=fs.readFileSync('src/views/pages/scp3000.ts','utf8'),cut=src.slice(src.indexOf('const l = ('),src.indexOf('const T = {')).replace('const LAST','export const LAST')
const d=run('','type Who=string;type Text=any;interface Beat{at:number;lines:any[]}\n'+cut.replace(/\/\*\*[\s\S]*?\*\//g,''))
const Y=['homem, uns 50 anos, voz rouca e tranquila','fala de trabalho pelo rádio, sem pressa'],G=['mulher, uns 40 anos, voz firme e baixa','fala curta pelo rádio, atenta']
const gv=t=>({en:t.en.replaceAll('{gv}','Nell'),'pt-BR':t['pt-BR'].replaceAll('{gv}','Nilo')})
const A=[...d.BEATS.flatMap(b=>b.lines),d.LAST].filter(l=>!l.t.en.includes('{me}')).map(l=>row('3000.'+l.k,...(l.who==='y'?Y:G),gv(l.t)))
const t=run('src/views/pages/scp5000-tapes.ts'),P=['homem, uns 35 anos, técnico, voz cansada e próxima','diário falado em voz baixa, sozinho, cada gravação um pouco mais gasta'],N=['voz neutra de arquivo, meia-idade','narra sem drama, perto do microfone']
const B=[...t.TAPES.map((x,i)=>row('5000.r'+i,...P,x.say)),...t.BETWEEN.map((x,i)=>row('5000.p'+i,...N,x))]
fs.writeFileSync('../pesquisa/falas/3000.json',JSON.stringify(A,null,1));fs.writeFileSync('../pesquisa/falas/5000.json',JSON.stringify(B,null,1));console.log(A.length,B.length)
