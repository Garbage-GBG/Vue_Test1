<script setup>
import {ref,watch} from 'vue'
import {identityOpen,run} from './store.js'

const mode=ref('login'),name=ref(''),handle=ref(''),pass=ref(''),busy=ref(false),error=ref('')
watch(identityOpen,open=>{if(open){mode.value='login';name.value='';handle.value='';pass.value='';error.value=''}})
function changeMode(){mode.value=mode.value==='login'?'register':'login';pass.value='';error.value=''}
async function submit(){
  if(busy.value)return
  busy.value=true;error.value=''
  try{
    const result=await run(mode.value,{name:name.value,handle:handle.value,pass:pass.value},mode.value==='login'?'已登录':'账号已创建',{inlineError:true})
    if(result.ok)identityOpen.value=false
    else error.value=result.error
  }finally{busy.value=false;pass.value=''}
}
</script>
<template>
  <a-modal v-model:open="identityOpen" :title="mode==='login'?'登录市集':'注册账号'" :footer="null" :width="440" :closable="!busy" :keyboard="!busy" :mask-closable="!busy">
    <p class="muted">{{mode==='login'?'登录后可发布闲置、收藏好物和约面交。':'创建账号，加入校园循环市集。'}}</p>
    <form class="fields" @submit.prevent="submit">
      <label v-if="mode==='register'" for="auth-name">昵称<a-input id="auth-name" v-model:value="name" maxlength="24" autocomplete="nickname" required /></label>
      <label for="auth-handle">账号<a-input id="auth-handle" v-model:value="handle" maxlength="24" autocomplete="username" required /></label>
      <label for="auth-pass">密码<a-input-password id="auth-pass" v-model:value="pass" maxlength="64" :autocomplete="mode==='login'?'current-password':'new-password'" required /></label>
      <p v-if="error" class="form-error" role="alert">{{error}}</p>
      <a-button type="primary" html-type="submit" :loading="busy">{{mode==='login'?'登录':'注册'}}</a-button>
      <button type="button" class="text-btn" :disabled="busy" @click="changeMode">{{mode==='login'?'没有账号？立即注册':'已有账号？返回登录'}}</button>
    </form>
  </a-modal>
</template>
