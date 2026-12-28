<script setup lang="ts">
import { enabledThemes } from '~/utils/cedaAppearance'
import type { CedaTheme } from '~/utils/cedaAppearance'

const { opacity, allowTransparency } = useGlassAppearance()
const opacityId = useId()
const theme = useCedaTheme()
const appearance = useCedaAppearance()
const options = ([
  { label: 'iOS 27', value: 'ios27', description: 'Liquid Glass, com transparência ajustável.' },
  { label: 'Padrão', value: 'classic', description: 'Visual anterior do CEDA, sem efeito de vidro.' },
  { label: 'Essencial', value: 'essencial', description: 'Direto e compacto, com bordas finas e as cores do CEDA.' }
] satisfies { label: string, value: CedaTheme, description: string }[]).filter(option => enabledThemes.includes(option.value))
</script>

<template>
  <UPopover
    v-if="options.length > 1"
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
      <URadioGroup
        v-model="theme"
        :items="options"
        aria-label="Visual do CEDA"
        class="mb-4"
      />
      <div
        v-if="appearance === 'classic'"
        class="rounded-xl border border-default bg-default p-3 text-sm text-muted"
      >
        A escolha vale neste navegador. Claro e escuro continuam independentes.
      </div>
      <template v-else>
        <div class="glass-sample mb-4 flex min-h-20 items-center justify-center rounded-2xl">
          <span
            data-glass-appearance="dark"
            class="glass-material glass-photo relative rounded-full px-4 py-2 text-sm font-semibold"
          >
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
    </template>
  </UPopover>
</template>
