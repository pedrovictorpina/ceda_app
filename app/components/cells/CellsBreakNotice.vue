<script setup lang="ts">
import { todayInTimeZone } from '~/utils/birthdays'
import { CELLS_RETURN_DATE, formatDateKey } from '~/utils/cellDirectory'

const onBreak = todayInTimeZone() < CELLS_RETURN_DATE
</script>

<template>
  <AppNotice
    v-if="onBreak"
    id="ferias-celulas-2027"
    class="mb-5"
    icon="i-lucide-tree-palm"
    title="Células em férias"
    :description="`Os encontros voltam em ${formatDateKey(CELLS_RETURN_DATE)}.`"
  />
</template>
