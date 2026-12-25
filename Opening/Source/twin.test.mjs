import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance} from './twin.mjs'

for(const hz of [30,60,120]){
 test('Grip lags, overshoots and settles at '+hz+' Hz',()=>{
  for(const direction of [-1,1]){
   const state={angle:0,speed:0,vx:0,vy:0}
   let lag=0,rebound=0
   for(let frame=0;frame<2*hz;frame++){
    const moving=frame<hz*.2
    advance(state,moving?direction*850/hz:0,0,1/hz)
    if(moving)lag=Math.min(lag,state.angle*direction)
    else rebound=Math.max(rebound,state.angle*direction)
    assert.ok(Math.abs(state.angle)<=1.29)
   }
   assert.ok(lag<-.35)
   assert.ok(rebound>.5)
   assert.ok(Math.abs(state.angle)<.01)
  }
 })
}
