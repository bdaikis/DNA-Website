import {mountTwin} from './twin.mjs'
import {shape,draw,themes,home,authors} from './maps.mjs'
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const pointer=matchMedia('(hover:hover) and (pointer:fine)')
const tracks=[null,$('#cafe'),$('#music')],options=all('.audio button')
let current=0
async function play(i){
 const next=++generation
 $('#warning').textContent=''
 for(const track of tracks.slice(1))if(track!==tracks[i])track.pause()
 current=i;sound.dataset.active=String(i>0);options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 if(i)try{await tracks[i].play()}catch(err){if(next===generation){play(0);$('#warning').textContent='Audio unavailable. Try a different browser.'}}
}
let generation=0
options.forEach((btn,i)=>btn.onclick=()=>play(i))
document.addEventListener('visibilitychange',()=>{if(current&&document.hidden)play(0)})

// The cloth reacts only in the margins. A keyboard or touch reader never needs to move a cursor.
const cloth=$('.tapestry'),ctx=cloth.getContext('2d'),hero=$('main')
let cw=0,ch=0,tx=-500,ty=-500,px=tx,py=ty,loop=0,tiles=[]
function size(){
 const scale=Math.min(devicePixelRatio,2)
 cw=cloth.clientWidth;ch=cloth.clientHeight
 cloth.width=cw*scale;cloth.height=ch*scale;ctx.setTransform(scale,0,0,scale,0,0)
 tiles=[]
 const gap=clamp(cw*.046,31,72),cols=Math.ceil(cw*.36/gap),n=Math.ceil(ch/gap)+2
 for(let side=0;side<2;side++)for(let j=-n;j<=n;j++)for(let i=0;i<cols;i++){
  let x=(i+(Math.abs(j)%2)*.5)*gap+gap*.08,y=ch*.5+j*gap*.55
  const outer=cw<640?cw*.16:cw*.32
  let d=x/outer+Math.abs(j)*gap*.32/ch
  if(d>1.04||y< -gap||y>ch+gap)continue
  tiles.push({x:side?cw-x:x,y,d,s:gap*(j%2?.46:1),side})
 }
 weave()
}
function weave(){
 ctx.clearRect(0,0,cw,ch)
 for(const {x,y,d,s} of tiles){
  const strength=reduce.matches?0:Math.pow(Math.max(0,1-Math.hypot(px-x,py-y)/165),2)
  const alpha=clamp(1-d)*.55+strength*.36
  if(alpha<.01)continue
  ctx.save();ctx.translate(x,y)
  const r=s*(1+strength*.48);ctx.scale(r,r)
  ctx.fillStyle='#a4772e';ctx.strokeStyle='#af8443';ctx.globalAlpha=alpha
  ctx.lineWidth=.013
  ctx.beginPath();ctx.moveTo(0,-.48);ctx.lineTo(.44,0);ctx.lineTo(0,.48);ctx.lineTo(-.44,0);ctx.closePath();ctx.stroke()
  ctx.beginPath()
  for(let j=0;j<4;j++){
   ctx.moveTo(-.098,-.088);ctx.lineTo(-.098,-.17);ctx.lineTo(-.055,-.17);ctx.lineTo(-.055,-.25);ctx.lineTo(0,-.317);ctx.lineTo(.055,-.25);ctx.lineTo(.055,-.17);ctx.lineTo(.098,-.17);ctx.lineTo(.098,-.088);ctx.lineTo(0,-.15);ctx.closePath()
   ctx.moveTo(.078,-.078);ctx.lineTo(.173,-.104);ctx.lineTo(.205,-.205);ctx.lineTo(.104,-.173);ctx.closePath()
   ctx.rotate(Math.PI/2)
  }
  ctx.fill();ctx.rotate(Math.PI/4);ctx.fillStyle='#a13c25';ctx.fillRect(-.068,-.068,.136,.136)
  ctx.restore()
 }
}
function move(){
 px+=(tx-px)*.28;py+=(ty-py)*.28;weave()
 loop=Math.abs(tx-px)+Math.abs(ty-py)>1?requestAnimationFrame(move):0
}
hero.onpointermove=e=>{
 if(!pointer.matches||reduce.matches)return
 tx=e.clientX;ty=e.clientY-hero.getBoundingClientRect().top
 if(!loop)loop=requestAnimationFrame(move)
}
hero.onpointerleave=()=>{tx=px=-500;ty=py=-500;weave()}
new ResizeObserver(size).observe(cloth);size()
const map=$('#world'),info=$('#info'),atlas=$('#atlas'),theme=themes[1],wide=shape(),local=shape(home,true)
const sound=$('#sound'),panel=$('#options')
function menu(open){
 panel.hidden=!open
 sound.setAttribute('aria-expanded',String(open))
}
sound.onclick=()=>menu(panel.hidden)
panel.onclick=e=>{
 if(e.target.closest('button')){menu(false);sound.focus()}
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))menu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menu(false)})

