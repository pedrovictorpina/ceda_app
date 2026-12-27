<script setup lang="ts">
import { todayInTimeZone } from '~/utils/birthdays'
</script>

<template>
  <AppNotice
    v-if="todayInTimeZone() <= '2027-01-03'"
    id="sem-culto-2027-01-03"
    class="mb-5"
    icon="i-lucide-calendar-x"
    title="Não haverá culto no domingo, 03/01/2027"
    description="Nos outros domingos, o culto é às 19h."
  />
</template>
