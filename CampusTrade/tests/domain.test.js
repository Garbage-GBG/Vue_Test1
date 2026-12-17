import test from 'node:test'
import assert from 'node:assert/strict'
import { act, browse, can, restore } from '../src/domain.js'
import { seed } from '../src/seed.js'

const product = { title:'复古测试相机', category:'数码电子', price:88, condition:'九成新', location:'图书馆', description:'功能完好，可现场验机。' }
const switchTo = (s, id) => { s.actor=id }
const memberState = () => { const s=seed(); switchTo(s,'lin'); return s }
const publish = s => act(s,'saveListing',product)
const campusPlaces=['图书馆','北苑餐厅','科教楼','艺术楼','风雨球馆','大学生服务中心','学校北门']
test('listings can be saved at each campus location, but not at retired locations',()=>{
  const s=memberState()
  for(const location of campusPlaces)assert.equal(act(s,'saveListing',{...product,location}).location,location)
  assert.throws(()=>act(s,'saveListing',{...product,location:'南门广场'}),/面交点/)
  assert.deepEqual([...new Set(seed().items.map(i=>i.location))].sort(),[...campusPlaces].sort())
})
test('new offers use the current campus locations',()=>{
  const s=memberState()
  assert.throws(()=>act(s,'offer',{id:'p1',price:120,place:'东区食堂'}),/面交点/)
  assert.equal(act(s,'offer',{id:'p1',price:120,place:'学校北门'}).place,'学校北门')
})
test('guest cannot publish or acquire an identity without credentials',()=>{
  const s=seed()
  assert.equal(s.actor,null)
  assert.ok(browse(s).length>0)
  assert.throws(()=>publish(s),/登录/)
  assert.throws(()=>act(s,'switch',{id:'admin'}))
  assert.equal(can(s,'review'),false)
})
test('all six built-in accounts require their own password',async()=>{
  const s=seed()
  for(const [handle,pass] of Object.entries({lin:'Lin!Cedar27',qiu:'Qiu!Lens48',mo:'Mo!Maple63',he:'He!Orbit52',an:'An!Trail76',admin:'Admin!Fern94'})){
    await assert.rejects(act(s,'login',{handle,pass:'incorrect'}),/账号或密码不正确/)
    assert.equal(s.actor,null)
    assert.equal((await act(s,'login',{handle,pass})).id,handle)
    assert.equal(can(s,'review'),handle==='admin')
    act(s,'logout')
  }
})
test('old data keeps listings, custom accounts and account status but signs out',async()=>{
  const legacy=memberState(), item=publish(legacy)
  const custom=await act(legacy,'register',{name:'迁移样例',handle:'olduser',pass:'Old!Local29'})
  legacy.version=1;legacy.actor='admin'
  for(const u of legacy.users.filter(u=>u.demo)){delete u.salt;delete u.credential}
  legacy.users.find(u=>u.id==='mo').active=false
  const migrated=restore(JSON.stringify(legacy))
  assert.equal(migrated.actor,null)
  assert.equal(migrated.items.find(i=>i.id===item.id).title,product.title)
  await assert.rejects(act(migrated,'login',{handle:'mo',pass:'Mo!Maple63'}),/停用/)
  assert.equal((await act(migrated,'login',{handle:'olduser',pass:'Old!Local29'})).id,custom.id)
  await act(migrated,'login',{handle:'admin',pass:'Admin!Fern94'})
  assert.equal(restore(JSON.stringify(migrated)).actor,'admin')
})
test('suspending a member hides their offers and closes unresolved handovers',()=>{
  const s=memberState(), t=act(s,'offer',{id:'p1',price:120,place:'图书馆'})
  switchTo(s,'qiu');act(s,'trade',{id:t.id,next:'scheduled'})
  switchTo(s,'admin');act(s,'user',{id:'qiu',name:'秋秋',roles:['student'],active:false})
  assert.equal(t.status,'closed')
  assert.ok(browse(s).every(i=>i.seller!=='qiu'))
  assert.equal(s.items.find(i=>i.id==='p1').status,'active')
})
test('reports about deleted listings can be dismissed, not taken down',()=>{
  const s=seed();switchTo(s,'qiu')
  act(s,'saveListing',{...s.items.find(i=>i.id==='p12'),draft:true})
  act(s,'withdraw',{id:'p12'});switchTo(s,'admin')
  assert.throws(()=>act(s,'resolve',{id:'v1',remove:true}),/不能下架/)
  assert.equal(act(s,'resolve',{id:'v1',remove:false}).status,'dismissed')
})
test('only approved listings appear publicly, editing resubmits', () => {
  const s=memberState(), p=publish(s)
  assert.equal(browse(s,{ query:'测试相机' }).length,0)
  assert.throws(()=>act(s,'review',{ id:p.id, approve:true }),/权限/)
  switchTo(s,'admin'); act(s,'review',{ id:p.id, approve:true })
  assert.equal(browse(s,{ query:'测试相机' })[0].id,p.id)
  switchTo(s,'lin'); act(s,'saveListing',{ ...product,id:p.id,price:90 })
  assert.equal(browse(s,{ query:'测试相机' }).length,0)
  assert.equal(s.reviews.filter(r=>r.itemId===p.id).length,2)
})
test('a seller accepts one quote; buyer completes handover', () => {
  const s=memberState(), id='p1'
  const a=act(s,'offer',{ id, price:120, place:'图书馆' })
  switchTo(s,'mo'); const b=act(s,'offer',{ id, price:125, place:'图书馆' })
  switchTo(s,'qiu'); act(s,'trade',{ id:a.id, next:'scheduled' })
  assert.equal(b.status,'closed'); assert.equal(s.items.find(i=>i.id===id).status,'reserved')
  assert.throws(()=>act(s,'trade',{ id:a.id,next:'completed' }),/买家/)
  switchTo(s,'lin'); act(s,'trade',{ id:a.id,next:'completed' }); assert.equal(s.items.find(i=>i.id===id).status,'sold')
})
test('draft, favorite, search and local restore work without showing private data',()=>{
  const s=memberState(), p=act(s,'saveListing',{ ...product,draft:true }); act(s,'favorite',{id:'p1'})
  const restored=restore(JSON.stringify(s)); assert.equal(restored.favorites.lin.includes('p1'),true)
  assert.equal(browse(restored,{query:p.title}).length,0)
  assert.equal(browse(restored,{category:'数码电子',max:100}).every(x=>x.price<=100),true)
  assert.equal(restore('{bad').actor,null)
})
test('report decision can hide a listing and records audit history',()=>{
  const s=memberState(), r=act(s,'report',{id:'p1',reason:'描述与照片不一致'})
  assert.throws(()=>act(s,'report',{id:'p1',reason:'重复投诉'}),/已举报/)
  switchTo(s,'admin'); act(s,'resolve',{id:r.id,remove:true})
  assert.equal(r.status,'removed'); assert.ok(s.logs.length); assert.ok(!browse(s).some(i=>i.id==='p1'))
})
test('registration checks duplicates and disabled accounts cannot sign in',async()=>{
  const s=seed(), a=await act(s,'register',{name:'小方',handle:'fang',pass:'demo1234'})
  assert.notEqual(a.credential,'demo1234'); assert.equal(s.actor,a.id)
  await assert.rejects(act(s,'register',{name:'另一人',handle:'FANG',pass:'demo1234'}),/已存在/)
  switchTo(s,'admin'); assert.equal(can(s,'users'),true); act(s,'user',{id:a.id,name:a.name,roles:a.roles,active:false})
  await assert.rejects(act(s,'login',{handle:'fang',pass:'demo1234'}),/停用/)
})
test('role permissions are effective and occupied roles cannot be deleted',()=>{
  const s=seed(); switchTo(s,'admin'); const r=act(s,'role',{name:'巡查员',permissions:['review']})
  act(s,'user',{id:'mo',name:'小墨',roles:[r.id],active:true})
  assert.throws(()=>act(s,'deleteRole',{id:r.id}),/仍有成员/)
  switchTo(s,'mo'); assert.equal(can(s,'review'),true); assert.equal(can(s,'users'),false)
})
test('validates bad price and own purchase',()=>{
  const s=memberState(); assert.throws(()=>act(s,'saveListing',{...product,price:NaN}),/价格/)
  switchTo(s,'qiu'); assert.throws(()=>act(s,'offer',{id:'p1',price:100,place:'图书馆'}),/自己的/)
})
