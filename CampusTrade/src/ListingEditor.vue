<script setup>
import {reactive,ref} from 'vue'
import {PictureOutlined} from '@ant-design/icons-vue'
import {categories,places,conditions} from './seed.js'
import {listingEditor,run} from './store.js'
const form=reactive({title:'',category:categories[0],price:0,condition:conditions[2],location:places[0],description:'',image:'',...listingEditor.value})
if(!places.includes(form.location))form.location=undefined
const imageError=ref(''), reading=ref(false), busy=ref(false)
const options=arr=>arr.map(v=>({value:v,label:v}))
async function upload(event){
  const file=event.target.files?.[0];event.target.value='';if(!file)return
  imageError.value=''
  if(!/\.(jpe?g|png|webp)$/i.test(file.name)||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){imageError.value='请选择 5 MB 以内的 JPG、PNG 或 WebP 图片。';return}
  reading.value=true
  try{const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,680/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#f7f8f2';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const url=canvas.toDataURL('image/jpeg',.72);if(url.length>=250000)throw new Error();form.image=url}catch{imageError.value='无法读取此图片，请换一张。'}finally{reading.value=false}
}
async function save(draft){if(busy.value||reading.value)return;busy.value=true;try{if((await run('saveListing',{...form,draft},draft?'草稿已保存':'已提交审核，可在个人中心查看')).ok)listingEditor.value=null}finally{busy.value=false}}
</script>
<template>
  <a-modal :open="true" :title="form.id?'编辑闲置':'发布闲置'" :footer="null" :width="630" @cancel="listingEditor=null">
    <p class="muted">填写商品信息，审核通过后就会出现在市集。</p>
    <form class="fields" @submit.prevent="save(false)">
      <div class="cover-picker"><img v-if="form.image" :src="form.image" alt="商品封面预览"><PictureOutlined v-else /><div><label for="product-photo">商品封面（可选）</label><input id="product-photo" type="file" accept="image/jpeg,image/png,image/webp" :disabled="reading" @change="upload"><small v-if="imageError" class="form-error" role="alert">{{imageError}}</small><button v-if="form.image" type="button" class="text-btn" @click="form.image=''">移除封面</button></div></div>
      <label for="product-title">商品名称<a-input id="product-title" v-model:value="form.title" maxlength="64" placeholder="如：几乎全新的机械键盘" /></label>
      <div class="form-grid">
        <label for="product-category">商品分类<a-select id="product-category" v-model:value="form.category" :options="options(categories)" /></label>
        <label for="product-price">售价（元）<a-input-number id="product-price" v-model:value="form.price" :min="0" :max="100000" :precision="2" /></label>
        <label for="product-condition">成色<a-select id="product-condition" v-model:value="form.condition" :options="options(conditions)" /></label>
        <label for="product-location">面交地点<a-select id="product-location" v-model:value="form.location" placeholder="请选择面交地点" :options="options(places)" /></label>
      </div>
      <label for="product-description">商品描述<a-textarea id="product-description" v-model:value="form.description" :rows="3" maxlength="500" show-count placeholder="说明使用情况、瑕疵和附件" /></label>
      <div class="form-actions"><a-button :disabled="reading||busy" @click="save(true)">保存草稿</a-button><a-button type="primary" html-type="submit" :loading="busy" :disabled="reading">提交审核</a-button></div>
    </form>
  </a-modal>
</template>
