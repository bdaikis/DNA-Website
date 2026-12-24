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
 current=i;options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 if(i)try{await tracks[i].play()}catch(err){if(next===generation){play(0);$('#warning').textContent='Audio unavailable. Try a different browser.'}}
}
let generation=0
options.forEach((btn,i)=>btn.onclick=()=>play(i))
document.addEventListener('visibilitychange',()=>{if(current&&document.hidden)play(0)})

// The cloth reacts only in the margins. A keyboard or touch reader never needs to move a cursor.
const cloth=$('.tapestry'),ctx=cloth.getContext('2d'),hero=$('#start')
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
const map=$('#world'),info=$('#info'),view=$('#zoomMap'),theme=themes[1],wide=shape(),local=shape(home,true)

const image=draw(wide,theme,-1,'intro')
view.innerHTML=image
const [sx,sy]=wide.sg
const anchor=[sx/5.6,sy/5.6]
const globe=view.querySelector('svg'),markers=globe.querySelector('#intro-Markers')
globe.style.transformOrigin=anchor.join('% ')+'%'
const sky=$('#sky'),reveal=$('#reveal'),photos=all('.photo'),bar=$('#progress'),skip=$('.skip')
let scheduled=false
function renderScroll(){
 scheduled=false
 const h=innerHeight,top=scrollY
 bar.style.transform='scaleX('+clamp(top/Math.max(1,document.documentElement.scrollHeight-h))+')'
 const bottom=$('#end').getBoundingClientRect().top<h*.5
 skip.href=bottom?'#start':'#end'
 skip.lastChild.textContent=bottom?'Back to title':'Skip to globe'
 const b=reveal.getBoundingClientRect()
 const frozen=reduce.matches||h<=500
 const p=frozen?0:clamp(-b.top/Math.max(1,b.height-reveal.querySelector('.pin').offsetHeight))
 const u=clamp((p-.06)/.92),eased=.5-Math.cos(u*Math.PI)/2
 sky.style.opacity=String(1-clamp((p-.07)/.26))
 sky.style.transform='scale('+(1-.22*clamp(p/.35))+')'
 markers.style.opacity=String(clamp((p-.75)/.18));globe.style.transform='translate('+((50-anchor[0])*(1-eased))+'%,'+((50-anchor[1])*(1-eased))+'%) scale('+Math.pow(13,1-eased)+')'
 for(const pic of photos){
  const r=pic.getBoundingClientRect()
  const drift=frozen?0:clamp((r.top+r.height*.5-h*.5)/h,-.5,.5)*25
  pic.style.setProperty('--y',(58+drift)+'%')
 }
}
function update(){if(!scheduled){scheduled=true;requestAnimationFrame(renderScroll)}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update)
reduce.addEventListener('change',()=>{update();weave()});renderScroll()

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
function article(){
 const [title,...paras]=story[lang]
 $('article').lang=lang?'ms':'en'
 $('article').innerHTML='<h2 id="readtitle">'+title+'</h2><span class="caps">'+(lang?'Nadia · Cerita rekaan':'Nadia · Fictional sample')+'</span>'+paras.map(p=>'<p>'+p+'</p>').join('')
 $('#lang').textContent=lang?'English':'Bahasa Melayu'
 dialog.scrollTop=0
}
function read(){article();dialog.showModal()}
$('.open').onclick=read;$('#lang').onclick=()=>{lang=1-lang;article()}
$('.close').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>document.body.style.overflow='')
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
 const positions=zoomed?[[-70,28],[12,58],[78,-10]].map(([a,b])=>[scene.sg[0]+a,scene.sg[1]+b]):scene.pts[0].visible?[scene.sg]:[]
 positions.forEach(([x,y],i)=>{
  const b=button(map,'',()=>loadView(true,zoomed?i:-1),'place')
  b.setAttribute('aria-label',zoomed?authors[i]:'Singapore')
  b.style.left=x/5.6+'%';b.style.top=y/5.6+'%'
 })
}
function loadView(city,index){
 const previous=zoomed
 zoomed=city;who=index;centre=home;drawMap()
 const top=city?'Singapore · '+(index<0?'Three writers':'Fictional excerpt'):'Explore the archive'
 const title=!city?'Across the globe':index<0?'Singapore':authors[index]
 const story=!city?'Drag to turn the globe. Select Singapore to meet three writers.':index<0?'Choose a writer to see their journey.':excerpts[index]
 info.innerHTML='<span class="caps">'+top+'</span><h2>'+title+'</h2><p>'+story+'</p><div class="links"></div>'
 const links=info.querySelector('.links')
 if(!city){button(links,'Singapore · 3 stories',()=>loadView(true,-1));button(links,'Read Nadia’s story',read,'back')}
 if(city&&index===-1)authors.forEach((a,i)=>button(links,a,()=>loadView(true,i)))
 if(index===0)button(links,'Read full story',read)
 if(index>=0)button(links,'All writers',()=>loadView(true,-1),'back')
 if(city)button(links,'World view',()=>loadView(false,-1),'back')
 if(!reduce.matches&&previous!==city)map.querySelector('svg').animate([{opacity:.15,transform:'scale(.72)'},{opacity:1,transform:'scale(1)'}],{duration:560,easing:'ease-out'})
}
map.onpointerdown=e=>{
 if(!e.isPrimary||zoomed||e.target.closest('button'))return
 drag={cx:e.clientX,cy:e.clientY,o:[...centre],id:e.pointerId};map.setPointerCapture(e.pointerId)
}
map.onpointermove=e=>{
 if(drag&&drag.id===e.pointerId){
  const s=155/map.offsetWidth
  centre=[((drag.o[0]-(e.clientX-drag.cx)*s)%360+540)%360-180,clamp(drag.o[1]+(e.clientY-drag.cy)*s,-60,60)]
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;drawMap()})
 }else if(!reduce.matches&&pointer.matches){
  const bounds=map.getBoundingClientRect(),scale=bounds.width/560
  map.querySelectorAll('#explore-Markers>circle,#explore-Markers>g').forEach(m=>{
   const c=m.tagName==='circle'?m:m.querySelector('circle')
   const d=Math.hypot(e.clientX-bounds.left-c.cx.baseVal.value*scale,e.clientY-bounds.top-c.cy.baseVal.value*scale)
   m.style.transform='scale('+(1+(zoomed?.18:.5)*clamp(1-d/93)**2)+')'
  })
 }
}
map.onpointerleave=()=>map.querySelectorAll('#explore-Markers>*').forEach(m=>m.style.transform='')
map.onlostpointercapture=map.onpointercancel=()=>drag=null
loadView(false,-1)
