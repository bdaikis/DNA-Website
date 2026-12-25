// Hands, in atlas pixels, and the natural lean already drawn in each pose.
const grips=[
 [228,25,0],[559,26,0],[891,26,0],[1220,24,0],
 [226,386,-.23],[555,386,-.22],[889,386,-.21],[1226,386,-.18],
 [225,746,.22],[555,746,.18],[887,746,.2],[1219,746,.18]
]
const limit=(n,max)=>Math.max(-max,Math.min(max,n))

// Positive angles swing right. A moving pivot drives a damped pendulum.
// Integrate in short time steps so a slow frame cannot launch the sprite.
export function advance(state,dx,dy,dt){
 const vx=limit(dx/dt,1700),vy=limit(dy/dt,1700)
 const weight=Math.cos(state.angle)
 state.speed-=((vx-state.vx)*weight-(vy-state.vy)*Math.sin(state.angle))/104
 state.vx=vx
 state.vy=vy
 state.speed=limit(state.speed,22)
 const steps=Math.ceil(dt*180),h=dt/steps
 for(let i=0;i<steps;i++){
  state.speed+=(-147*Math.sin(state.angle)-5.6*state.speed)*h
  state.angle+=h*state.speed
  if(Math.abs(state.angle)>1.29){
   state.angle=limit(state.angle,1.29)
   state.speed*=-.12
  }
 }
}
export function mountTwin(canvas,image,dialog,reduce){
 const ctx=canvas.getContext('2d')
 const root=document.documentElement
 let frame=0,blink=0,x=0,y=0,lastX=0,lastY=0,lastTime=0
 let motion,vertical=0,holdUntil=0
 const arrow=new Path2D('M0 0 L1 20 L6 15 L10 23 L15 21 L11 13 L18 13 Z')
 function stop(){
  clearTimeout(blink)
  cancelAnimationFrame(frame)
  frame=0
  canvas.hidden=true
  root.classList.remove('companion')
 }
 function pose(t){
  const lean=Math.abs(motion.angle)
  if(lean>.15){
   const base=motion.angle<0?4:8
   return base+(lean>.98?3:lean>.63?2:lean>.36?1:0)
  }
  if(t<holdUntil)return vertical
  return t%3900<130?1:0
 }
 function paint(t){
  if(dialog.open||reduce.matches||document.hidden){stop();return}
  const dt=Math.max(1/240,Math.min((t-lastTime)/1000,.05))
  advance(motion,x-lastX,y-lastY,dt)
  lastTime=t;lastX=x;lastY=y
  if(Math.abs(motion.vy)>230){vertical=motion.vy>0?2:3;holdUntil=t+160}
  const index=pose(t),[gx,gy,baked]=grips[index]
  const tilt=motion.angle-baked
  ctx.clearRect(0,0,184,184)
  ctx.save()
  ctx.translate(92,92)
  ctx.rotate(-tilt)
  // Sample the original sheet at the same hand pivot for every frame.
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,gx-152,gy-18,304,344,-30.4,-3.6,60.8,68.8)
  ctx.restore()
  ctx.save()
  ctx.translate(80,72)
  ctx.lineJoin='round';ctx.strokeStyle='#fff9eb';ctx.lineWidth=2.6
  ctx.fillStyle='#142943';ctx.stroke(arrow);ctx.fill(arrow)
  ctx.restore()
  canvas.style.transform='translate3d('+(x-80)+'px,'+(y-72)+'px,0)'
  canvas.hidden=false
  root.classList.add('companion')
  frame=0
  if(Math.abs(motion.angle)>.002||Math.abs(motion.speed)>.02||motion.vx||motion.vy||t<holdUntil){
   frame=requestAnimationFrame(paint)
  }else{
   motion.angle=motion.speed=0
   const phase=t%3900
   blink=setTimeout(wake,(phase<130?130:3900)-phase+1)
  }
 }
 function wake(){
  clearTimeout(blink)
  if(!frame)frame=requestAnimationFrame(paint)
 }
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduce.matches||dialog.open||!image.naturalWidth){stop();return}
  x=Math.round(e.clientX);y=Math.round(e.clientY)
  if(canvas.hidden){
   motion={angle:0,speed:0,vx:0,vy:0}
   lastX=x;lastY=y;lastTime=performance.now()
  }
  wake()
 },{passive:true})
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')stop()})
 root.addEventListener('pointerleave',stop)
 addEventListener('blur',stop)
 document.addEventListener('visibilitychange',stop)
 reduce.addEventListener('change',stop)
 new MutationObserver(stop).observe(dialog,{attributes:true,attributeFilter:['open']})
}
