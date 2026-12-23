<script setup lang="ts">
import { CHURCH_LINKS_URL, ministryChannels } from '~/utils/officialContact'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Social e transmissões' })
const { website, instagram, youtube } = useOfficialLinks()
</script>

<template>
  <div>
    <PageIntro
      title="Social e transmissões"
      description="Acompanhe mensagens, transmissões e novidades nos canais oficiais da CEDA."
      icon="i-lucide-square-play"
    /><div class="grid gap-4 sm:grid-cols-3">
      <UCard>
        <UIcon
          name="i-lucide-globe"
          class="size-7 text-primary"
        /><h2 class="mt-3 font-semibold">
          Site
        </h2><p class="mt-1 text-sm text-muted">
          Informações institucionais e conteúdos da igreja.
        </p><template #footer>
          <UButton
            v-if="website"
            :to="website"
            target="_blank"
            rel="noopener noreferrer"
            label="Abrir site"
          /><UBadge
            v-else
            color="neutral"
            label="Não configurado"
          />
        </template>
      </UCard><UCard>
        <UIcon
          name="i-lucide-instagram"
          class="size-7 text-primary"
        /><h2 class="mt-3 font-semibold">
          Instagram
        </h2><p class="mt-1 text-sm text-muted">
          Registros dos encontros, avisos e novidades da comunidade.
        </p><template #footer>
          <UButton
            v-if="instagram"
            :to="instagram"
            target="_blank"
            rel="noopener noreferrer"
            label="Abrir Instagram"
          /><UBadge
            v-else
            color="neutral"
            label="Não configurado"
          />
        </template>
      </UCard><UCard>
        <UIcon
          name="i-lucide-youtube"
          class="size-7 text-primary"
        /><h2 class="mt-3 font-semibold">
          YouTube
        </h2><p class="mt-1 text-sm text-muted">
          Canal oficial da CEDA para transmissões e vídeos publicados.
        </p><template #footer>
          <div class="flex flex-wrap gap-2">
            <UButton
              :to="youtube"
              target="_blank"
              rel="noopener noreferrer"
              label="Abrir YouTube"
            />
            <UButton
              to="https://www.youtube.com/watch?v=C332P4VDq-c"
              target="_blank"
              rel="noopener noreferrer"
              color="neutral"
              variant="outline"
              label="Rever Culto de Natal"
            />
          </div>
        </template>
      </UCard>
    </div>
    <div class="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-semibold">
        Perfis dos ministérios
      </h2>
      <UButton
        :to="CHURCH_LINKS_URL"
        target="_blank"
        rel="noopener noreferrer"
        color="neutral"
        variant="outline"
        icon="i-lucide-link"
        label="Todos os links da igreja"
      />
    </div>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UCard
        v-for="channel in ministryChannels"
        :key="channel.handle"
      >
        <UIcon
          :name="channel.icon"
          class="size-7 text-primary"
        />
        <h3 class="mt-3 font-semibold">
          {{ channel.name }}
        </h3>
        <p class="mt-1 text-sm text-muted">
          {{ channel.description }}
        </p>
        <template #footer>
          <div class="flex flex-wrap gap-2">
            <UButton
              :to="channel.instagram"
              target="_blank"
              rel="noopener noreferrer"
              icon="i-lucide-instagram"
              :label="channel.handle"
            />
            <UButton
              :to="channel.area.to"
              color="neutral"
              variant="outline"
              :label="channel.area.label"
            />
          </div>
        </template>
      </UCard>
    </div>
  </div>
</template>
