import {resolve} from 'node:path'
import {writeFileSync as write,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pin,queries,cli,check,json} from './receipts.js'
const root='.work/live'
mkdirSync(root,{recursive:true})
const config=resolve(root,'mount.json')
write(config,json({agentId:'box',sessionId:'plate-fit',auditDir:resolve(root,'audit'),
  mounts:[{...pin,id:'files',path:resolve('image/files.v5'),policyPath:resolve('image/policy.json'),agents:['box'],principal:'box:reader'}]}))
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
const p=spawn(process.execPath,['node_modules/@knolo/mcp/bin/knolo-mcp.mjs','--config',config],{stdio:['pipe','pipe','inherit']})
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
function send(o){p.stdin.write(JSON.stringify({jsonrpc:'2.0',...o})+'\n')}
async function call(id,method,params){
  send({id,method,params})
  for(;;){
    const row=await lines.next()
    if(row.done)throw Error('MCP closed')
    const r=JSON.parse(row.value)
    if(r.id!==id)continue
    if(r.error||r.result?.isError)throw Error(JSON.stringify(r))
    return r.result
  }
}
try {
  await call(1,'initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'plate-fit',version:'1.0'}})
  send({method:'notifications/initialized'})
  let id=2
  for (const [key,query] of Object.entries(queries)){
    const result=await call(id++,'tools/call',{name:'knolo_search',arguments:{query}})
    const {hits,receipts}=JSON.parse(result.content[0].text)
    assert.equal(hits.length,1)
    assert.ok(hits[0].excerpt.startsWith('source: notes/'+key+'.md'))
    assert.equal(receipts[0].stateRoot,pin.stateRoot)
    cli('receipt','export',receipts[0].receiptId,'--config',config,'--out',root+'/'+key+'.json','--redact')
  }
}finally{p.stdin.end();p.kill()}
check(root,true)
