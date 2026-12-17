import {reactive,computed,ref,watch} from 'vue'
import {message} from 'ant-design-vue'
import {act,current,restore,can} from './domain.js'
import {seed} from './seed.js'
const key='campus-trade:v1'
function load(){try{return localStorage.getItem(key)}catch{return null}}
let snapshot=load()
export const db=reactive(restore(snapshot))
export const actor=computed(()=>current(db))
export const allowed=p=>can(db,p)
export const person=id=>db.users.find(u=>u.id===id)?.name??'已注销成员'
export const currency=amount=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(amount)
export const dateTime=value=>value ?new Intl.DateTimeFormat('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value)):'—'
function sync(){const latest=load();if(latest!==snapshot){snapshot=latest;Object.assign(db,restore(latest))}}
window.addEventListener('storage',event=>{if(event.key===key||event.key===null)sync()})
function persist(state){
  Object.assign(db,state)
  try{const raw=JSON.stringify(state);localStorage.setItem(key,raw);snapshot=raw}catch{message.warning('浏览器存储不足或不可用；本次操作仅保留在当前页面。')}
}
const write=task=>navigator.locks?.request(key,task)??task()
export async function run(command,payload,success,{inlineError=false}={}){
  const initiatedBy=db.actor
  try{return await write(async()=>{
    sync()
    if(!['login','register','logout'].includes(command)&&initiatedBy!==db.actor) throw new Error('登录账号已在另一标签页切换，请确认后重试')
    const before=snapshot,state=restore(JSON.stringify(db)),result=await act(state,command,payload)
    if(load()!==before){sync();throw new Error('另一标签页刚更新了演示数据，请重试')}
    persist(state);if(success)message.success(success);return {ok:true,result}
  })}catch(e){if(!inlineError)message.error(e.message);return {ok:false,error:e.message}}
}
export async function reset(){
  try{await write(()=>{sync();if(actor.value?.id!=='admin')throw new Error('请登录管理员账号');persist(seed());message.success('已还原演示数据')})}
  catch(e){message.error(e.message)}
}
export const listingEditor=ref(null)
watch(()=>actor.value?.id,()=>{
  if(!listingEditor.value)return
  listingEditor.value=null
  message.info('登录账号已变更，发布表单已关闭，未保存的修改不会保留。')
})
export function editListing(item={}){listingEditor.value={...item}}
export const identityOpen=ref(false)

if(snapshot) void write(async()=>{
  sync()
  restore(snapshot,{onUpgrade:persist})
}).catch(()=>message.warning('无法保存数据升级，本页仍需重新登录。'))
