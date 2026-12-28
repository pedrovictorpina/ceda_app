<script setup lang="ts">
import type { PublishedEditorialItem } from '~/composables/usePublishedEditorial'
import { editorialPreview } from '~/utils/editorial'
import { formatAgendaDate, formatEditorialDate } from '~/utils/churchAgenda'
import { CHURCH_LINKS_URL, CHURCH_SERVICE } from '~/utils/officialContact'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Início' })
const appearance = useCedaAppearance()
const auth = useAuthStore()
const firstName = computed(() => auth.profile?.name?.split(' ')[0] || 'bem-vindo')
const editorial = usePublishedEditorial()
const agenda = useChurchAgenda()
const { youtube } = useOfficialLinks()
const message = ref<PublishedEditorialItem | null>(null)
const currentMessage = computed(() => message.value ? editorialPreview(message.value) : null)
async function loadMessage() {
  message.value = await editorial.latest('word_of_day')
}
onMounted(() => {
  void loadMessage()
  void agenda.load()
})
</script>

<template>
  <div>
    <PageIntro
      v-if="appearance === 'classic'"
      :title="`Olá, ${firstName}`"
      description="Sua semana com a CEDA: palavra, encontros e caminhos para participar."
      icon="i-lucide-house"
    />
    <h1
      v-else
      class="mb-5 text-3xl font-bold tracking-tight text-highlighted sm:text-4xl"
    >
      Olá, {{ firstName }}
    </h1>
    <AppNoticeStack>
      <AppNoServiceNotice />
      <AppNotice
        id="livro-a-guerra-do-coracao"
        icon="i-lucide-book-open"
        title="“A Guerra do Coração”: os livros já chegaram!"
        description="Ainda não garantiu o seu? Adquira já o seu exemplar do livro de Leandro Schubert."
      />
      <AppNotice
        id="escola-de-crescimento"
        icon="i-lucide-graduation-cap"
        title="Escola de Crescimento: matrículas abertas"
        description="“Sem conhecimento não há revelação.”"
        :actions="[{ label: 'Quero me inscrever', to: CHURCH_LINKS_URL, target: '_blank' }]"
      />
    </AppNoticeStack>
    <div class="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <UCard
        :class="appearance === 'classic' ? 'border-primary/20' : 'church-feature relative isolate'"
        :ui="appearance === 'ios27' ? { body: 'flex h-full min-h-64 flex-col items-start justify-end p-6 sm:p-8' } : undefined"
      >
        <SceneBook
          v-if="appearance === 'classic'"
          class="-mx-4 -mt-4 mb-5 h-48 sm:-mx-6 sm:-mt-6 essencial:sm:-mx-4 essencial:sm:-mt-4"
        />
        <ScenePhoto
          v-else
          class="!absolute inset-0 -z-10"
        />
        <UBadge label="Palavra do Dia" />
        <p
          v-if="editorial.loading.value"
          class="py-10 classic:text-muted apple:text-white/90"
          role="status"
        >
          Carregando a mensagem…
        </p>
        <UAlert
          v-else-if="editorial.errorMessage.value"
          class="mt-5"
          color="error"
          variant="soft"
          title="Mensagem indisponível"
          :description="editorial.errorMessage.value"
          :actions="[{ label: 'Tentar novamente', onClick: loadMessage }]"
        />
        <div v-else-if="currentMessage">
          <p class="mt-5 text-sm classic:text-muted apple:text-white/90">
            {{ formatEditorialDate(currentMessage.message_date) }} · {{ currentMessage.readTime }}
          </p>
          <h2 class="mt-3 break-words text-3xl font-black">
            {{ currentMessage.title }}
          </h2>
          <p class="mt-4 line-clamp-5 whitespace-pre-line leading-7 classic:text-muted apple:text-white/90">
            {{ currentMessage.excerpt }}
          </p>
          <UButton
            class="mt-6"
            data-glass-appearance="dark"
            :class="appearance === 'ios27' && 'glass-material glass-photo'"
            :to="`/mensagens/${currentMessage.slug}`"
            variant="soft"
            label="Continuar leitura"
            trailing-icon="i-lucide-arrow-right"
          >
            <template #leading>
              <GlassLens />
            </template>
          </UButton>
        </div>
        <div
          v-else
          class="py-8"
        >
          <h2 class="font-semibold">
            Ainda não há mensagem publicada
          </h2><p class="mt-2 text-sm classic:text-muted apple:text-white/90">
            As próximas reflexões da equipe aparecerão aqui.
          </p>
        </div>
      </UCard>
      <UCard :ui="{ footer: 'flex flex-wrap gap-2' }">
        <template #header>
          <h2 class="font-semibold">
            Próximos encontros
          </h2>
          <p class="mt-1 text-sm text-muted">
            {{ CHURCH_SERVICE }}
          </p>
        </template>
        <p
          v-if="agenda.loading.value"
          class="py-6 text-muted"
          role="status"
        >
          Carregando a agenda…
        </p>
        <UAlert
          v-else-if="agenda.errorMessage.value"
          color="error"
          variant="soft"
          title="Agenda indisponível"
          :description="agenda.errorMessage.value"
          :actions="[{ label: 'Tentar novamente', onClick: () => agenda.load() }]"
        />
        <div
          v-else-if="agenda.events.value.length"
          class="space-y-5"
        >
          <div
            v-for="event in agenda.events.value.slice(0, 3)"
            :key="event.id"
          >
            <h3 class="font-semibold">
              {{ event.title }}
            </h3><p class="mt-1 text-sm text-muted">
              {{ formatAgendaDate(event.starts_at) }}
            </p><p class="mt-1 text-sm text-muted">
              {{ event.location || 'Local a confirmar' }}
            </p>
          </div>
        </div>
        <p
          v-else
          class="py-6 text-sm text-muted"
        >
          Ainda não há próximos encontros publicados. Consulte a equipe se precisar confirmar um horário.
        </p>
        <template #footer>
          <UButton
            to="/eventos"
            color="neutral"
            variant="outline"
            label="Ver agenda completa"
          />
          <UButton
            :to="`${youtube}/streams`"
            target="_blank"
            rel="noopener noreferrer"
            color="neutral"
            variant="outline"
            icon="i-lucide-youtube"
            label="Assistir no YouTube"
          />
        </template>
      </UCard>
    </div>
    <section class="mt-7 grid gap-4 sm:grid-cols-3">
      <ULink
        to="/oracao"
        class="focus-ring group rounded-2xl border border-default bg-default p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
      >
        <SceneIcon name="heart" /><h2 class="mt-3 font-semibold">Compartilhar um pedido</h2><p class="mt-1 text-sm text-muted">Registre um motivo de oração com privacidade.</p>
      </ULink>
      <ULink
        to="/comunidade"
        class="focus-ring group rounded-2xl border border-default bg-default p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
      >
        <SceneIcon name="people" /><h2 class="mt-3 font-semibold">Encontrar uma comunidade</h2><p class="mt-1 text-sm text-muted">Conheça grupos e frentes de serviço.</p>
      </ULink>
      <ULink
        to="/noticias"
        class="focus-ring group rounded-2xl border border-default bg-default p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
      >
        <SceneIcon name="news" /><h2 class="mt-3 font-semibold">Acompanhar novidades</h2><p class="mt-1 text-sm text-muted">Veja os últimos comunicados da CEDA.</p>
      </ULink>
    </section>
  </div>
</template>
