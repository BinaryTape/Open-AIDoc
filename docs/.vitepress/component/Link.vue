<script setup lang="ts">
// Spans only: the link sits inside paragraphs, where a <div> makes the browser
// split the paragraph and Vue hydration fail.
import { ref, useId } from 'vue'
import { tooltipPosition } from '../utils/tooltip'

const props = defineProps({
  href: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true
  }
})

/*
 * kotlinlang.org and ktor.io show the summary in a tooltip (tippy.js) while the
 * pointer is on the link or the keyboard has moved to it, and not on a touch
 * screen, where a tap follows the link (P2-54). It fades in, sliding 10px away
 * from the link, in 300ms, and out in 250ms; utils/tooltip.ts places it.
 *
 * Hidden, it is display: none. It used to be only transparent, at least 360px
 * wide, and made a page wider than a phone's screen (P2-53). The link names it
 * as its description, so that a screen reader still reads it.
 */
const id = useId()
const wrapper = ref<HTMLElement>()
const link = ref<HTMLElement>()
const tip = ref<HTMLElement>()
const open = ref(false)
let pointerY: number | undefined

function show(y?: number) {
  pointerY = y
  if (open.value) place()
  else open.value = true
}

function hide() {
  open.value = false
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType !== 'touch') show(event.clientY)
}

function onFocus(event: FocusEvent) {
  // Focus from the keyboard only: a tap focuses the link too.
  if ((event.target as HTMLElement).matches(':focus-visible')) show()
}

/** Puts the shown tooltip over the line of the link under the pointer (the first one from the keyboard). */
function place() {
  const t = tip.value, a = link.value, box = wrapper.value
  if (!t || !a || !box) return
  const lines = [...a.getClientRects()]
  const line = (pointerY !== undefined && lines.find((r) => pointerY! >= r.top && pointerY! <= r.bottom)) || lines[0]
  if (!line) return
  // Its size without the slide it starts with; its left and top are from the wrapper's corner.
  const size = { width: t.offsetWidth, height: t.offsetHeight }
  const { x, y, below } = tooltipPosition(line, size, document.documentElement.clientWidth)
  const origin = box.getBoundingClientRect()
  t.dataset.placement = below ? 'bottom' : 'top'
  t.style.left = `${x - origin.left}px`
  t.style.top = `${y - origin.top}px`
}
</script>

<template>
  <span ref="wrapper" class="ws-tooltip-wrapper">
    <a
      ref="link"
      :href="props.href"
      class="ws-link"
      :aria-describedby="props.summary ? id : undefined"
      @pointerenter="onPointerEnter"
      @pointerleave="hide"
      @focus="onFocus"
      @blur="hide"
      @click="hide"
    ><slot/></a>
    <!-- No tooltip, rather than an empty box, for a page with no text for one (as ktor.io) -->
    <Transition name="ws-tooltip" @enter="place">
      <span v-if="props.summary" v-show="open" :id="id" ref="tip" class="ws-tooltip" role="tooltip">
        {{ props.summary }}
      </span>
    </Transition>
  </span>
</template>

<style scoped>
.ws-link {
  text-underline-offset: auto;
}

.ws-tooltip-wrapper {
  position: relative;
  display: inline-block;
  width: fit-content;
}

.ws-link-container .ws-tooltip-wrapper {
  margin-bottom: 12px;
}
</style>
