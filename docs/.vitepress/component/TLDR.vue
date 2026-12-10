<script setup lang="ts">

</script>

<template>
  <div class="ws-tldr">
    <slot/>
  </div>
</template>

<style scoped>
.ws-tldr {
  display: inline-flex;
  flex-flow: column nowrap;
  padding: 16px;
  border: 1px solid #d1d1d2;
  border-radius: 6px;
  margin-top: 16px;
}

.ws-tldr img {
  vertical-align: middle !important;
  display: inline-block !important;
}

.ws-tldr :deep(p) {
  margin: 0;
}

/* As ktor.io's .micro-format__content (P2-73): 8px between the lines of the
   box, and the border of its dark theme (--wh-color-border-default) */
.ws-tldr :deep(p:not(:empty) ~ p:not(:empty)) {
  margin-top: 8px;
}

:global(.dark) .ws-tldr {
  border-color: #474749;
}
</style>