<script setup lang="ts">
const { available, platform, open } = useAppInstall()
</script>

<template>
  <UCard
    v-if="available && platform !== 'other'"
    class="max-w-2xl"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-semibold">
          Instalar aplicativo
        </h2>
        <p class="mt-1 text-sm text-muted">
          Adicione o CEDA à tela inicial do seu dispositivo.
        </p>
      </div>
      <UButton
        class="min-h-11"
        label="Instalar app"
        icon="i-lucide-download"
        @click="open = true"
      />
    </div>
  </UCard>
</template>
