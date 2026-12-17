import {seed,upgradeLogin,categories,conditions,places,permissions} from './seed.js'

const fail = message => { throw new Error(message) }
const id = () => crypto.randomUUID()
const now = () => new Date().toISOString()
const get = (list,key) => list.find(x=>x.id===key)
const need = (list,key) => get(list,key) ?? fail('记录不存在或已删除')
const text = (x,max) => typeof x==='string' ? x.trim().slice(0,max) : ''
const money = x => typeof x==='number' && Number.isFinite(x) && x>=0 && x<=100000 ? Math.round(x*100)/100 : fail('请输入 0 至 100000 元之间的有效价格')
export const current = s => s.users.find(u=>u.id===s.actor && u.active)
export const isPublic = (s,i) => i.status==='active' && !!get(s.users,i.seller)?.active
export const canTakeDownReport = i => !!i && !['sold','hidden','draft'].includes(i.status)
export const can = (s,p) => current(s)?.roles.some(r=>get(s.roles,r)?.permissions.includes(p)) ?? false
const access=(s,p)=>{ if(!can(s,p)) fail('没有操作权限') }
const log=(s,action,title)=>s.logs.unshift({id:id(),by:s.actor,action,title,time:now()})
const notice=(s,to,title,detail)=>s.notices.unshift({id:id(),to,title,detail,time:now(),read:false})
const pending=(s,item)=>s.reviews.filter(r=>r.itemId===item && r.status==='pending')
const setTrade=(t,status)=>{t.status=status;t.events.push({status,time:now()})}
const closeQuotes=(s,itemId,except)=>s.trades.filter(t=>t.itemId===itemId&&t.id!==except&&['offered','scheduled'].includes(t.status)).forEach(t=>{setTrade(t,'closed');notice(s,t.buyer,'报价已关闭',t.title)})

export function restore(raw,{onUpgrade}={}){
  try {
    const s=JSON.parse(raw)
    if([1,2].includes(s?.version) && ['users','roles','items','reviews','trades','reports','logs','notices'].every(k=>Array.isArray(s[k])) && s.favorites && typeof s.favorites==='object'){
      if(s.version===1){upgradeLogin(s);onUpgrade?.(s)}
      return s
    }
  } catch { /* invalid data falls back to seed data */ }
  return seed()
}
export function browse(s,{query='',category='',max,location='',sort='new',favorites=false}={}){
  const term=query.trim().toLowerCase()
  return s.items.filter(i=>isPublic(s,i)&&(!category||i.category===category)&&(!location||i.location===location)&&(!term||`${i.title} ${i.description} ${i.category}`.toLowerCase().includes(term))&&(max==null||i.price<=max)&&(!favorites||s.favorites[s.actor]?.includes(i.id)))
    .sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:b.created.localeCompare(a.created))
}

async function digest(pass,salt){
  const enc=new TextEncoder(), key=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:120000},key,256)
  return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
async function credentials(s,command,p){
  const handle=text(p.handle,40).toLowerCase(), pass=typeof p.pass==='string'?p.pass:''
  const old=s.users.find(u=>u.handle===handle)
  if(command==='login'){
    if(!old||!old.credential||!pass||pass.length>64||await digest(pass,old.salt)!==old.credential) fail('账号或密码不正确')
    if(!old.active) fail('账号已停用')
    s.actor=old.id;return old
  }
  const name=text(p.name,24)
  if(!name||!/^[a-z0-9_]{3,24}$/.test(handle)||pass.length<8||pass.length>64) fail('请填写昵称、3–24 位字母、数字或下划线账号，以及 8–64 位密码')
  if(old) fail('账号已存在')
  const salt=id(),credential=await digest(pass,salt)
  if(s.users.some(u=>u.handle===handle)) fail('账号已存在')
  const user={id:id(),name,handle,school:'校园新成员',roles:['student'],active:true,salt,credential}
  s.users.push(user);s.actor=user.id;return user
}

