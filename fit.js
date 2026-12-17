// SPDX-License-Identifier: Apache-2.0
// Inputs share one explicit unit. Edge and brim are radial, per side.
export function fit(job) {
  const {unit, plate, kind, size, edge, brim} = job
  const factor=new Map([['mm',1],['cm',10],['in',25.4]]).get(unit)
  if (!factor) return {status:'ask-units', rules:['units']}
  if (!['disk','rectangle','envelope'].includes(kind)) throw Error('Unsupported shape')
  const valid=(n)=>Number.isFinite(n) && n*factor>=0.001 && n*factor<=100000
  const pair=(a,n)=>Array.isArray(a) && a.length===n && Array.from(a).every(valid)
  if (!pair(plate,2) || !pair(size,kind==='disk'?1:2) ||
      ![edge,brim].every(x=>x===0 || valid(x))) throw Error('Invalid dimensions or missing reserve')
  const [A,B]=plate.map(x=>factor*x)
  const [w,h=w]=size.map(x=>factor*x)
  const reserve=(edge+brim)*factor
  const X=A-2*reserve, Y=B-2*reserve
  const angles=[0], rules=['units','reserve']
  if (kind!=='disk') {
    rules.push('rotation')
    angles.push(Math.PI/2)
    if (w!==h) {
      const q=(X-Y)/(w-h)
      if (Math.abs(q)<=1) angles.push(Math.acos(q/Math.SQRT2)-Math.PI/4)
    }
  }
  let best
  for (const t of angles) {
    const c=Math.cos(t), s=Math.sin(t)
    const span=[w*c+h*s,w*s+h*c]
    const slack=[X-span[0],Y-span[1]]
    const min=Math.min(...slack)
    if (!best || min>best.min) best={min,slack,span,angle:t*180/Math.PI}
  }
  const status=best.min>1e-7 ? 'fits' : best.min>=-1e-7 ? 'review-contact' :
    kind==='envelope' ? 'check-outline' : 'too-large'
  return {status, rules, ...best, reserve, plate:[A,B], size:[w,h]}
}
