import {fit} from './fit.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const cases=JSON.parse(readFileSync('cases.json'))
for(const job of cases) assert.equal(fit(job).status,job.expected)
assert.equal(fit(cases[0]).angle,45)
assert.equal(fit(cases[2]).min,-2)
assert.equal(fit(cases[4]).angle,90)
for (const patch of [{size:[-1,2]}, {plate:[0,1]}, {edge:NaN}, {brim:undefined},
  {plate:[,5]}, {size:['12',2]}, {edge:null}, {kind:'star'}, {size:[Infinity,1]}])
  assert.throws(()=>fit({...cases[0],...patch}))
// Independent oracle: rotate all four vertices at 0.1-degree increments.
// The nearest grid point is at most 0.05 degrees from a true maximum.
// Each projection changes by at most hypot(w,h) times the angular step.
let seed=271828
const draw=()=>1+((seed=Math.imul(seed,1664525)+1013904223>>>0)%300)
for(let i=0;i<1000;i++){
  const A=draw(),B=draw(),w=draw(),h=draw()
  const job={...cases[0],plate:[A,B],size:[w,h]}
  const r=fit(job)
  const score=t=>{
    const c=Math.cos(t),s=Math.sin(t)
    let x=0,y=0
    for(const a of [-w,w]) for(const b of [-h,h]) {
      x=Math.max(x,a*c-b*s)
      y=Math.max(y,a*s+b*c)
    }
    return Math.min(A-8-x,B-8-y)
  }
  let grid=-Infinity
  for(let n=0;n<=900;n++) grid=Math.max(grid,score(n*Math.PI/1800))
  assert.ok(Math.abs(r.min-score(r.angle*Math.PI/180))<1e-8)
  assert.ok(r.min>=grid-1e-8 && r.min-grid<=Math.hypot(w,h)*Math.PI/3600+1e-8)
  assert.ok(Math.abs(r.min-fit({...job,plate:[B,A]}).min)<1e-8)
}
console.log('PASS | 6 scenarios, 9 invalid inputs, 1000 vertex sweeps and axis swaps')
