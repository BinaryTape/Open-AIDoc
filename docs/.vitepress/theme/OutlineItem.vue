<script setup lang="ts">
import type { DefaultTheme } from 'vitepress/theme'

// VitePress's VPDocOutlineItem (config.mts aliases it here), with the primary
// label of a heading before its title, as in the outline on kotlinlang.org.
// TopicTitle.vue leaves the label on the heading element the outline is read from;
// the outline shows its short name, as kotlinlang.org and ktor.io do (P2-35).
type Header = DefaultTheme.OutlineItem & { element?: HTMLElement }

defineProps<{
  headers: Header[]
  root?: boolean
}>()
</script>

<template>
  <ul class="VPDocOutlineItem" :class="root ? 'root' : 'nested'">
    <li v-for="{ children, link, title, element } in headers">
      <a class="outline-link" :href="link" :title>
        <span
          v-if="element?.dataset.wsLabel"
          class="ws-outline-label"
          :class="element.dataset.wsLabelClass"
          :title="element.dataset.wsLabelDescription"
        >{{ element.dataset.wsLabelShort ?? element.dataset.wsLabel }}</span>{{ title }}
      </a>
      <template v-if="children?.length">
        <OutlineItem :headers="children" />
      </template>
    </li>
  </ul>
</template>

<style scoped>
.root {
  position: relative;
  z-index: 1;
}

.nested {
  padding-right: 16px;
  padding-left: 16px;
}

/* A long title wraps, as on kotlinlang.org, ktor.io and the other official
   sites, instead of being cut with "…" (P2-77). One line is still 32px high,
   20px of it the line, and AsideOutline.vue centres its marker on that line. */
.outline-link {
  display: block;
  padding: 6px 0;
  line-height: 20px;
  font-size: 14px;
  font-weight: 400;
  color: var(--vp-c-text-2);
  overflow-wrap: anywhere;
  transition: color 0.5s;
}

.outline-link:hover,
.outline-link.active {
  color: var(--vp-c-text-1);
  transition: color 0.25s;
}

.outline-link.nested {
  padding-left: 13px;
}
</style>
