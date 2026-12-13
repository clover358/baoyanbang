<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import GroupCard from '../components/GroupCard.vue'
import ExperienceCard from '../components/ExperienceCard.vue'
import { GROUPS, EXPERIENCES } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state } = useStore()

const tab = ref('groups')

const favGroups = computed(() => GROUPS.filter((g) => state.favorites.has(g.id)))
const favExps = computed(() => EXPERIENCES.filter((e) => state.favorites.has(e.id)))

const total = computed(() => favGroups.value.length + favExps.value.length)
</script>

<template>
  <div class="page-scroll thin-scroll fav">
    <PageNav title="我的收藏" />

    <div class="segment">
      <button class="segment__item" :class="{ 'is-on': tab === 'groups' }" @click="tab = 'groups'">
        课题组<span class="num">{{ favGroups.length }}</span>
      </button>
      <button class="segment__item" :class="{ 'is-on': tab === 'exps' }" @click="tab = 'exps'">
        保研经验<span class="num">{{ favExps.length }}</span>
      </button>
    </div>

    <div class="fav__body">
      <template v-if="tab === 'groups'">
        <button v-for="g in favGroups" :key="g.id" class="fav__row" @click="router.push(`/group/${g.id}`)">
          <GroupCard :group="g" />
        </button>
        <div v-if="!favGroups.length" class="empty">
          <div class="empty__art"><AppIcon name="bookmark" :size="28" :stroke="1.5" /></div>
          <div class="empty__title">还没有收藏课题组</div>
          <div class="empty__desc">在课题组详情页点击「收藏」，方便随时回看。</div>
          <div class="empty__actions">
            <button class="btn btn--primary btn--sm" @click="router.push('/home')">去首页看看</button>
          </div>
        </div>
      </template>

      <template v-else>
        <button v-for="e in favExps" :key="e.id" class="fav__row" @click="router.push(`/experience/${e.id}`)">
          <ExperienceCard :item="e" />
        </button>
        <div v-if="!favExps.length" class="empty">
          <div class="empty__art"><AppIcon name="bookmark" :size="28" :stroke="1.5" /></div>
          <div class="empty__title">还没有收藏经验帖</div>
          <div class="empty__desc">首页「保研经验」标签下的内容都可以收藏。</div>
          <div class="empty__actions">
            <button class="btn btn--primary btn--sm" @click="tab = 'groups'; router.push('/home')">
              浏览保研经验
            </button>
          </div>
        </div>
      </template>

      <p v-if="total > 0" class="fav__foot">共 {{ total }} 条收藏内容</p>
    </div>
  </div>
</template>

<style scoped>
.fav {
  background: var(--bg);
}
.segment {
  background: #fff;
}
.fav__body {
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fav__row {
  display: block;
  width: 100%;
  text-align: left;
}
.fav__foot {
  margin: 4px 0 0;
  text-align: center;
  font-size: 10px;
  color: var(--ink-300);
}
</style>
