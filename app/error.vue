<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
</script>

<template>
  <UApp>
    <main class="app-canvas grid min-h-screen place-items-center p-6 text-center text-default">
      <div>
        <h1 class="text-2xl font-bold">
          {{ notFound ? 'Página não encontrada' : 'Algo deu errado' }}
        </h1>
        <p class="mt-2 text-muted">
          {{ notFound ? 'O endereço pode ter mudado ou não existir mais.' : 'Não foi possível abrir esta página. Tente novamente.' }}
        </p>
        <UButton
          class="mt-6 min-h-11"
          label="Voltar ao início"
          @click="clearError({ redirect: '/' })"
        />
      </div>
    </main>
  </UApp>
</template>
