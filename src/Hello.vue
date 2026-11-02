<template>
    <div class="layout">
        <header class="topbar">
            <h1>导航栏</h1>
        </header>

        <div class="main">
            <aside class="sidebar">
                <h1>侧边栏</h1>
                <select class="menu" @change="go($event.target.value)">
                    <option value="/home/page1">页面一</option>
                    <option value="/home/page2">页面二</option>
                </select>
            </aside>

            <main class="content">
                <router-view />
            </main>
        </div>
    </div>
</template>

<script setup>
    import { ref } from 'vue';
    import { useRouter, useRoute } from 'vue-router';

    const router = useRouter()
    const route = useRoute()
    const menuOpen = ref(true)

    function go(path) {
        router.push(path)
    }
</script>