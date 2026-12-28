<script setup lang="ts">
import { CHURCH_LINKS_URL } from '~/utils/officialContact'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Escola de Crescimento' })
</script>

<template>
  <div>
    <SceneBook class="mb-5 h-48 rounded-2xl" />
    <UCard>
      <UBadge label="Matrículas abertas" />
      <h1 class="mt-4 text-2xl font-bold sm:text-3xl">
        Escola de Crescimento
      </h1>
      <p class="mt-3 text-lg leading-8 text-muted">
        “Sem conhecimento não há revelação.”
      </p>
      <p class="mt-3 leading-7 text-muted">
        Para se inscrever, abra o link oficial da igreja e toque em “Grupo Escola de Crescimento”, que leva ao grupo no WhatsApp.
      </p>
      <div class="mt-6 flex flex-wrap gap-3">
        <UButton
          :to="CHURCH_LINKS_URL"
          target="_blank"
          rel="noopener noreferrer"
          icon="i-lucide-graduation-cap"
          label="Quero me inscrever"
        />
        <UButton
          to="/contato"
          color="neutral"
          variant="outline"
          label="Falar com a CEDA"
        />
      </div>
    </UCard>
  </div>
</template>
