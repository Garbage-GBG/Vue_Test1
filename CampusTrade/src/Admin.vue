<script setup>
import {computed,ref,watch} from 'vue'
import {AppstoreOutlined,AuditOutlined,FlagOutlined,TeamOutlined,SafetyCertificateOutlined,HistoryOutlined,ArrowLeftOutlined,SwapOutlined} from '@ant-design/icons-vue'
import {actor,allowed,currency,dateTime,db,identityOpen,person,reset,run} from './store.js'
import {categories,permissions,statusLabels} from './seed.js'
import {canTakeDownReport,isPublic} from './domain.js'
import './workspace.css'

const icons={review:AuditOutlined,items:AppstoreOutlined,reports:FlagOutlined,users:TeamOutlined,roles:SafetyCertificateOutlined,logs:HistoryOutlined}
const sections=computed(()=>Object.keys(permissions).filter(allowed))
const tab=ref('overview'),history=ref(false),filter=ref(''),query=ref(''),dialog=ref(null),resetOpen=ref(false)
const pending=computed(()=>db.reviews.filter(r=>r.status==='pending'))
const openReports=computed(()=>db.reports.filter(r=>r.status==='open'))
const metrics=computed(()=>[
  {label:'在售好物',value:db.items.filter(i=>isPublic(db,i)).length,desc:'当前公开展示',icon:icons.items,key:'items'},
  {label:'等待审核',value:pending.value.length,desc:'待运营确认',icon:icons.review,key:'review'},
  {label:'待处理举报',value:openReports.value.length,desc:'待核查反馈',icon:icons.reports,key:'reports'},
  {label:'完成面交',value:db.trades.filter(t=>t.status==='completed').length,desc:'已由买家确认',icon:SwapOutlined}
].filter(m=>!m.key||allowed(m.key)))
const categoryCounts=computed(()=>categories.map(name=>({name,count:db.items.filter(i=>i.category===name&&isPublic(db,i)).length})))
const peak=computed(()=>Math.max(1,...categoryCounts.value.map(c=>c.count)))
const roleOptions=computed(()=>db.roles.map(r=>({value:r.id,label:r.name})))
const itemFor=id=>db.items.find(i=>i.id===id)
const match=(...values)=>values.join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
const listed=computed(()=>db.items.filter(i=>i.status!=='draft'&&(!filter.value||i.status===filter.value)&&match(i.title,i.category,person(i.seller))))
const reviews=computed(()=>db.reviews.filter(r=>(r.status!=='pending')===history.value&&match(r.title)))
const reports=computed(()=>db.reports.filter(r=>(r.status!=='open')===history.value&&match(r.title,r.reason)))
watch(tab,()=>{history.value=false;filter.value='';query.value='';dialog.value=null})
watch(()=>actor.value?.id,()=>{tab.value='overview';dialog.value=null;resetOpen.value=false})
const options=Object.entries(permissions).map(([value,label])=>({value,label}))
const cols=(...entries)=>entries.map(([title,key,width])=>({title,key,dataIndex:key,width}))
const columns={review:cols(['商品','title'],['状态','status',112],['提交 / 处理时间','time',145],['审核说明','note'],['操作','action',88]),items:cols(['商品','title'],['分类','category',100],['价格','price',85],['发布者','seller',95],['状态','status',103],['操作','action',86]),reports:cols(['商品 / 举报理由','title'],['反馈人','by',95],['状态','status',115],['时间','time',120],['操作','action',88]),users:cols(['成员','name'],['账号','handle',110],['角色','roles'],['状态','active',90],['操作','action',150]),roles:cols(['角色','name',145],['权限范围','permissions'],['成员','members',70],['操作','action',150]),logs:cols(['时间','time',132],['经办人','by',100],['动作','action',150],['对象','title'])}
const rows=computed(()=>({review:reviews.value,items:listed.value,reports:reports.value,users:db.users.filter(u=>match(u.name,u.handle)),roles:db.roles.filter(r=>match(r.name)),logs:db.logs.filter(l=>match(l.action,l.title,person(l.by)))}[tab.value]??[]))
function edit(kind,record){dialog.value={kind,record,form:kind==='review'?{id:record.itemId,note:''}:kind==='user'?{id:record.id,name:record.name,roles:[...record.roles],active:record.active}:kind==='role'?{id:record?.id,name:record?.name??'',permissions:[...(record?.permissions??[])]}:{id:record.id}}}
async function submit(extra={},success='已保存'){const {kind,form}=dialog.value;if((await run(kind==='report'?'resolve':kind,{...form,...extra},success)).ok)dialog.value=null}
const tagColor=status=>({active:'green',approved:'green',pending:'gold',open:'orange',rejected:'red',reserved:'blue',sold:'cyan'}[status])
</script>