// The two original lines share a baseline in the masthead. Measure again after
// font loads and orientation changes so the same words travel in both directions.
const lines=all('h1 > *'),enter=$('.enter'),back=$('#home'),present=$('.present'),flower=$('.flower'),stage=$('#stage')
let layout=[],progress=0,target=0,tick=0,last=0,snapTimer=0
function measure(){
 lines.forEach(el=>el.style.transform='none')
 const [one,two]=lines.map(el=>el.getBoundingClientRect())
 const mast=atlas.offsetTop
 const ratio=Math.min(mast*.54/one.height,(innerWidth-134)/(one.width+two.width+one.height*.23))
 const space=one.height*.23*ratio
 back.style.width=(one.width+two.width)*ratio+space+12+'px'
 layout=[one,two].map((box,i)=>({
  x:(i?1:-1)*((i?one.width:two.width)*ratio+space)/2,
  y:mast/2-one.top-one.height/2,height:one.height,ratio
 }))
 paint()
}
function paint(){
 const p=reduce.matches?Number(progress>=.5):progress
 const intro=clamp(1-p*2.6)
 // Allow the words to move apart before closing the gap between baselines.
 const rise=1-clamp(1-p/.79)**2
 const spread=clamp((p-.1)/.62)
 const join=spread*spread*(3-2*spread)
 const align=clamp((p-.7)/.3)
 for(const [i,{x,y,height,ratio}] of layout.entries()){
  const scale=ratio+(1-ratio)*clamp(1-p/.7)**2
  const separation=height*scale*(1-align*align*(3-2*align))
  const dy=y*rise+i*(separation-height)
  lines[i].style.transform='translate('+x*join+'px,'+dy+'px) scale('+scale+')'
 }
 flower.style.opacity=enter.style.opacity=intro
 present.style.opacity=clamp(1-p*7)
 present.style.transform='translateY('+(-220*p)+'px)'
 flower.style.transform='scale('+(1-.45*p)+')'
 cloth.style.opacity=1-p*.63
 atlas.style.opacity=clamp((p-.09)*1.55)
 stage.style.transform='translateY('+(1-p)*6+'%) scale('+(.18+.82*p)+')'
 $('.hint').style.opacity=clamp((p-.76)/.24)
}
function animate(time){
 const dt=clamp(time-last,1,48)
 last=time
 progress+=(target-progress)*(1-Math.exp(-dt/65))
 if(Math.abs(target-progress)<.001)progress=target
 paint()
 tick=progress===target?0:requestAnimationFrame(animate)
}
function seek(value){
 target=clamp(value)
 if(reduce.matches){progress=target;paint()}
 else if(!tick){last=performance.now();tick=requestAnimationFrame(animate)}
}
// Keep map magnification independent of the title transition and the city view.
let zoom=1,goal=1,zoomFrame=0,zoomStart=0,fromZoom=1
function applyZoom(){
 map.style.transform='scale('+zoom+')'
 map.style.setProperty('--inverse',1/zoom)
}
function stepZoom(time){
 const remaining=clamp(1-(time-zoomStart)/245)
 zoom=goal+(fromZoom-goal)*remaining**3
 applyZoom()
 zoomFrame=zoom===goal?0:requestAnimationFrame(stepZoom)
}
function setZoom(value,instant=false){
 const next=clamp(value,1,4)
 if(!instant&&next===goal)return
 fromZoom=zoom
 zoomStart=performance.now()
 goal=next
 if(instant||reduce.matches){
  cancelAnimationFrame(zoomFrame)
  zoomFrame=0
  zoom=goal
  applyZoom()
 }else if(!zoomFrame&&goal!==zoom)zoomFrame=requestAnimationFrame(stepZoom)
}
function go(globe){
 clearTimeout(snapTimer)
 menu(false)
 if(!globe){setZoom(1,true);if(zoomed||centre!==home)loadView(false,-1)}
 const focus=document.activeElement
 atlas.inert=!globe
 back.hidden=!globe
 enter.hidden=globe
 present.setAttribute('aria-hidden',String(globe))
 seek(globe?1:0)
 if(globe&&focus===enter)back.focus({preventScroll:true})
 if(!globe&&(focus===back||atlas.contains(focus)))enter.focus({preventScroll:true})
}
function settle(){go(target>=.5)}
enter.onclick=()=>go(true)
back.onclick=()=>go(false)
new ResizeObserver(measure).observe(hero)
document.fonts.ready.then(measure)
reduce.addEventListener('change',()=>{weave();settle()})
measure()

