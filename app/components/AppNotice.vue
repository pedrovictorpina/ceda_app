<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'

const props = defineProps<{ id: string, actions?: ButtonProps[] }>()
const closed = useState(`aviso-${props.id}`, () => false)
const hidden = useCookie<boolean>(`ceda-aviso-${props.id}`, { default: () => false, maxAge: 365 * 24 * 60 * 60, sameSite: 'lax' })
</script>

<template>
  <UAlert
    v-if="!closed && !hidden"
    color="neutral"
    close
    :actions="[...(actions || []), { label: 'Não mostrar novamente', color: 'neutral', variant: 'link', class: 'px-0', onClick: () => { hidden = true } }]"
    @update:open="closed = true"
  />
</template>
