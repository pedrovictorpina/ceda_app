<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'

const props = defineProps<{ id: string, actions?: ButtonProps[] }>()
const closed = useState(`aviso-${props.id}`, () => false)
const hidden = useCookie<boolean>(`ceda-aviso-${props.id}`, { default: () => false, maxAge: 365 * 24 * 60 * 60, sameSite: 'lax' })
const visible = computed(() => !closed.value && !hidden.value)

const stack = inject<{ ids: Ref<string[]>, expanded: Ref<boolean> } | null>('notice-stack', null)
if (stack && visible.value) stack.ids.value.push(props.id)
watch(visible, () => {
  if (stack) stack.ids.value = stack.ids.value.filter(id => id !== props.id)
})
const behind = computed(() => stack && !stack.expanded.value ? stack.ids.value.indexOf(props.id) : 0)
</script>

<template>
  <UAlert
    v-if="visible"
    color="neutral"
    close
    :class="[
      stack && 'bg-muted motion-safe:transition-transform motion-safe:duration-300',
      stack?.expanded.value && 'motion-safe:animate-[scene-reveal_.3s_ease-out]',
      behind > 0 && 'absolute inset-0 *:invisible'
    ]"
    :style="behind > 0 ? { zIndex: -behind, transform: `translateY(${behind * 8}px) scaleX(${1 - behind * 0.05})` } : undefined"
    :ui="{
      root: ['max-md:px-3 max-md:pt-3', actions ? 'max-md:pb-3' : 'max-md:pb-0.5'],
      description: 'max-md:mt-0.5 max-md:text-[.8125rem]/5',
      actions: 'max-md:mt-0 max-md:gap-x-3',
      wrapper: ['max-md:[&>[data-slot=actions]]:-mr-11', actions && 'max-md:[&>[data-slot=actions]]:mt-2'],
      close: 'classic:shadow-none max-md:-mt-3 max-md:-mr-3'
    }"
    :actions="[...(actions || []), { label: 'Não mostrar novamente', color: 'neutral', variant: 'link', class: 'px-0 classic:shadow-none', onClick: () => { hidden = true } }]"
    @update:open="closed = true"
  />
</template>