// Keep the document fixed. Wheel deltas drive depth until input pauses.
// Once the intro has settled, only the title button can return to it.
addEventListener('wheel',e=>{
 if(dialog.open||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?36:e.deltaMode===2?innerHeight:1)
 if(!atlas.inert){
  if(!zoomed)setZoom(goal*Math.exp(-clamp(delta,-260,260)*.0026))
  return
 }
 if((target===0&&delta<0)||(target===1&&delta>0))return
 clearTimeout(snapTimer)
 menu(false)
 seek(target+delta/clamp(innerHeight*.22,132,184))
 snapTimer=setTimeout(settle,155)
},{passive:false})
let swipe=null
hero.addEventListener('touchstart',e=>{
 if(e.touches.length!==1){swipe=null;settle();return}
 const t=e.touches[0]
 swipe={x:t.clientX,y:t.clientY,from:target,vertical:null,level:atlas.inert?null:goal}
},{passive:true})
hero.addEventListener('touchmove',e=>{
 if(!swipe)return
 const t=e.touches[0],dx=t.clientX-swipe.x,dy=swipe.y-t.clientY
 if(swipe.vertical===null&&Math.hypot(dx,dy)>7)swipe.vertical=Math.abs(dy)>Math.abs(dx)
 if(swipe.vertical){
  if(swipe.level!==null){
   if(!zoomed)setZoom(swipe.level*Math.exp(-dy/230))
   return
  }
  clearTimeout(snapTimer)
  seek(swipe.from+dy/clamp(innerHeight*.32,110,300))
 }
},{passive:true})
function finishSwipe(){
 if(swipe?.vertical&&swipe.level===null)settle()
 swipe=null
}
hero.addEventListener('touchend',finishSwipe)
hero.addEventListener('touchcancel',finishSwipe)
addEventListener('keydown',e=>{
 if(dialog.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){
  if(!panel.hidden){menu(false);sound.focus()}
  else if(zoomed)loadView(who>=0,-1)
  else if(!atlas.inert)setZoom(1)
  else go(false)
  return
 }
 if(e.key===' '&&e.target.closest('button'))return
 if(!atlas.inert){
  if(zoomed)return
  if(['ArrowUp','PageUp','+','=','ArrowDown','PageDown','-','0','Home'].includes(e.key)){
   e.preventDefault()
   if(e.key==='Home'||e.key==='0'){loadView(false,-1);setZoom(1)}
   else setZoom(goal*(['ArrowUp','PageUp','+','='].includes(e.key)?1.3:1/1.3))
  }
  return
 }
 if(['ArrowDown','PageDown','End',' ','ArrowUp','PageUp','Home'].includes(e.key)){
  e.preventDefault()
  go(['ArrowDown','PageDown','End',' '].includes(e.key)&&!(e.key===' '&&e.shiftKey))
 }
})

