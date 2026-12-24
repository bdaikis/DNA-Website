import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const b64=p=>readFileSync(p).toString('base64')
const fonts=[['DM','dm-sans.ttf'],['Plex','ibm-plex-mono.ttf'],['Lora','lora.ttf'],['Flourish','lora-latin-400-italic.woff2']].map(([k,f])=>'@font-face{font-family:'+k+';font-style:'+(k==='Flourish'?'italic':'normal')+';src:url(data:font/'+f.split('.')[1]+';base64,'+b64('../Fonts/'+f)+')}').join('')
const script=(await build({entryPoints:['main.mjs'],bundle:true,write:false,minify:true,target:'es2020'})).outputFiles[0].text
const settings={FONTS:fonts+'.photo,#sky{background-image:url(data:image/png;base64,'+b64('studies.png')+')}',
 CAFE:'data:audio/mpeg;base64,'+b64('../Audio/Kopitiam.mp3'),STRINGS:'data:audio/mpeg;base64,'+b64('../Audio/Plucked-Strings.mp3'),LOGIC:script+'\n/*'+readFileSync('Licenses.txt','utf8')+'*/'}
const page=readFileSync('opening.html','utf8').replace(/FONTS|CAFE|STRINGS|LOGIC/g,v=>settings[v])
writeFileSync('../Kalau-Aku-Pulang.html',page)
