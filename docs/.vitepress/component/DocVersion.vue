<script setup lang="ts">
// The version the documentation is for, above the title of a Koin page as on
// insert-koin.io: "Version: 4.2" (utils/doc-version.ts, P2-91). Other pages show nothing.
import { computed, inject } from 'vue'
import { useData } from 'vitepress'
import type { I18n } from '../utils/i18n-utils'

const { page } = useData()
const i18n = inject<I18n | null>('i18n', null)
const version = computed(() => page.value.docVersion as string | undefined)
</script>

<template>
  <span v-if="version && i18n" class="doc-version">{{ i18n.t('page.doc-version') }}{{ version }}</span>
</template>

<style scoped>
.doc-version {
  display: inline-block;
  margin-bottom: 16px;
  padding: 0 10px;
  border-radius: 12px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  line-height: 24px;
}
</style>
