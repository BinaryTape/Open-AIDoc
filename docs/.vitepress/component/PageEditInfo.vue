<script setup lang="ts">
// The line under a Writerside article's title, as on kotlinlang.org and ktor.io:
// "Edit page  Last modified: 17 August 2026" (P2-2). The date is when the page's
// source last changed upstream (utils/last-modified.ts); the edit link is the
// site's own, to this page in our repository. Pages with no recorded date show nothing.
// Styles: styles/ws-edit-info.css
import { computed, inject } from 'vue'
import { useData } from 'vitepress'
import type { I18n } from '../utils/i18n-utils'
import type { UpstreamModified } from '../utils/last-modified'

const { page, theme } = useData()
// Absent where the theme does not install the site's messages (the kotlin-cn satellite);
// a default, so Vue does not warn there on every page
const i18n = inject<I18n | null>('i18n', null)

const modified = computed(() => page.value.upstreamModified as UpstreamModified | undefined)
const editLink = computed(() => {
  const { pattern, text } = theme.value.editLink ?? {}
  return typeof pattern === 'string' && text ? { href: pattern.replace(/:path/g, page.value.filePath), text } : undefined
})
</script>

<template>
  <div v-if="modified && i18n" class="ws-edit-info">
    <template v-if="editLink">
      <span class="vpi-social-github ws-edit-info__icon" aria-hidden="true"></span>
      <a class="ws-edit-info__edit no-icon" :href="editLink.href" target="_blank" rel="noreferrer">{{ editLink.text }}</a>
    </template>
    <span class="ws-edit-info__modified">{{ i18n.t('page.last-modified') }}<time :datetime="modified.date">{{ modified.text }}</time></span>
  </div>
</template>

