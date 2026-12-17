import {execFileSync} from 'node:child_process'
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {fit} from './fit.js'
export const queries={rotation:'rotation certificate',units:'missing units',reserve:'margin budget'}
export const pin=JSON.parse(read('image/pin.json'))
export const json=obj=>JSON.stringify(obj,null,2)+'\n'
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
export function cli(...args) {
  return JSON.parse(execFileSync(process.execPath,[bin,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}))
}
const bin=resolve('node_modules/@knolo/cli',JSON.parse(read('node_modules/@knolo/cli/package.json')).bin.knolo)
export function check(dir,save=false){
  const refs={}
  assert.equal(hash(read('image/files.v5')),pin.sha256)
  for(const [key,query] of Object.entries(queries)){
    const path=dir+'/'+key+'.json', receipt=JSON.parse(read(path)).receipt
    assert.deepEqual([receipt.query,receipt.hitCount,receipt.match],[query,1,'all'])
    const run=op=>cli('receipt',op,path,'--pack','image/files.v5')
    const verify=run('verify'),cite=run('cite')
    assert.ok(verify.ok && verify.decision==='allow' && verify.redactedCaller)
    assert.equal(verify.receiptId,receipt.receiptId)
    assert.equal(verify.byteSha256,pin.sha256)
    assert.equal(verify.stateRoot,pin.stateRoot)
    assert.equal(cite.bundleSha256,'sha256-'+hash(read(path)))
    assert.deepEqual(cite.pack,{byteSha256:pin.sha256,stateRoot:pin.stateRoot})
    for(const [op,out] of Object.entries({verify,cite})) {
      const file=dir+'/'+key+'.'+op+'.json'
      if(save) write(file,json(out))
      else assert.deepEqual(JSON.parse(read(file)),out)
    }
    refs[key]=cite.bundleSha256
    console.log(key,verify.integrity,verify.receiptId,cite.bundleSha256.slice(0,19))
  }
  const decisions=JSON.parse(read('cases.json')).map(job=>{
    const {rules,...out}=fit(job)
    assert.equal(out.status,job.expected)
    return {job,...out,evidence:rules.map(key=>({rule:key,bundleSha256:refs[key]}))}
  })
  if(save) write(dir+'/decisions.json',json(decisions))
  else assert.deepEqual(JSON.parse(read(dir+'/decisions.json')),decisions)
}
if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  check('proof')
  mkdirSync('.work',{recursive:true})
  const bytes=read('image/files.v5')
  bytes[bytes.length-5]^=1
  write('.work/bad.v5',bytes)
  for(const op of ['verify','cite']){
    assert.throws(()=>cli('receipt',op,'proof/rotation.json','--pack','.work/bad.v5'),
      e=>e.status>0 && (op!=='cite'||!e.stdout.trim()))
  }
  console.log('PASS | modified image rejected and no citation emitted')
}
