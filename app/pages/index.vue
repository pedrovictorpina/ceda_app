<script setup lang="ts">
import { formatAgendaDate } from '~/utils/churchAgenda'
import { CHURCH_SERVICE, CHURCH_SLOGAN } from '~/utils/officialContact'

definePageMeta({ layout: 'public' })
useSeoMeta({ title: 'Bem-vindo', description: 'Uma base digital para viver comunidade, agenda e cuidado.' })
const { events, loading, errorMessage, load } = useChurchAgenda(true)
const nextService = computed(() => events.value[0])
onMounted(() => load())
const { address } = useOfficialLinks()
const appearance = useCedaAppearance()

const highlights = [
  { title: 'Palavra para o dia', text: 'Conteúdo pastoral para ler com calma e compartilhar.', icon: 'book' as const },
  { title: 'Agenda em um só lugar', text: 'Cultos, encontros e atividades sempre ao alcance.', icon: 'calendar' as const },
  { title: 'Gente cuidando de gente', text: 'Grupos, oração e oportunidades para servir.', icon: 'heart' as const }
]
</script>

<template>
  <div>
    <SceneFrame class="min-h-[42rem] lg:min-h-[40rem]">
      <SceneChapel
        class="home-chapel"
        walkers
      />
      <div class="relative mx-auto max-w-6xl px-4 pt-8 lg:pt-16">
        <UBadge label="Sejam bem-vindos!" />
        <h1 class="mt-5 max-w-xl text-4xl font-black tracking-tight text-highlighted sm:text-6xl">
          {{ CHURCH_SLOGAN }}
        </h1>
        <p class="mt-4 max-w-md text-base text-default sm:text-lg">
          Mensagens, grupos, eventos e cuidado em um ambiente simples para membros e equipes.
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <UButton
            to="/entrar"
            size="xl"
            label="Acessar área de membros"
            trailing-icon="i-lucide-arrow-right"
          />
          <UButton
            to="/horarios-de-culto"
            size="xl"
            color="neutral"
            :class="appearance === 'ios27' && 'glass-material relative'"
            :variant="appearance === 'classic' ? 'outline' : 'ghost'"
            label="Planejar uma visita"
          >
            <template #leading>
              <GlassLens />
            </template>
          </UButton>
        </div>
      </div>
    </SceneFrame>
    <section class="mx-auto max-w-6xl px-4 pt-8">
      <AppNoServiceNotice />
      <UCard>
        <div class="p-2 sm:p-4">
          <UBadge label="Próximo culto" />
          <div class="mt-8 flex">
            <UIcon
              name="i-lucide-church"
              class="size-10 text-primary"
            />
          </div>
          <p
            v-if="loading"
            class="mt-5 text-muted"
            role="status"
          >
            Consultando a programação…
          </p>
          <UAlert
            v-else-if="errorMessage"
            class="mt-5"
            color="error"
            variant="soft"
            title="Não foi possível consultar o próximo culto"
            :description="errorMessage"
            :actions="[{ label: 'Tentar novamente', onClick: () => load() }]"
          />
          <template v-else-if="nextService">
            <h2 class="mt-4 break-words text-3xl font-bold">
              {{ nextService.title }}
            </h2>
            <p class="mt-3 text-lg font-semibold text-primary">
              {{ formatAgendaDate(nextService.starts_at) }}
            </p>
            <p class="mt-3 text-muted">
              {{ nextService.location || 'Confirme o local com a equipe antes de sair.' }}
            </p>
            <p class="mt-4 text-sm text-muted">
              Horário de Brasília. Consulte os detalhes para planejar sua visita.
            </p>
          </template>
          <div
            v-else
            class="mt-5"
          >
            <h2 class="text-2xl font-bold">
              {{ CHURCH_SERVICE }}
            </h2>
            <p class="mt-3 text-muted">
              {{ address }}
            </p>
            <UButton
              class="mt-5"
              to="/contato"
              variant="outline"
              label="Falar com a CEDA"
            />
          </div>
        </div>
        <template #footer>
          <UButton
            to="/horarios-de-culto"
            block
            variant="soft"
            label="Ver todos os horários"
            trailing-icon="i-lucide-arrow-right"
          />
        </template>
      </UCard>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <div class="max-w-2xl">
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Tudo conectado
        </p>
        <h2 class="mt-2 text-3xl font-bold">
          Sua semana com a comunidade
        </h2>
        <p class="mt-3 text-muted">
          Encontre o que precisa sem depender de mensagens espalhadas ou informações antigas.
        </p>
      </div>
      <div class="mt-8 grid gap-4 sm:grid-cols-3">
        <UCard
          v-for="highlight in highlights"
          :key="highlight.title"
          class="scene-reveal"
        >
          <SceneIcon :name="highlight.icon" />
          <h3 class="mt-4 text-lg font-semibold">
            {{ highlight.title }}
          </h3>
          <p class="mt-2 text-sm leading-6 text-muted">
            {{ highlight.text }}
          </p>
        </UCard>
      </div>
      <div class="mt-12 flex flex-col justify-between gap-5 rounded-2xl bg-primary p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-white/75">
            Primeira vez por aqui?
          </p><h2 class="mt-2 text-2xl font-bold">
            Queremos receber você bem.
          </h2><p class="mt-2 text-white/80">
            Conheça nossa história e encontre o melhor caminho para começar.
          </p>
        </div>
        <UButton
          to="/sobre"
          color="neutral"
          variant="solid"
          size="lg"
          label="Conhecer a CEDA"
          trailing-icon="i-lucide-arrow-right"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-chapel { height: 20.5rem; }
@media (min-width: 64rem) {
  .home-chapel { left: 46%; width: 54%; height: 34rem; }
}
</style>
