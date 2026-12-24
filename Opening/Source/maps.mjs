import {geoDistance,geoOrthographic,geoGraticule,geoPath} from 'd3-geo'
import {mesh,feature} from 'topojson-client'
import atlas from './earth.json' with {type:'json'}
import detail from 'world-atlas/countries-50m.json' with {type:'json'}

const tones={paper:'#F5EDDA',ink:'#252F32',land:'#FFF9EB',gold:'#BA9140',pin:'#AC3F25',coast:'#695935'}
export const themes=[
 {...tones,name:'Parchment',sea:'#EFE1BF',thread:'#A17731',light:'#FFF7D6',line:'#9B804A',density:.30},
 {...tones,name:'Indigo',sea:'#142943',thread:'#E3B767',light:'#FFE3A0',line:'#A7BCCA',density:.59}
]
export const home=[108,5],city=[103.82,1.35],origin=[101.6869,3.139]
export const authors=['Nadia','Jin','Ravi']
const points=[city,[139.69,35.69],[144.96,-37.81],[55.27,25.2],[174.76,-36.85],[126.98,37.56],[115.86,-31.95],[78.48,17.38],[-.128,51.507],[-123.12,49.28],[-79.38,43.65],[4.9,52.37],[-122.42,37.77]]
const world=[atlas,detail].map((a,i)=>({land:feature(a,a.objects.land),countries:mesh(a,a.objects.countries,(a,b)=>a!==b),my:feature(a,a.objects.countries.geometries.find(g=>g.id==='458')),grid:geoGraticule().step(i?[1,1]:[15,15])()}))
const round=x=>Math.round(x*100)/100
const disk=(x,y,r,fill,stroke='none',w=0)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const line=(d,fill,stroke='none',w=0,more='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+more+'/>'
const group=(id,body,more='')=>'<g id="'+id+'" '+more+'>'+body+'</g>'
const flower=[],inlay=[],filaments=[]
function turn(arr,j){return arr.map(([x,y])=>[[x,y],[-y,x],[-x,-y],[y,-x]][j])}
function dia(x,y,w,h=w){return [[x-w,y],[x,y-h],[x+w,y],[x,y+h]]}
for(let j=0;j<4;j++){
 flower.push(turn([[-.1,-.09],[-.1,-.17],[-.055,-.17],[-.055,-.235],[0,-.296],[.055,-.235],[.055,-.17],[.1,-.17],[.1,-.09],[0,-.147]],j))
 flower.push(turn([[.084,-.084],[.174,-.102],[.205,-.205],[.102,-.174]],j))
 flower.push(turn(dia(0,-.355,.027,.035),j))
 inlay.push(turn(dia(0,-.198,.026,.046),j))
 filaments.push(turn([[0,-.453],[.453,0],[.431,0],[0,-.431]],j))
}
flower.push(dia(0,0,.099),dia(.5,0,.051),dia(0,.5,.051))
inlay.push(dia(0,0,.037))
const small=[dia(0,0,.111),...Array.from({length:4},(_,j)=>turn(dia(0,.17,.035),j))]
// Measure the tangent axes at each tile so the repeat follows the curved surface.
// Export paths already trimmed to the globe for SVG editors that drop clipPath.
function cut(polygon){
 const r=247.88, dist=([x,y])=>Math.hypot(x-280,y-280)
 if(polygon.every(v=>dist(v)<r))return polygon
 for(let i=0;i<180&&polygon.length;i++){
  const a=i*Math.PI/90,co=Math.cos(a),si=Math.sin(a)
  const half=([x,y])=>(x-280)*co+(y-280)*si-r
  const output=[]
  let prev=polygon.at(-1),from=half(prev)
  for(const vertex of polygon){
   const to=half(vertex)
   if((from<0)!==(to<0)){
    const t=from/(from-to)
    output.push([prev[0]+(vertex[0]-prev[0])*t,prev[1]+(vertex[1]-prev[1])*t])
   }
   if(to<0)output.push(vertex)
   from=to;prev=vertex
  }
  polygon=output
 }
 return polygon
}
function fabric(p,c,z,exporting){
 const groups=[[],[],[],[]],step=z?.77:12
 function stamp(shapes,ix,x,y,a,b,d,e){
  const dest=groups[ix]
  for(const shape of shapes){
   if(exporting){
    const vertices=cut(shape.map(([u,v])=>[x+a*u+d*v,y+b*u+e*v]))
    if(vertices.length>=3)dest.push('M'+vertices.map(([x,y])=>round(x)+' '+round(y)).join('L')+'Z')
    continue
   }
   for(let k=0;k<shape.length;k++){
    const [u,v]=shape[k]
    dest.push((k?'L':'M')+round(x+a*u+d*v)+' '+round(y+b*u+e*v))
   }
   dest.push('Z')
  }
 }
 for(let j=-7;j<=7;j++){
  const lat=z?2.36+j*step:j*step
  if(Math.abs(lat)>84)continue
  for(let i=-15;i<15;i++){
   const lon=z?102.85+i*step:c[0]+(Math.round(c[0]/step)-c[0]/step+i)*step
   if(z&&Math.abs(i)>6)continue; if(!z&&geoDistance([lon,lat],c)>1.48)continue
   const [x,y]=p([lon,lat])
   if(Math.hypot(x-280,y-280)>286)continue
   const [l,t]=p([lon-step/2,lat]),[r,q]=p([lon+step/2,lat]),[u,v]=p([lon,lat-step/2]),[w,h]=p([lon,lat+step/2])
   const args=[x,y,r-l,q-t,u-w,v-h]
   stamp(filaments,0,...args);stamp(flower,1,...args);stamp(inlay,2,...args)
   const [sx,sy]=p([lon+step/2,lat-step/2])
   stamp(small,3,sx,sy,r-l,q-t,u-w,v-h)
  }
 }
 return groups.map(g=>g.join(''))
}
export function projection(center=home,z=false){
 return geoOrthographic().translate([280,280]).scale(z?4360:248).rotate((z?[102.85,2.36]:center).map(v=>-v)).precision(.38).clipExtent([[25,25],[535,535]])
}
export function shape(center=home,z=false,exporting=false){
 const p=projection(center,z),path=geoPath(p).digits(1),a=world[+z]
 if(exporting&&z)p.clipAngle(Math.asin(248/4360)*180/Math.PI)
 const f=fabric(p,center,z,exporting)
 const pts=points.map((loc,k)=>({xy:p(loc),visible:geoDistance(center,loc)<1.445,k}))
 return {pts,f,z,land:path(a.land),borders:path(a.countries),my:path(a.my),net:path(a.grid),sg:p(city),kl:p(origin)}
}
export function draw(data,t,chosen=-1,ns='kap',standalone=false){
 const {pts,f,z,land,borders,my,net,sg:[sx,sy],kl:[ox,oy]}=data
 const dark=t.name==='Indigo'
 const id=k=>ns+'-'+k,g=(key,body,more)=>group(id(key),body,more)
 let sea=disk(280,280,248,t.sea)
 sea+=g('Songket',line(f[0],t.thread,'none',0,'opacity=".55"')+line(f[1],t.thread)+line(f[2],t.light)+line(f[3],t.thread,'none',0,'opacity=".76"'),'opacity="'+t.density+'"')
 sea+=line(net,'none',t.line,.55,'opacity=".35"')
 let body=g('Ocean',sea)
 body+=g('Land',line(land,t.land,dark?'#E2CDA6':t.coast,dark?.8:1.12,'stroke-linejoin="round"')+line(borders||'','none',t.coast,.64,'opacity=".56"'))
 if(my)body+=g('Malaysia',line(my,t.gold,t.coast,1.04))
 let marks=''
 if(!z){
  for(const {xy:[x,y],visible,k} of pts){
   if(!visible)continue
   marks+=disk(x,y,8.5,t.pin,t.land,2.6)
   if(k===0)marks+=disk(x,y,14.6,'none',dark?'#FFE0A1':t.pin,2)
  }
 }else{
  if(chosen>=0){
   const route='M'+round(ox)+' '+round(oy)+'Q'+round(ox+144)+' '+round(oy-14)+' '+round(sx)+' '+round(sy)
   body+=g('Route',line(route,'none',t.pin,4.3,'class="route" pathLength="1" stroke-linecap="round"')+disk(ox,oy,6,t.ink,t.land,2))
  }
  const cluster=[[sx-70,sy+28],[sx+12,sy+58],[sx+78,sy-10]]
  for(const [x,y] of cluster)marks+=line('M'+sx+' '+sy+'L'+x+' '+y,'none',dark?t.gold:t.ink,1.3,'stroke-dasharray="3 4"')
  marks+=disk(sx,sy,7,t.pin,t.land,2)
  cluster.forEach(([x,y],j)=>{
   const hot=j===chosen
   marks+=g(authors[j],disk(x,y,25,hot?t.pin:t.land,dark?t.gold:t.ink,2)+'<text x="'+round(x)+'" y="'+round(y+7)+'" font-family="DM Sans Medium, Arial, sans-serif" font-size="21" text-anchor="middle" fill="'+(hot?t.land:t.ink)+'">'+authors[j][0]+'</text>')
  })
 }
 body+=g('Markers',marks)
 const title='Woven Atlas · '+t.name+(z?' · Singapore':'')
 const header='<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 560 560" role="img" aria-label="'+title+'"><title>'+title+'</title>'
 const edge=disk(280,280,248,'none',t.ink,1.05)+'</svg>'
 if(standalone)return header+g('Atlas',body)+edge
 return header+'<defs><clipPath id="'+id('sphere')+'"><circle cx="280" cy="280" r="248"/></clipPath></defs>'+g('Atlas',body,'clip-path="url(#'+id('sphere')+')"')+edge
}
