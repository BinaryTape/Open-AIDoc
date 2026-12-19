<script setup lang="ts">
/**
 * Draws a Mermaid diagram in the browser (P1-14). The server-rendered page
 * shows the slot, the diagram's source as a code block; once mounted, the
 * mermaid library (loaded only on pages that have a diagram) replaces it with
 * the drawing, and draws it again when the color mode changes. If Mermaid
 * cannot draw it, the source stays.
 */
import { onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ code: string }>()
const { isDark } = useData()
const svg = ref('')

let drawn = 0
async function draw() {
  const run = ++drawn
  const { default: mermaid } = await import('mermaid')
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: isDark.value ? 'dark' : 'default' })
  try {
    const id = `mermaid-${Math.random().toString(36).slice(2)}`
    const { svg: out } = await mermaid.render(id, decodeURIComponent(props.code))
    // A later draw (the color mode changed meanwhile) wins
    if (run === drawn) svg.value = out
  } catch (error) {
    console.warn('Mermaid could not draw a diagram; showing its source.', error)
  }
}

onMounted(draw)
watch(isDark, draw)
</script>

<template>
  <!-- The wrapper is in the server-rendered page too: the site check counts
       it against the code blocks of Mermaid source (P1-14) -->
  <div class="mermaid-diagram">
    <div v-if="svg" class="mermaid-diagram__drawing" v-html="svg" />
    <slot v-else />
  </div>
</template>

<style scoped>
.mermaid-diagram__drawing {
  margin: 16px 0;
  overflow-x: auto;
  text-align: center;
}
</style>
