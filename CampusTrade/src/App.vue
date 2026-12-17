<script setup>
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import {SwapOutlined,PlusOutlined,AppstoreOutlined,UserOutlined} from '@ant-design/icons-vue'
import {actor,editListing,identityOpen,listingEditor} from './store.js'
import ListingEditor from './ListingEditor.vue'
import Identity from './Identity.vue'
import schoolEmblem from './school-emblem.jpg'
import {useRoute} from 'vue-router'
const route=useRoute()
const theme={token:{colorPrimary:'#216348',colorText:'#142d24',borderRadius:11,fontFamily:'Inter, system-ui, "Microsoft YaHei", sans-serif',colorLink:'#216348'}}
function publish(){if(actor.value)editListing();else identityOpen.value=true}
</script>
<template>
  <a-config-provider :locale="zhCN" :theme="theme">
    <a href="#main-content" class="skip" @click.prevent="($event.target.ownerDocument.getElementById('main-content'))?.focus()">跳到主要内容</a>
    <header class="site-header">
      <div class="header-inner wrap">
        <RouterLink to="/" class="brand" aria-label="广西科技师范学院校园二手商品管理系统">
          <img :src="schoolEmblem" class="brand-icon school-emblem" alt="" />
          <span class="brand-name">广西科技师范学院<small>校园二手商品管理系统</small></span>
        </RouterLink>
        <nav class="top-nav" aria-label="主导航">
          <RouterLink to="/" :class="{selected:route.path==='/'}">逛市集</RouterLink>
          <RouterLink to="/admin" :class="{selected:route.path==='/admin'}"><AppstoreOutlined aria-hidden="true" /> 运营工作台</RouterLink>
        </nav>
        <div class="header-actions">
          <RouterLink v-if="actor" to="/account" class="me-link" aria-label="个人中心"><UserOutlined /><span>{{ actor.name }}</span></RouterLink>
          <button v-else class="me-link" aria-label="登录" @click="identityOpen=true"><UserOutlined aria-hidden="true" /><span>登录</span></button>
          <a-button class="header-publish" type="primary" @click="publish"><PlusOutlined aria-hidden="true" />发布闲置</a-button>
        </div>
      </div>
    </header>
    <main id="main-content" tabindex="-1"><RouterView /></main>
    <footer class="site-footer"><div class="wrap"><span><SwapOutlined /> CampusTrade <b>·</b> 让好物在校园继续流动</span></div></footer>
    <ListingEditor v-if="listingEditor" />
    <Identity />
  </a-config-provider>
</template>

<style scoped>
.school-emblem{background:none;border-radius:50%;object-fit:contain}
.brand-name{font-size:clamp(16px,2.7vw,20px);line-height:1.2;letter-spacing:normal}
.brand .brand-name small{margin-top:3px;font-size:12px;letter-spacing:normal}
</style>
