<script setup>
import {computed,ref,watch,nextTick} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ArrowRightOutlined,SearchOutlined,EnvironmentOutlined,HeartOutlined,SwapOutlined,AppstoreOutlined,LaptopOutlined,BookOutlined,HomeOutlined,ThunderboltOutlined,ShoppingOutlined,CustomerServiceOutlined,PictureOutlined,FlagOutlined} from '@ant-design/icons-vue'
import {browse,isPublic} from './domain.js'
import {categories,places,photo} from './seed.js'
import {actor,currency,db,identityOpen,person,run} from './store.js'
import ProductCard from './ProductCard.vue'
const route=useRoute(),router=useRouter()
const query=ref(typeof route.query.q==='string'?route.query.q:''),category=ref(''),location=ref(''),max=ref(null),sort=ref('new'),detail=ref(null),panel=ref(''),price=ref(0),place=ref(''),note=ref(''),search=ref(null)
const favorites=computed(()=>route.query.saved==='1')
function toggleFavorites(){router.replace({query:{...route.query,q:query.value||undefined,saved:favorites.value?undefined:'1'}})}
watch(query,q=>router.replace({query:{...route.query,q:q||undefined}}))
const catIcons=[AppstoreOutlined,LaptopOutlined,BookOutlined,HomeOutlined,ThunderboltOutlined,ShoppingOutlined,CustomerServiceOutlined]
const goods=computed(()=>browse(db,{query:query.value,category:category.value,max:max.value,location:location.value,sort:sort.value,favorites:favorites.value}))
const visibleCount=computed(()=>db.items.filter(x=>isPublic(db,x)).length)
const saved=i=>db.favorites[actor.value?.id]?.includes(i.id)??false
const picks=[['camera','胶片相机','p1'],['books','旧书新读','p2'],['bike','校园通勤','p3']]
function jump(focus=false){document.getElementById('market-results')?.scrollIntoView({block:'start'});if(focus)nextTick(()=>search.value?.focus())}
function clear(){query.value='';category.value='';location.value='';max.value=null;sort.value='new';router.replace({query:{}})}
function open(i){detail.value=i;panel.value='';price.value=i.price;place.value=places.includes(i.location)?i.location:undefined;note.value=''}
function featured(id){const i=db.items.find(x=>x.id===id&&isPublic(db,x));if(i)open(i);else jump()}
async function favorite(i){if(!actor.value){identityOpen.value=true;return}await run('favorite',{id:i.id},saved(i)?'已取消收藏':'已收藏')}
async function send(){if(!actor.value){identityOpen.value=true;return}const report=panel.value==='report';if((await run(report?'report':'offer',report?{id:detail.value.id,reason:note.value}:{id:detail.value.id,price:price.value,place:place.value,note:note.value},report?'已提交举报':'报价已发出，可在个人中心跟进')).ok){panel.value='';detail.value=null}}
</script>
<template>
  <div class="market wrap">
    <section class="hero" aria-labelledby="market-title">
      <div class="hero-copy"><div class="hero-kicker"><span></span> 校园好物交换计划</div><h1 id="market-title">闲置不落灰，<br><em>好物再出发。</em></h1><p>从宿舍到图书馆，从上一届到下一届。<br>在校园里，给喜欢的东西找个新主人。</p><div class="hero-actions"><button class="lime-btn" @click="jump(true)">探索市集 <ArrowRightOutlined /></button><span><EnvironmentOutlined /> 同校面交，不等快递</span></div></div>
      <div class="hero-art"><div class="orb orb-a"></div><div class="orb orb-b"></div><span class="art-index" aria-hidden="true">CAMPUS<br>RECIRCULATION</span><button v-for="([image,title,id],idx) in picks" :key="id" :class="['polaroid',`polaroid-${idx}`]" :aria-label="`本期精选：${title}`" @click="featured(id)"><img :src="photo(image)" alt=""><span>{{title}}</span></button><span class="art-stamp" aria-hidden="true"><SwapOutlined /><small>好物循环</small></span></div>
      <div class="hero-foot"><span><SwapOutlined /> 校园循环市集</span><span>{{visibleCount}} 件好物在流动</span></div>
    </section>
    <section class="market-results" id="market-results" aria-labelledby="products-title">
      <div class="market-heading"><div><span class="section-kicker">校园好物</span><h2 id="products-title">逛逛市集<span>.</span></h2></div><span class="market-count"><i></i> {{goods.length}} 件在售好物</span></div>
      <nav class="categories" aria-label="商品分类"><button v-for="(cat,i) in ['全部好物',...categories]" :key="cat" :class="{on:category===(i?cat:'')}" :aria-pressed="category===(i?cat:'')" @click="category=i?cat:''"><component :is="catIcons[i]" /><span>{{cat}}</span></button></nav>
      <div class="filter-bar"><label class="search-field"><SearchOutlined /><input ref="search" v-model="query" type="search" aria-label="搜索商品" placeholder="搜商品、教材、型号…"></label><div class="filters"><a-select v-model:value="location" aria-label="筛选面交地点" :options="[{label:'全部地点',value:''},...places.map(p=>({label:p,value:p}))]"/><a-input-number v-model:value="max" :min="0" :max="100000" placeholder="最高价" aria-label="最高价"/><a-select v-model:value="sort" aria-label="排序" :options="[{value:'new',label:'最新发布'},{value:'low',label:'价格从低到高'},{value:'high',label:'价格从高到低'}]"/><button class="filter-heart" :aria-pressed="favorites" @click="toggleFavorites"><HeartOutlined aria-hidden="true" /> 收藏</button></div></div>
      <TransitionGroup v-if="goods.length" name="tiles" tag="div" class="product-grid"><ProductCard v-for="i in goods" :key="i.id" :item="i" :saved="saved(i)" @open="open" @favorite="favorite" /></TransitionGroup>
      <div v-else class="empty-panel"><a-empty description="没有找到符合条件的商品"><a-button @click="clear">清除筛选</a-button></a-empty></div>
    </section>
    <div class="market-note"><span class="brand-icon"><EnvironmentOutlined /></span><div><strong>约在校内公共地点</strong><p>先验货，再确认面交。这里不会扣款，也不需要填写支付信息。</p></div></div>
    <a-modal :open="!!detail" title="商品快览" :footer="null" :width="780" @cancel="detail=null">
      <div v-if="detail" class="detail-grid"><div class="detail-photo"><img v-if="detail.image" :src="detail.image" :alt="detail.title"><PictureOutlined v-else /></div><div class="detail-copy"><div class="control-row"><a-tag color="green">{{detail.category}}</a-tag><a-tag>{{detail.condition}}</a-tag></div><h2>{{detail.title}}</h2><strong class="detail-price">¥{{currency(detail.price)}}</strong><p>{{detail.description}}</p><p class="muted"><EnvironmentOutlined /> {{detail.location}}　·　{{person(detail.seller)}}</p>
        <div v-if="!panel" class="control-row"><a-button v-if="actor?.id!==detail.seller" type="primary" @click="panel='offer'">发起议价</a-button><a-button @click="favorite(detail)">{{saved(detail)?'取消收藏':'收藏商品'}}</a-button><button v-if="actor?.id!==detail.seller" class="text-btn" @click="panel='report'"><FlagOutlined /> 举报</button></div>
        <form v-else class="fields" @submit.prevent="send"><template v-if="panel==='offer'"><label for="offer-price">报价（元）<a-input-number id="offer-price" v-model:value="price" :min="0" :max="100000" :precision="2" /></label><label for="offer-place">面交地点<a-select id="offer-place" v-model:value="place" :options="places.map(p=>({value:p,label:p}))" /></label></template><label for="offer-note">{{panel==='report'?'举报理由':'给卖家留言（可选）'}}<a-textarea id="offer-note" v-model:value="note" maxlength="200" /></label><div class="control-row"><a-button type="primary" html-type="submit">{{panel==='report'?'提交举报':'发送报价'}}</a-button><a-button @click="panel=''">取消</a-button></div></form>
      </div></div>
    </a-modal>
  </div>
</template>
