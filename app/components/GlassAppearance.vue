<script setup lang="ts">
const { opacity, allowTransparency } = useGlassAppearance()
const opacityId = useId()
</script>

<template>
  <UPopover
    :content="{ align: 'end', sideOffset: 10 }"
    :ui="{ content: 'w-72 max-w-[calc(100vw-2rem)] p-4' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      class="glass-material relative size-12 shrink-0 justify-center rounded-full"
      aria-label="Aparência"
      title="Aparência"
    >
      <UIcon
        name="i-lucide-sliders-horizontal"
        class="size-5"
      />
      <GlassLens />
    </UButton>
    <template #content>
      <h2 class="mb-3 text-lg font-semibold tracking-tight">
        Aparência
      </h2>
      <div class="glass-sample mb-4 flex min-h-20 items-center justify-center rounded-2xl">
        <span class="glass-material glass-photo relative rounded-full px-4 py-2 text-sm font-semibold">
          Liquid Glass
          <GlassLens />
        </span>
      </div>
      <div class="glass-system-choice mb-3">
        <USwitch
          v-model="allowTransparency"
          label="Ativar transparência no CEDA"
        />
        <p class="mt-1 text-xs text-muted">
          Seu sistema prefere superfícies opacas.
        </p>
      </div>
      <div
        :id="opacityId"
        class="flex justify-between gap-2 text-sm font-semibold"
      >
        Opacidade do vidro <span class="tabular-nums">{{ opacity }}%</span>
      </div>
      <USlider
        v-model="opacity"
        :aria-labelledby="opacityId"
        :aria-valuetext="`${opacity}%`"
        class="min-h-12 w-full"
      />
      <div class="flex justify-between text-xs text-muted">
        <span>Transparente</span><span>Opaco</span>
      </div>
    </template>
  </UPopover>
</template>
