<script setup>
import {computed,ref} from 'vue'
import {BellOutlined,HeartOutlined,SwapOutlined,EnvironmentOutlined,PlusOutlined,PictureOutlined} from '@ant-design/icons-vue'
import {actor,currency,dateTime,db,editListing,identityOpen,person,run} from './store.js'
import {statusLabels} from './seed.js'
import './workspace.css'

const tab=ref('listings'), filter=ref(''), timeline=ref(null)
const listings=computed(()=>db.items.filter(i=>i.seller===actor.value?.id && (!filter.value||i.status===filter.value)))
const trades=computed(()=>db.trades.filter(t=>t.buyer===actor.value?.id||t.seller===actor.value?.id))
const notices=computed(()=>db.notices.filter(n=>n.to===actor.value?.id))
const unread=computed(()=>notices.value.filter(n=>!n.read).length)
const reviewNote=id=>db.reviews.find(r=>r.itemId===id&&r.status==='rejected')?.note
function trade(t,next){return run('trade',{id:t.id,next},statusLabels[next])}
</script>

<template>
  <div class="wrap workspace">
    <header class="workspace-banner account-banner">
      <div><span class="workspace-kicker">CAMPUS TRADE / MY CORNER</span><h1>{{actor ? `你好，${actor.name}` : '我的市集'}}</h1><p>跟进你的闲置、校内面交和市集消息。</p></div>
      <div class="control-row"><a-button v-if="actor" @click="identityOpen=true">切换账号</a-button><a-button v-if="actor" ghost @click="run('logout',{},'已退出')">退出</a-button><a-button v-else @click="identityOpen=true">登录市集</a-button></div>
    </header>
    <template v-if="actor">
      <nav class="workspace-tabs" aria-label="个人中心栏目">
        <button v-for="[key,label] in [['listings','我的发布'],['trades','我的交易'],['notices','消息通知']]" :key="key" :aria-pressed="tab===key" @click="tab=key">{{label}}<sup v-if="key==='notices'&&unread" :aria-label="`${unread} 条未读`">{{unread}}</sup></button>
        <RouterLink :to="{path:'/',query:{saved:'1'}}"><HeartOutlined /> 我的收藏</RouterLink>
      </nav>
      <section v-if="tab==='listings'" class="work-panel">
        <div class="panel-head"><div><h2>我的发布</h2><p>查看草稿、审核反馈和商品状态。</p></div><div class="control-row"><a-select v-model:value="filter" aria-label="筛选发布状态" :options="[{value:'',label:'全部状态'},...['draft','pending','active','rejected','reserved','sold','hidden'].map(value=>({value,label:statusLabels[value]}))]"/><a-button type="primary" @click="editListing()"><PlusOutlined /> 新建发布</a-button></div></div>
        <a-empty v-if="!listings.length" description="暂无符合条件的发布" />
        <article v-for="i in listings" :key="i.id" class="work-row">
          <div class="work-thumb"><img v-if="i.image" :src="i.image" alt=""><PictureOutlined v-else /></div>
          <div class="row-fill"><h3>{{i.title}} <a-tag>{{statusLabels[i.status]}}</a-tag></h3><p>{{i.category}} · ¥{{currency(i.price)}} · {{i.location}}</p><p v-if="i.status==='rejected'" class="form-error">审核反馈：{{reviewNote(i.id)}}</p></div>
          <div v-if="!['reserved','sold'].includes(i.status)" class="control-row"><a-button size="small" @click="editListing(i)">{{i.status==='draft'?'继续编辑':'编辑'}}</a-button><a-popconfirm v-if="i.status!=='hidden'" :title="i.status==='draft'?'删除这份草稿？':'下架后将关闭未接受的报价，继续？'" @confirm="run('withdraw',{id:i.id},i.status==='draft'?'草稿已删除':'商品已下架')"><a-button size="small" danger>{{i.status==='draft'?'删除草稿':'下架'}}</a-button></a-popconfirm></div>
        </article>
      </section>
      <section v-else-if="tab==='trades'" class="work-panel">
        <div class="panel-head"><div><h2>我的交易</h2><p>接受报价后请在校内公共地点验货，再由买家确认面交。</p></div><SwapOutlined /></div>
        <a-empty v-if="!trades.length" description="暂无面交记录" />
        <article v-for="t in trades" :key="t.id" class="work-row trade-row">
          <div class="row-fill"><h3>{{t.title}} <a-tag :color="t.status==='completed'?'green':t.status==='closed'?undefined:'processing'">{{statusLabels[t.status]}}</a-tag></h3><p>{{t.buyer===actor.id?'买入':'卖出'}} · {{person(t.buyer===actor.id?t.seller:t.buyer)}} · <EnvironmentOutlined /> {{t.place}} · ¥{{currency(t.price)}}</p><p v-if="t.note">留言：{{t.note}}</p></div>
          <div class="control-row"><a-button size="small" @click="timeline=t.id">交易进度</a-button><a-button v-if="t.status==='offered'&&t.seller===actor.id" type="primary" size="small" @click="trade(t,'scheduled')">同意报价</a-button><a-button v-if="t.status==='scheduled'&&t.buyer===actor.id" type="primary" size="small" @click="trade(t,'completed')">确认面交</a-button><a-popconfirm v-if="['offered','scheduled'].includes(t.status)" title="确认关闭这笔交易？" @confirm="trade(t,'closed')"><a-button danger size="small">关闭交易</a-button></a-popconfirm></div>
        </article>
      </section>
      <section v-else class="work-panel"><div class="panel-head"><div><h2><BellOutlined /> 消息通知</h2><p>审核、报价和举报的处理结果会出现在这里。</p></div><a-button :disabled="!unread" @click="run('readNotices',{},'消息已全部标为已读')">全部标为已读</a-button></div><a-empty v-if="!notices.length" description="暂无消息" /><article v-for="n in notices" :key="n.id" class="work-row"><div class="row-fill"><h3>{{n.title}} <a-tag v-if="!n.read" color="green">未读</a-tag></h3><p>{{n.detail}}</p></div><time>{{dateTime(n.time)}}</time></article></section>
      <a-modal :open="!!timeline" title="交易进度" :footer="null" @cancel="timeline=null">
        <template v-for="t in trades.filter(t=>t.id===timeline)" :key="t.id"><h3>{{t.title}}</h3><p class="muted">¥{{currency(t.price)}} · {{t.place}}</p><a-timeline><a-timeline-item v-for="e in t.events" :key="e.status">{{statusLabels[e.status]}} · {{dateTime(e.time)}}</a-timeline-item></a-timeline></template>
      </a-modal>
    </template>
  </div>
</template>
