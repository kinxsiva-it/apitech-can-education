import { test } from 'node:test'
import assert from 'node:assert/strict'
import { recoverUploads } from '../scripts/recover-cms-uploads.mjs'
const id = '10000000-0000-4000-8000-000000000030'
const path = `00000000-0000-4000-8000-000000000001/${id}.webp`
function fixture({claimed=path,removeError=null}={}) {
  const calls=[]
  return {calls,client:{
    rpc:async(name,args)=>{calls.push({name,args});return {data:name==='list_cms_upload_cleanup'?[{id}]:claimed}},
    storage:{from:(bucket)=>({remove:async(paths)=>{calls.push({bucket,paths});return {error:removeError}}})},
  }}
}
test('recovery defaults to read-only dry run without claiming or deleting',async()=>{
  const {client,calls}=fixture()
  const result=await recoverUploads(client)
  assert.equal(result.candidates,1); assert.equal(result.apply,false)
  assert.deepEqual(calls,[{name:'list_cms_upload_cleanup',args:undefined}])
})
test('recovery deletes only the canonical path after claiming this intent',async()=>{
  const {client,calls}=fixture()
  const result=await recoverUploads(client,{apply:true})
  assert.equal(result.removed,1)
  assert.deepEqual(calls.slice(1),[{name:'claim_cms_upload_cleanup',args:{p_id:id}},{bucket:'cms-images',paths:[path]}])
})
test('registered or fresh uploads are skipped without touching Storage',async()=>{
  const {client,calls}=fixture({claimed:null})
  assert.equal((await recoverUploads(client,{apply:true})).skipped,1)
  assert.ok(!calls.some(call=>call.bucket))
})
test('invalid paths and Storage failures fail safely for a later retry',async()=>{
  for(const claimed of ['../somewhere.webp',`00000000-0000-4000-8000-000000000001/other.webp`,path]){
    const {client,calls}=fixture({claimed,removeError:{message:'secret-detail'}})
    const result=await recoverUploads(client,{apply:true})
    assert.equal(result.failed,1)
    assert.ok(!JSON.stringify(result).includes('secret-detail'))
    if(claimed!==path) assert.ok(!calls.some(call=>call.bucket))
  }
})
