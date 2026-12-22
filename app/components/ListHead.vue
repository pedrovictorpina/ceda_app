<script setup lang="ts">
defineProps<{ columns: string[] }>()
</script>

<template>
  <div
    aria-hidden="true"
    class="essencial-table-head hidden"
  >
    <span
      v-for="(column, index) in columns"
      :key="index"
      :class="['Disponível', 'Valor (R$)', 'Total'].includes(column) && 'text-right'"
    >{{ column }}</span>
  </div>
</template>