<template>
  <div class="wrap workspace admin-workspace">
    <header class="workspace-banner">
      <div><span class="workspace-kicker">CAMPUS TRADE / OPERATIONS</span><h1>运营工作台</h1><p>把好商品关，照看校园里的每一次流转。</p></div>
      <div class="control-row"><RouterLink class="workspace-back" to="/"><ArrowLeftOutlined /> 返回市集</RouterLink><a-button v-if="actor?.id==='admin'" ghost @click="resetOpen=true">数据还原</a-button><a-button v-if="sections.length" @click="identityOpen=true">切换账号</a-button></div>
    </header>

    <section v-if="!sections.length" class="work-panel admin-gate"><span class="brand-icon"><SafetyCertificateOutlined /></span><h2>运营人员入口</h2><p>{{actor?'当前账号没有工作台权限。':'请使用有工作台权限的账号登录。'}}</p><a-button type="primary" @click="identityOpen=true">{{actor?'切换账号':'登录工作台'}}</a-button></section>
    <div v-else class="admin-layout">
      <aside class="admin-rail"><div class="rail-caption">WORKSPACE <span>01</span></div><nav aria-label="工作台栏目"><button :aria-pressed="tab==='overview'" @click="tab='overview'"><AppstoreOutlined /> 运营总览</button><button v-for="key in sections" :key="key" :aria-pressed="tab===key" @click="tab=key"><component :is="icons[key]" /> {{permissions[key]}}</button></nav><div class="rail-person"><span class="avatar">{{actor.name[0]}}</span><span><strong>{{actor.name}}</strong><small>本地演示身份</small></span></div></aside>
      <div class="admin-main">
        <template v-if="tab==='overview'">
          <div class="admin-heading"><div><span class="section-kicker">市集运行状态</span><h2>运营总览</h2></div><span class="workspace-live"><i></i> 随本机操作更新</span></div>
          <div class="metrics-grid"><article v-for="m in metrics" :key="m.label" class="metric"><span class="metric-icon"><component :is="m.icon" /></span><span>{{m.label}}</span><strong>{{m.value}}</strong><small>{{m.desc}}</small></article></div>
          <div class="overview-grid">
            <section class="work-panel"><div class="panel-head"><div><h2>在售分类分布</h2><p>按全站公开商品实时汇总。</p></div><AppstoreOutlined /></div><div class="category-meters"><div v-for="c in categoryCounts" :key="c.name"><span>{{c.name}}</span><div class="meter-track"><i :style="{width:`${c.count/peak*100}%`}"></i></div><strong>{{c.count}}</strong></div></div></section>
            <section v-if="allowed('review')||allowed('reports')" class="work-panel"><div class="panel-head"><div><h2>待办入口</h2><p>从最需要处理的事项开始。</p></div><AuditOutlined /></div><div class="work-row" v-if="allowed('review')"><div class="row-fill"><h3>新发布审核</h3><p>{{pending.length}} 条待确认</p></div><a-button size="small" @click="tab='review'">查看队列</a-button></div><div class="work-row" v-if="allowed('reports')"><div class="row-fill"><h3>商品举报</h3><p>{{openReports.length}} 条待核查</p></div><a-button size="small" @click="tab='reports'">查看反馈</a-button></div></section>
          </div>
        </template>
        <section v-else-if="allowed(tab)" :key="tab" class="work-panel data-panel">
          <div class="panel-head"><div><span class="section-kicker">运营中心</span><h2>{{permissions[tab]}}</h2></div><a-button v-if="tab==='roles'" type="primary" @click="edit('role')">新增角色</a-button></div>
          <div class="table-tools"><div v-if="['review','reports'].includes(tab)" class="seg control-row"><button :aria-pressed="!history" @click="history=false">{{tab==='review'?'待审核':'待处理'}}</button><button :aria-pressed="history" @click="history=true">已处理</button></div><a-select v-if="tab==='items'" v-model:value="filter" aria-label="商品状态" :options="[{label:'全部状态',value:''},...['pending','active','rejected','reserved','sold','hidden'].map(value=>({value,label:statusLabels[value]}))]"/><a-input v-model:value="query" allow-clear placeholder="关键词搜索" aria-label="工作台搜索" /></div>
          <a-table :columns="columns[tab]" :data-source="rows" row-key="id" :pagination="rows.length>8?{pageSize:8,hideOnSinglePage:true}:false" :scroll="{x:tab==='items'?740:630}" size="middle">
            <template #bodyCell="{column,record,text}">
              <template v-if="column.key==='status'"><a-tag :color="tagColor(text)">{{statusLabels[text]}}</a-tag></template>
              <template v-else-if="column.key==='active'"><a-tag :color="text?'green':'red'">{{text?'启用':'停用'}}</a-tag></template>
              <template v-else-if="column.key==='time'">{{dateTime(history?(record.decided??text):text)}}</template>
              <template v-else-if="column.key==='title'&&tab==='reports'"><strong>{{record.title}}</strong><div class="muted">{{record.reason}}</div></template>
              <template v-else-if="['by','seller'].includes(column.key)">{{person(text)}}</template>
              <template v-else-if="column.key==='price'">¥{{currency(text)}}</template>
              <template v-else-if="column.key==='note'">{{text||'—'}}<small v-if="record.by" class="cell-muted">{{person(record.by)}}</small></template>
              <template v-else-if="column.key==='members'">{{db.users.filter(u=>u.roles.includes(record.id)).length}}</template>
              <template v-else-if="column.key==='permissions'||column.key==='roles'"><a-tag v-for="v in text" :key="v">{{column.key==='roles'?db.roles.find(r=>r.id===v)?.name:permissions[v]}}</a-tag><span v-if="!text.length" class="muted">无运营权限</span></template>
              <template v-else-if="column.key==='action'&&tab!=='logs'">
                <a-button v-if="tab==='review'&&!history" size="small" type="primary" @click="edit('review',record)">审核</a-button>
                <a-button v-else-if="tab==='reports'&&!history" size="small" type="primary" @click="edit('report',record)">处理</a-button>
                <a-popconfirm v-else-if="tab==='items'&&!['reserved','sold','hidden'].includes(record.status)" title="确认下架该商品？" @confirm="run('withdraw',{id:record.id},'商品已下架')"><a-button danger size="small">下架</a-button></a-popconfirm>
                <div v-else-if="tab==='users'||(tab==='roles'&&!['student','operator'].includes(record.id))" class="control-row table-actions"><a-button size="small" @click="edit(tab==='users'?'user':'role',record)">编辑</a-button><a-popconfirm v-if="tab==='roles'||(!record.demo&&!record.active)" title="确认删除该记录？" @confirm="run(tab==='roles'?'deleteRole':'deleteUser',{id:record.id},'已删除')"><a-button size="small" danger>删除</a-button></a-popconfirm></div><span v-else class="muted">—</span>
              </template>
              <template v-else>{{text}}</template>
            </template>
          </a-table>
        </section>
      </div>
    </div>

    <a-modal :open="!!dialog" :title="dialog?{review:'商品审核',report:'处理举报',user:'编辑成员',role:dialog.record?'编辑角色':'新增角色'}[dialog.kind]:''" :footer="null" @cancel="dialog=null">
      <div v-if="dialog" class="fields">
        <template v-if="dialog.kind==='review'"><div v-if="itemFor(dialog.record.itemId)" class="review-preview"><img v-if="itemFor(dialog.record.itemId).image" :src="itemFor(dialog.record.itemId).image" alt="商品封面"><div><strong>{{dialog.record.title}}</strong><p class="muted">{{itemFor(dialog.record.itemId).category}} · ¥{{currency(itemFor(dialog.record.itemId).price)}} · {{person(itemFor(dialog.record.itemId).seller)}}</p><p>{{itemFor(dialog.record.itemId).description}}</p></div></div><label for="review-note">审核说明（退回必填）<a-textarea id="review-note" v-model:value="dialog.form.note" :rows="3" maxlength="200" /></label><div class="form-actions"><a-button danger @click="submit({approve:false},'已退回商品')">退回修改</a-button><a-button type="primary" @click="submit({approve:true},'商品已批准上架')">批准上架</a-button></div></template>
        <template v-else-if="dialog.kind==='report'"><h3>{{dialog.record.title}}</h3><p>{{dialog.record.reason}}</p><p class="muted">反馈人：{{person(dialog.record.by)}}</p><div class="form-actions"><a-button @click="submit({remove:false},'举报已关闭')">关闭举报</a-button><a-button danger type="primary" :disabled="!canTakeDownReport(itemFor(dialog.record.itemId))" @click="submit({remove:true},'商品已下架')">下架商品</a-button></div></template>
        <form v-else class="fields" @submit.prevent="submit()">
          <label for="admin-record-name">{{dialog.kind==='user'?'成员昵称':'角色名称'}}<a-input id="admin-record-name" v-model:value="dialog.form.name" maxlength="24" required /></label>
          <template v-if="dialog.kind==='user'"><label for="admin-member-roles">成员角色<a-select id="admin-member-roles" v-model:value="dialog.form.roles" mode="multiple" :options="roleOptions" :disabled="!allowed('roles')" /></label><div class="control-row"><a-switch v-model:checked="dialog.form.active" aria-label="启用账号" :disabled="dialog.record.id===actor?.id||dialog.record.id==='admin'" />启用账号</div></template>
          <fieldset v-else class="permission-field"><legend>运营权限</legend><a-checkbox-group v-model:value="dialog.form.permissions" :options="options" /></fieldset>
          <div class="form-actions"><a-button type="primary" html-type="submit">保存</a-button></div>
        </form>
      </div>
    </a-modal>
    <a-modal v-model:open="resetOpen" title="是否确认还原？" ok-text="确认还原" cancel-text="取消" :ok-button-props="{danger:true}" @ok="reset();resetOpen=false"><p>将清除本机新增账号、商品、交易和操作记录，恢复初始数据并退出登录。此操作无法撤销。</p></a-modal>
  </div>
</template>
