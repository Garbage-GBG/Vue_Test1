<script setup>
import {HeartOutlined,HeartFilled,EnvironmentOutlined,PictureOutlined} from '@ant-design/icons-vue'
import {currency,person} from './store.js'
defineProps({item:Object,saved:Boolean});defineEmits(['open','favorite'])
</script>
<template>
  <article class="product-card">
    <div class="product-image"><button class="product-open" :aria-label="`查看${item.title}`" @click="$emit('open',item)"><img v-if="item.image" :src="item.image" alt="" loading="lazy"><PictureOutlined v-else /></button><span class="condition">{{item.condition}}</span><button class="heart" :class="{saved}" :aria-label="`${saved?'取消收藏':'收藏'}${item.title}`" :aria-pressed="saved" @click="$emit('favorite',item)"><HeartFilled v-if="saved"/><HeartOutlined v-else/></button></div>
    <div class="product-info"><small>{{item.category}}</small><h3><button @click="$emit('open',item)">{{item.title}}</button></h3><div class="product-meta"><strong><i>¥</i>{{currency(item.price)}}</strong><span><EnvironmentOutlined /> {{item.location}}</span></div><div class="product-seller"><span class="avatar">{{person(item.seller)[0]}}</span>{{person(item.seller)}}</div></div>
  </article>
</template>