const story=[
 ['Two years in Singapore','The morning I told my sister I was leaving, she had already ordered for both of us. Two kopi O, one set of kaya toast. We’d been splitting breakfast since school.',
 '“How long?” she asked. Two years. That was the length of the contract. In KL I was still assisting on projects. In Singapore I’d get to run one. On the bus down, I booked my first three trips back.',
 'By the second year I knew which fruit stall would cut a papaya in half for me. I’d found a dentist. I was training a new colleague, and I wanted to see the project through.',
 'The week my contract was up, I signed for one more year. My sister asked when I was coming back. I opened my calendar to check the next long weekend. She meant for good.',
 'I still don’t have a date for her. When I go back to KL, I get to the shop early. I order for both of us.'],
 ['Dua tahun di Singapura','Pagi saya beritahu kakak yang saya akan berpindah, dia dah pun memesan sarapan untuk kami berdua. Dua kopi O, satu set roti bakar kaya. Sejak sekolah lagi kami berkongsi sarapan.',
 '“Berapa lama?” tanya kakak. Dua tahun. Itulah tempoh kontrak saya. Di KL, saya masih membantu orang lain menguruskan projek. Di Singapura, saya dapat mengetuai projek sendiri. Dalam bas ke selatan, saya terus menempah tiket untuk tiga perjalanan pertama pulang ke KL.',
 'Masuk tahun kedua, saya dah tahu gerai buah mana yang sudi menjual betik separuh kepada saya. Saya dah ada doktor gigi sendiri. Saya sedang melatih rakan sekerja baharu dan saya nak siapkan projek itu.',
 'Apabila kontrak saya tamat, saya sambung setahun lagi. Kakak tanya bila saya nak balik. Saya buka kalendar untuk tengok cuti panjang yang seterusnya. Rupanya dia maksudkan balik terus.',
 'Sampai sekarang saya belum ada jawapan. Bila balik ke KL, saya sampai awal di kedai. Kali ini, saya yang pesan sarapan untuk kami berdua.']
]
let lang=0
const dialog=$('dialog')
mountTwin($('#twin'),$('#poses'),dialog,reduce)
function article(){
 const [title,...paras]=story[lang]
 $('article').lang=lang?'ms':'en'
 $('article').innerHTML='<h2 id="readtitle">'+title+'</h2><span class="caps">'+(lang?'Nadia · Cerita rekaan':'Nadia · Fictional sample')+'</span>'+paras.map(p=>'<p>'+p+'</p>').join('')
 $('#lang').textContent=lang?'English':'Bahasa Melayu'
 dialog.scrollTop=0
}
function read(){article();dialog.showModal()}
$('#lang').onclick=()=>{lang=1-lang;article()}
$('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})

const excerpts=['My sister asked when I was coming back. I opened my calendar to check the next long weekend. She meant for good.','I used to take the last bus back to KL on Fridays. A few years later, I found myself asking my parents to come down for the weekend instead.','The workshop in Kuala Lumpur was where I learned the trade. In Singapore I got to teach it. I still call my old boss when I get stuck.']
let centre=home,zoomed=false,who=-1,drag=null,frame=0
function button(node,name,fn,cls=''){
 const a=document.createElement('button');a.textContent=name;a.className=cls;a.onclick=fn;node.append(a);return a
}
function drawMap(){
 const scene=zoomed?local:centre===home?wide:shape(centre)
 map.classList.toggle('city',zoomed)
 map.innerHTML=draw(scene,theme,who,'explore')
 map.querySelector('svg').setAttribute('viewBox','30 30 500 500')
 const positions=zoomed?[[-70,28],[12,58],[78,-10]].map(([a,b])=>[scene.sg[0]+a,scene.sg[1]+b]):scene.pts[0].visible?[scene.sg]:[]
 positions.forEach(([x,y],i)=>{
  const b=button(map,'',()=>loadView(true,zoomed?i:-1),'place')
  b.setAttribute('aria-label',zoomed?authors[i]:'Singapore')
  b.style.left=(x-30)/5+'%';b.style.top=(y-30)/5+'%'
 })
}
function loadView(city,index){
 setZoom(1,true)
 const previous=zoomed
 zoomed=city;who=index;centre=home;drawMap()
 atlas.classList.toggle('detail',city)
 info.hidden=!city
 info.replaceChildren()
 if(city){
  const title=index<0?'Singapore':authors[index]
  const copy=index<0?'Choose a writer to see their journey.':excerpts[index]
  const label=index<0?'Three fictional writers':'Singapore · Fictional excerpt'
  info.innerHTML='<span class="caps">'+label+'</span><h2 tabindex="-1">'+title+'</h2><p>'+copy+'</p><div class="links"></div>'
  const links=info.querySelector('.links')
  if(index<0)authors.forEach((a,i)=>button(links,a,()=>loadView(true,i)))
  if(index===0)button(links,'Read full story',read)
  if(index>=0)button(links,'All writers',()=>loadView(true,-1),'back')
  button(links,'World view',()=>loadView(false,-1),'back')
  info.querySelector('h2').focus({preventScroll:true})
 }else if(previous)map.querySelector('.place').focus({preventScroll:true})
 if(!reduce.matches&&previous!==city)map.querySelector('svg').animate([{opacity:.15,transform:'scale(.72)'},{opacity:1,transform:'scale(1)'}],{duration:560,easing:'ease-out'})
}
map.onpointerdown=e=>{
 if(!e.isPrimary||zoomed||e.target.closest('button'))return
 drag={cx:e.clientX,cy:e.clientY,o:[...centre],id:e.pointerId};map.setPointerCapture(e.pointerId)
}
map.onpointermove=e=>{
 if(drag&&drag.id===e.pointerId){
  const dx=e.clientX-drag.cx,dy=e.clientY-drag.cy
  if(e.pointerType==='touch'&&!drag.rotating){
   if(Math.hypot(dx,dy)<8)return
   if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
   drag.rotating=true
  }
  const s=140/(map.offsetWidth*zoom)
  centre=[((drag.o[0]-(e.clientX-drag.cx)*s)%360+540)%360-180,clamp(drag.o[1]+(e.clientY-drag.cy)*s,-60,60)]
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;drawMap()})
 }else if(!reduce.matches&&pointer.matches){
  const bounds=map.getBoundingClientRect(),scale=bounds.width/500
  map.querySelectorAll('#explore-Markers>circle,#explore-Markers>g').forEach(m=>{
   const c=m.tagName==='circle'?m:m.querySelector('circle')
   const d=Math.hypot(e.clientX-bounds.left-(c.cx.baseVal.value-30)*scale,e.clientY-bounds.top-(c.cy.baseVal.value-30)*scale)
   m.style.transform='scale('+(1+(zoomed?.18:.5)*clamp(1-d/93)**2)+')'
  })
 }
}
map.onpointerleave=()=>map.querySelectorAll('#explore-Markers>*').forEach(m=>m.style.transform='')
map.onlostpointercapture=map.onpointercancel=()=>drag=null
loadView(false,-1)
