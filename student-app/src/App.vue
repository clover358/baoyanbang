<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import PhoneShell from './components/PhoneShell.vue'

const route = useRoute()
const hideTab = computed(() => Boolean(route.meta.hideTab))

// 截图模式：去掉侧栏与机身外壳，屏幕精确为 390 × 844
const shotMode = ref(new URLSearchParams(window.location.search).has('shot'))

function toggleShot() {
  shotMode.value = !shotMode.value
}
</script>

<template>
  <div class="stage" :class="{ 'is-shot': shotMode }">
    <aside v-if="!shotMode" class="stage__side">
      <div class="stage__brand">
        <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9.5" fill="#2563EB" />
          <path d="M9 20.4l7-7 7 7" stroke="#fff" stroke-width="2.6" fill="none"
            stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <div>
          <h1>保研帮</h1>
          <p>Student&nbsp;App&nbsp;·&nbsp;Prototype</p>
        </div>
      </div>
      <div class="stage__note">
        <b>高保真交互原型</b><br />
        基准 390 × 844，可模拟点击、跳转、搜索筛选与 AI 问答。<br />
        所有招生信息与来源链接均为课程设计<b>模拟数据</b>。
      </div>
      <div class="stage__shots">
        <button class="stage__shot" @click="$router.push('/home')"><span>S01</span>首页与信息检索</button>
        <button class="stage__shot" @click="$router.push('/group/g1')"><span>S02</span>课题组详情</button>
        <button class="stage__shot" @click="$router.push('/experience/e1')"><span>S03</span>保研经验详情</button>
        <button class="stage__shot" @click="$router.push('/resume')"><span>S04</span>简历上传与维护</button>
        <button class="stage__shot" @click="$router.push('/resume/edit')"><span>S05</span>手动录入简历</button>
        <button class="stage__shot" @click="$router.push('/profile')"><span>S06</span>个人画像展示</button>
        <button class="stage__shot" @click="$router.push('/match')"><span>S07</span>智能匹配结果</button>
        <button class="stage__shot" @click="$router.push('/chat')"><span>S08</span>AI 智能问答</button>
      </div>
      <button class="stage__shot-mode" @click="toggleShot">进入截图模式（390 × 844）</button>
    </aside>

    <PhoneShell :hide-tab="hideTab" :shot="shotMode" @exit-shot="toggleShot" />
  </div>
</template>

<style scoped>
.stage__shot-mode {
  margin-top: 14px;
  width: 100%;
  height: 34px;
  border-radius: 9px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--blue-700);
  background: #fff;
  border: 1px solid var(--blue-100);
  transition: background 0.16s ease;
}
.stage__shot-mode:hover {
  background: var(--blue-50);
}
.stage.is-shot {
  padding: 0;
  background: #fff;
  display: block;
  min-height: auto;
}
</style>