export function act(s,command,p={}){
  if(command==='register'||command==='login') return credentials(s,command,p)
  if(command==='logout'){s.actor=null;return}
  const u=current(s) ?? fail('请先登录')
  switch(command){
    case 'favorite': {
      if(!isPublic(s,need(s.items,p.id))) fail('商品当前不可收藏')
      const list=s.favorites[u.id]??(s.favorites[u.id]=[]),index=list.indexOf(p.id)
      if(index>=0){list.splice(index,1);return false} list.push(p.id);return true
    }
    case 'saveListing': {
      const existing=p.id?need(s.items,p.id):null
      if(existing&&(existing.seller!==u.id||['reserved','sold'].includes(existing.status))) fail('当前商品不能编辑')
      const title=text(p.title,64),description=text(p.description,500)
      if(!title||(!p.draft&&!description)) fail('请填写商品名称和描述')
      if(!categories.includes(p.category)||!conditions.includes(p.condition)||!places.includes(p.location)) fail('请选择分类、成色和面交点')
      const image=typeof p.image==='string'&&p.image.length<250000&&/^(?:[\w./-]*\/photos\/[\w-]+\.jpg|data:image\/(?:jpeg|png|webp);base64,[\w+/=]+)$/.test(p.image)?p.image:''
      const item={id:existing?.id??id(),seller:u.id,title,description,price:money(p.price),category:p.category,condition:p.condition,location:p.location,image,status:p.draft?'draft':'pending',created:existing?.created??now()}
      if(existing){pending(s,item.id).forEach(r=>r.status='superseded');closeQuotes(s,item.id);Object.assign(existing,item)}else s.items.unshift(item)
      if(!p.draft)s.reviews.unshift({id:id(),itemId:item.id,title,status:'pending',time:now()})
      return existing??item
    }
    case 'withdraw': {
      const i=need(s.items,p.id)
      if(i.seller!==u.id) access(s,'items')
      if(['reserved','sold','hidden'].includes(i.status)) fail('当前商品不能下架')
      const draft=i.status==='draft'
      pending(s,i.id).forEach(r=>r.status='superseded');closeQuotes(s,i.id)
      if(draft) s.items.splice(s.items.indexOf(i),1);else i.status='hidden'
      log(s,draft?'删除草稿':'下架商品',i.title);return
    }
    case 'review': {
      access(s,'review');const i=need(s.items,p.id),r=pending(s,i.id)[0],note=text(p.note,200)
      if(i.status!=='pending'||!r) fail('商品已不在审核队列中')
      if(p.approve!==true&&!note) fail('退回时请写明原因')
      Object.assign(r,{status:p.approve===true?'approved':'rejected',note,by:u.id,decided:now()})
      i.status=p.approve===true?'active':'rejected'
      notice(s,i.seller,p.approve===true?'商品已上架':'商品已退回',note?`${i.title}：${note}`:i.title);log(s,p.approve===true?'通过商品审核':'退回商品审核',i.title);return i
    }
    case 'offer': {
      const i=need(s.items,p.id)
      if(i.seller===u.id) fail('不能购买自己的商品')
      if(!isPublic(s,i)) fail('商品当前不可交易')
      if(!places.includes(p.place)) fail('请选择校内面交点')
      if(s.trades.some(t=>t.itemId===i.id&&t.buyer===u.id&&t.status==='offered')) fail('已有待回复报价')
      const t={id:id(),itemId:i.id,title:i.title,buyer:u.id,seller:i.seller,price:money(p.price),place:p.place,time:now(),events:[],note:text(p.note,200)}
      setTrade(t,'offered');s.trades.unshift(t);notice(s,i.seller,'收到新的报价',i.title);return t
    }
    case 'trade': {
      const t=need(s.trades,p.id),i=need(s.items,t.itemId),seller=t.seller===u.id,buyer=t.buyer===u.id
      if(!seller&&!buyer) fail('没有操作权限')
      if(p.next==='scheduled'&&t.status==='offered'&&seller&&i.status==='active'&&get(s.users,t.buyer)?.active){i.status='reserved';closeQuotes(s,i.id,t.id)}
      else if(p.next==='completed'&&t.status==='scheduled'){if(!buyer)fail('请由买家确认面交');i.status='sold';log(s,'完成校内交易',i.title)}
      else if(p.next==='closed'&&['offered','scheduled'].includes(t.status)){if(t.status==='scheduled'&&i.status==='reserved')i.status='active'}
      else fail('当前交易状态不支持此操作')
      setTrade(t,p.next);notice(s,seller?t.buyer:t.seller,'交易状态更新',t.title);return t
    }
    case 'report': {
      const i=need(s.items,p.id),reason=text(p.reason,240)
      if(s.reports.some(r=>r.itemId===i.id&&r.by===u.id&&r.status==='open')) fail('已举报，请等待处理')
      if(!isPublic(s,i)||i.seller===u.id) fail('当前商品不能举报')
      if(reason.length<4) fail('请填写至少 4 字的举报理由')
      const r={id:id(),itemId:i.id,title:i.title,by:u.id,reason,status:'open',time:now()};s.reports.unshift(r);return r
    }
    case 'resolve': {
      access(s,'reports');const r=need(s.reports,p.id),i=get(s.items,r.itemId)
      if(r.status!=='open')fail('举报已处理')
      if(p.remove&&!canTakeDownReport(i)) fail('当前商品不能下架，可关闭本条举报')
      if(p.remove&&i){i.status='hidden';pending(s,i.id).forEach(x=>x.status='superseded');closeQuotes(s,i.id);notice(s,i.seller,'商品因举报处理已下架',i.title)}
      Object.assign(r,{status:p.remove?'removed':'dismissed',decided:now(),reviewer:u.id});notice(s,r.by,'举报处理完成',r.title);log(s,p.remove?'举报下架':'关闭举报',r.title);return r
    }
    case 'user': {
      access(s,'users');const a=need(s.users,p.id),name=text(p.name,24)
      if(!name||!Array.isArray(p.roles)||p.roles.some(r=>!get(s.roles,r)))fail('请检查昵称和角色')
      if((a.id===u.id||a.id==='admin')&&(!p.active||!a.roles.every(r=>p.roles.includes(r))))fail('不可停用或移除当前账号／主管理员角色')
      if(!can(s,'roles')&&(p.roles.length!==a.roles.length||p.roles.some(r=>!a.roles.includes(r))))fail('没有分配角色的权限')
      Object.assign(a,{name,roles:[...new Set(p.roles)],active:!!p.active})
      if(!a.active) for(const t of s.trades){
        if(!['offered','scheduled'].includes(t.status)||(t.seller!==a.id&&t.buyer!==a.id)) continue
        const item=get(s.items,t.itemId)
        if(t.status==='scheduled'&&item?.status==='reserved') item.status='active'
        setTrade(t,'closed');notice(s,t.seller===a.id?t.buyer:t.seller,'交易因对方账号停用而关闭',t.title)
      }
      log(s,'更新用户',a.name);return a
    }
    case 'deleteUser': {
      access(s,'users');const a=need(s.users,p.id)
      if(a.active||a.demo||s.items.some(i=>i.seller===a.id)||s.trades.some(t=>t.seller===a.id||t.buyer===a.id)||s.reports.some(r=>r.by===a.id||r.reviewer===a.id)||s.logs.some(l=>l.by===a.id)) fail('只可删除无业务记录的已停用非演示账号')
      s.users.splice(s.users.indexOf(a),1);delete s.favorites[a.id];log(s,'删除用户',a.name);return
    }
    case 'role': {
      access(s,'roles');const name=text(p.name,24),old=p.id?need(s.roles,p.id):null
      if(old&&['student','operator'].includes(old.id)) fail('系统角色不可修改')
      if(!name||s.roles.some(r=>r.name===name&&r.id!==p.id)||!Array.isArray(p.permissions)||p.permissions.some(x=>!Object.hasOwn(permissions,x)))fail('角色名须唯一，且权限必须有效')
      const r={id:old?.id??id(),name,permissions:[...new Set(p.permissions)]}
      if(old)Object.assign(old,r);else s.roles.push(r);log(s,'保存角色',name);return old??r
    }
    case 'deleteRole': {
      access(s,'roles');const r=need(s.roles,p.id)
      if(['student','operator'].includes(r.id)||s.users.some(a=>a.roles.includes(p.id)))fail('系统角色或仍有成员，不可删除')
      s.roles.splice(s.roles.indexOf(r),1);log(s,'删除角色',r.name);return
    }
    case 'readNotices': s.notices.filter(n=>n.to===u.id).forEach(n=>n.read=true);return
    default: fail('不支持的操作')
  }
}
