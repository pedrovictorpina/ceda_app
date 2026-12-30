<script setup lang="ts">
import type { EventKind, ReminderLead } from '~/types/domain'
import { downloadEventCalendar, reminderDate } from '~/utils/churchAgenda'

definePageMeta({ layout: 'admin', middleware: ['auth', 'admin'] })
useSeoMeta({ title: 'Agenda e eventos' })

interface ChurchEvent {
  id: string
  title: string
  kind: EventKind
  starts_at: string
  ends_at: string | null
  location: string | null
  description: string | null
  responsible_id: string
  community_id: string | null
  ministry_id: string | null
  cancelled_at: string | null
  public_visibility: boolean
  created_at: string
}

interface ProfileOption {
  id: string
  full_name: string
  email: string
}

interface ReminderRow {
  event_id: string
  lead: ReminderLead
  scheduled_for: string
  cancelled_at: string | null
}

const auth = useAuthStore()
const loading = ref(true)
const saving = ref(false)
const editorOpen = ref(false)
const eventToCancel = ref<ChurchEvent | null>(null)
const cancelOpen = computed({
  get: () => Boolean(eventToCancel.value),
  set: (open: boolean) => {
    if (!open && !saving.value) eventToCancel.value = null
  }
})
const editingId = ref<string | null>(null)
const feedback = ref('')
const errorMessage = ref('')
const events = ref<ChurchEvent[]>([])
const profiles = ref<ProfileOption[]>([])
const reminders = ref<ReminderRow[]>([])
const showCancelled = ref(false)
let accountRevision = 0
const isCurrentAccount = (revision: number, userId: string) => revision === accountRevision && auth.profile?.id === userId

const form = reactive({
  title: '',
  kind: 'event' as EventKind,
  startsAt: '',
  endsAt: '',
  location: '',
  description: '',
  publicVisibility: false,
  responsibleId: '',
  remindWeek: false,
  remindDay: false,
  remindHour: false
})

const kindItems = [
  { label: 'Culto', value: 'service' },
  { label: 'Evento', value: 'event' },
  { label: 'Reunião', value: 'meeting' },
  { label: 'Ensaio', value: 'rehearsal' },
  { label: 'Atividade', value: 'activity' }
]
const kindLabels: Record<EventKind, string> = {
  service: 'Culto',
  event: 'Evento',
  meeting: 'Reunião',
  rehearsal: 'Ensaio',
  activity: 'Atividade'
}
const reminderLabels: Record<ReminderLead, string> = {
  week: '1 semana antes',
  day: '1 dia antes',
  hour: '1 hora antes'
}

const responsibleItems = computed(() => profiles.value.map(profile => ({
  label: `${profile.full_name} — ${profile.email}`,
  value: profile.id
})))
const responsibleById = computed(() => new Map(profiles.value.map(profile => [profile.id, profile])))
const remindersByEvent = computed(() => {
  const grouped = new Map<string, ReminderRow[]>()
  for (const reminder of reminders.value) {
    if (reminder.cancelled_at) continue
    grouped.set(reminder.event_id, [...(grouped.get(reminder.event_id) || []), reminder])
  }
  return grouped
})
const visibleEvents = computed(() => events.value.filter(event => showCancelled.value || !event.cancelled_at))
const activeEvents = computed(() => events.value.filter(event => !event.cancelled_at))
const upcomingEvents = computed(() => activeEvents.value.filter(event => new Date(event.starts_at).getTime() >= Date.now()))
const activeReminders = computed(() => reminders.value.filter(reminder => !reminder.cancelled_at))

function toLocalInput(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(new Date(value))
}

function selectedReminderLeads(): ReminderLead[] {
  return [
    form.remindWeek ? 'week' : null,
    form.remindDay ? 'day' : null,
    form.remindHour ? 'hour' : null
  ].filter((lead): lead is ReminderLead => Boolean(lead))
}

function reminderSchedule(startsAt: string, lead: ReminderLead) {
  return reminderDate(startsAt, lead)
}

function resetForm() {
  editingId.value = null
  Object.assign(form, {
    title: '',
    kind: 'event',
    startsAt: '',
    endsAt: '',
    location: '',
    description: '',
    publicVisibility: false,
    responsibleId: auth.profile?.id || '',
    remindWeek: false,
    remindDay: false,
    remindHour: false
  })
}

watch(() => auth.profile?.id, () => {
  accountRevision += 1
  editorOpen.value = false
  eventToCancel.value = null
  saving.value = false
  loading.value = false
  events.value = []
  profiles.value = []
  reminders.value = []
  feedback.value = ''
  errorMessage.value = ''
  resetForm()
}, { flush: 'sync' })

function openCreate() {
  if (!auth.profile) return
  resetForm()
  feedback.value = ''
  errorMessage.value = ''
  editorOpen.value = true
}

function editEvent(event: ChurchEvent) {
  if (!auth.profile) return
  const eventReminderLeads = new Set((remindersByEvent.value.get(event.id) || []).map(reminder => reminder.lead))
  editingId.value = event.id
  Object.assign(form, {
    title: event.title,
    kind: event.kind,
    startsAt: toLocalInput(event.starts_at),
    endsAt: toLocalInput(event.ends_at),
    location: event.location || '',
    description: event.description || '',
    publicVisibility: Boolean(event.public_visibility && event.kind === 'service' && !event.community_id && !event.ministry_id),
    responsibleId: event.responsible_id,
    remindWeek: eventReminderLeads.has('week'),
    remindDay: eventReminderLeads.has('day'),
    remindHour: eventReminderLeads.has('hour')
  })
  feedback.value = ''
  errorMessage.value = ''
  editorOpen.value = true
}

async function loadAgenda() {
  const userId = auth.profile?.id
  const revision = accountRevision
  const { $supabase } = useNuxtApp()
  if (!$supabase || !auth.profile) {
    errorMessage.value = 'O serviço de dados ou a sessão atual não está disponível.'
    loading.value = false
    return
  }

  loading.value = true
  errorMessage.value = ''
  const [eventsResult, profilesResult, remindersResult] = await Promise.all([
    $supabase.from('events').select('id, title, kind, starts_at, ends_at, location, description, responsible_id, community_id, ministry_id, cancelled_at, public_visibility, created_at').order('starts_at', { ascending: false }).limit(1000),
    $supabase.from('profiles').select('id, full_name, email').order('full_name', { ascending: true }).limit(1000),
    $supabase.from('event_reminders').select('event_id, lead, scheduled_for, cancelled_at').eq('user_id', userId)
  ])
  if (!userId || !isCurrentAccount(revision, userId)) return

  if (eventsResult.error || profilesResult.error || remindersResult.error) {
    errorMessage.value = 'Não foi possível carregar toda a agenda. Confirme as permissões da sua sessão e tente novamente.'
  }
  events.value = ((eventsResult.data || []) as ChurchEvent[]).reverse()
  profiles.value = (profilesResult.data || []) as ProfileOption[]
  reminders.value = (remindersResult.data || []) as ReminderRow[]
  loading.value = false
}

async function saveOwnReminders(eventId: string, startsAt: string, revision: number, userId: string) {
  const { $supabase } = useNuxtApp()
  if (!$supabase || !isCurrentAccount(revision, userId)) return { error: new Error('Sessão indisponível') }

  const leads = selectedReminderLeads()
  if (leads.length) {
    const saveResult = await $supabase.from('event_reminders').upsert(leads.map(lead => ({
      event_id: eventId, user_id: userId, lead, scheduled_for: reminderSchedule(startsAt, lead), cancelled_at: null
    })), { onConflict: 'event_id,user_id,lead' })
    if (!isCurrentAccount(revision, userId)) return { error: null }
    if (saveResult.error) return saveResult
  }
  let remove = $supabase.from('event_reminders').delete().eq('event_id', eventId).eq('user_id', userId)
  if (leads.length) remove = remove.not('lead', 'in', `(${leads.join(',')})`)
  return remove
}

function validate(state: typeof form) {
  const startsAt = Date.parse(state.startsAt)
  return formErrors({
    title: state.title.trim() ? undefined : 'Informe o título.',
    responsibleId: state.responsibleId ? undefined : 'Escolha o responsável.',
    startsAt: Number.isNaN(startsAt) ? 'Informe a data e o horário de início.' : undefined,
    endsAt: state.endsAt && !(Date.parse(state.endsAt) >= startsAt) ? 'O término não pode acontecer antes do início.' : undefined
  })
}

async function saveEvent() {
  if (!auth.profile) return
  const startsAt = new Date(form.startsAt)
  const endsAt = form.endsAt ? new Date(form.endsAt) : null
  if (selectedReminderLeads().some(lead => Date.parse(reminderSchedule(startsAt.toISOString(), lead)) <= Date.now())) {
    errorMessage.value = 'Um dos horários de aviso já passou. Escolha um intervalo menor ou desmarque essa preferência.'
    return
  }

  const { $supabase } = useNuxtApp()
  if (!$supabase) return
  const userId = auth.profile.id
  const revision = accountRevision
  saving.value = true
  errorMessage.value = ''
  feedback.value = ''
  const payload = {
    title: form.title.trim(),
    kind: form.kind,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt?.toISOString() || null,
    location: form.location.trim() || null,
    description: form.description.trim() || null,
    responsible_id: form.responsibleId,
    public_visibility: form.kind === 'service' && form.publicVisibility && !events.value.find(event => event.id === editingId.value)?.community_id && !events.value.find(event => event.id === editingId.value)?.ministry_id
  }

  const wasEditing = Boolean(editingId.value)
  let eventId = editingId.value
  if (eventId) {
    const { error } = await $supabase.from('events').update(payload).eq('id', eventId)
    if (!isCurrentAccount(revision, userId)) return
    if (error) {
      saving.value = false
      errorMessage.value = 'Não foi possível atualizar o evento.'
      return
    }
  } else {
    const { data, error } = await $supabase.from('events').insert(payload).select('id').single()
    if (!isCurrentAccount(revision, userId)) return
    if (error || !data) {
      saving.value = false
      errorMessage.value = 'Não foi possível criar o evento.'
      return
    }
    eventId = data.id
  }

  if (!eventId) {
    saving.value = false
    errorMessage.value = 'Não foi possível identificar o evento salvo para configurar os lembretes.'
    return
  }
  editingId.value = eventId
  const remindersResult = await saveOwnReminders(eventId, startsAt.toISOString(), revision, userId)
  if (!isCurrentAccount(revision, userId)) return
  saving.value = false
  if (remindersResult.error) {
    await loadAgenda()
    if (!isCurrentAccount(revision, userId)) return
    errorMessage.value = 'O evento foi salvo, mas suas preferências de aviso não puderam ser atualizadas.'
    return
  }

  editorOpen.value = false
  feedback.value = wasEditing ? 'Evento atualizado na agenda.' : 'Evento criado na agenda.'
  await loadAgenda()
}

async function cancelEvent(event: ChurchEvent) {
  const userId = auth.profile?.id
  const revision = accountRevision
  const { $supabase } = useNuxtApp()
  if (!$supabase || !userId) return
  saving.value = true
  errorMessage.value = ''
  feedback.value = ''
  const { error } = await $supabase.from('events').update({ cancelled_at: new Date().toISOString() }).eq('id', event.id).is('cancelled_at', null)
  if (!isCurrentAccount(revision, userId)) return
  saving.value = false
  if (error) {
    errorMessage.value = 'Não foi possível cancelar este evento.'
    return
  }
  feedback.value = 'Evento cancelado. O registro foi mantido na agenda administrativa.'
  eventToCancel.value = null
  await loadAgenda()
}

onMounted(loadAgenda)
useCreateFromQuery(openCreate)
</script>

<template>
  <div>
    <BrandLoadingStatus
      v-if="saving"
      label="Salvando agenda…"
    />
    <PageIntro
      title="Agenda e eventos"
      description="Publique encontros na agenda dos membros e escolha quais cultos também aparecem aos visitantes."
      icon="i-lucide-calendar-cog"
    />

    <AppNotice
      id="agenda"
      title="Preferências de aviso da sua conta"
      description="Os eventos aparecem na agenda dos membros. Cultos marcados como públicos também aparecem para visitantes. As preferências de aviso abaixo pertencem apenas à sua conta; adicione o evento ao seu calendário para receber um alerta."
    />

    <UAlert
      v-if="errorMessage || feedback"
      class="mt-5"
      :color="errorMessage ? 'error' : 'success'"
      variant="subtle"
      :title="errorMessage ? 'Não foi possível concluir' : 'Agenda atualizada'"
      :description="errorMessage || feedback"
      close
      @update:open="errorMessage = ''; feedback = ''"
    />

    <section class="essencial-kpis mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
      <UCard :ui="{ body: 'p-3 sm:p-6' }">
        <UIcon
          name="i-lucide-calendar-days"
          class="size-4 text-primary sm:size-6"
        />
        <p class="mt-2 text-xl font-bold sm:mt-4 sm:text-3xl">
          {{ loading ? '—' : activeEvents.length }}
        </p>
        <p class="mt-1 text-xs text-muted sm:text-sm">
          Eventos ativos
        </p>
      </UCard>
      <UCard :ui="{ body: 'p-3 sm:p-6' }">
        <UIcon
          name="i-lucide-calendar-clock"
          class="size-4 text-primary sm:size-6"
        />
        <p class="mt-2 text-xl font-bold sm:mt-4 sm:text-3xl">
          {{ loading ? '—' : upcomingEvents.length }}
        </p>
        <p class="mt-1 text-xs text-muted sm:text-sm">
          Próximos eventos
        </p>
      </UCard>
      <UCard :ui="{ body: 'p-3 sm:p-6' }">
        <UIcon
          name="i-lucide-bell-ring"
          class="size-4 text-primary sm:size-6"
        />
        <p class="mt-2 text-xl font-bold sm:mt-4 sm:text-3xl">
          {{ loading ? '—' : activeReminders.length }}
        </p>
        <p class="mt-1 text-xs text-muted sm:text-sm">
          Preferências de aviso salvas
        </p>
      </UCard>
    </section>

    <section
      class="mt-8"
      aria-labelledby="events-title"
    >
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Programação
          </p>
          <h2
            id="events-title"
            class="mt-1 text-lg font-bold sm:text-2xl"
          >
            Eventos da comunidade
          </h2>
        </div>
        <div class="flex w-full flex-wrap justify-end gap-2 sm:w-auto">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-refresh-cw"
            label="Atualizar"
            :loading="loading"
            @click="loadAgenda"
          />
          <UButton
            icon="i-lucide-plus"
            label="Novo evento"
            @click="openCreate"
          />
        </div>
      </div>

      <UCheckbox
        v-model="showCancelled"
        class="mt-4"
        label="Mostrar eventos cancelados"
      />

      <div
        v-if="loading"
        class="mt-5 grid gap-4 lg:grid-cols-2"
      >
        <USkeleton
          v-for="index in 4"
          :key="index"
          class="h-64 rounded-xl"
        />
      </div>
      <div
        v-else-if="visibleEvents.length"
        class="essencial-table mt-5 grid gap-4 lg:grid-cols-2 [--columns:minmax(0,1.4fr)_9rem_minmax(0,1.6fr)_minmax(0,1.2fr)_16rem]"
      >
        <ListHead :columns="['Evento', 'Situação', 'Data', 'Local e responsável', '']" />
        <UCard
          v-for="event in visibleEvents"
          :key="event.id"
          :class="event.cancelled_at ? 'opacity-70' : ''"
        >
          <div class="flex flex-wrap items-center gap-2 essencial:xl:col-start-2 essencial:xl:row-span-2">
            <UBadge
              color="neutral"
              variant="subtle"
              :label="kindLabels[event.kind]"
            />
            <UBadge
              v-if="event.cancelled_at"
              color="error"
              variant="subtle"
              label="Cancelado"
            />
            <UBadge
              v-else
              color="primary"
              variant="subtle"
              label="Ativo"
            />
          </div>
          <h3 class="mt-4 text-lg font-semibold essencial:xl:col-start-1 essencial:xl:row-start-1">
            {{ event.title }}
          </h3>
          <p class="mt-2 flex items-start gap-2 text-sm leading-6 text-muted essencial:xl:col-start-3 essencial:xl:row-span-2 essencial:xl:row-start-1">
            <UIcon
              name="i-lucide-calendar-clock"
              class="mt-0.5 size-4 shrink-0"
            />
            <span>{{ formatDate(event.starts_at) }}<template v-if="event.ends_at"> até {{ formatDate(event.ends_at) }}</template></span>
          </p>
          <p
            v-if="event.location"
            class="mt-2 flex items-start gap-2 text-sm leading-6 text-muted essencial:xl:col-start-4 essencial:xl:row-start-1"
          >
            <UIcon
              name="i-lucide-map-pin"
              class="mt-0.5 size-4 shrink-0"
            />
            <span>{{ event.location }}</span>
          </p>
          <p class="mt-2 flex items-start gap-2 text-sm leading-6 text-muted essencial:xl:col-start-4 essencial:xl:row-start-2">
            <UIcon
              name="i-lucide-user-round"
              class="mt-0.5 size-4 shrink-0"
            />
            <span>Responsável: {{ responsibleById.get(event.responsible_id)?.full_name || 'Não disponível' }}</span>
          </p>
          <p
            v-if="event.description"
            class="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-6 text-muted essencial:xl:col-start-1 essencial:xl:row-start-2 essencial:xl:line-clamp-1"
          >
            {{ event.description }}
          </p>
          <div
            v-if="remindersByEvent.get(event.id)?.length"
            class="mt-4 flex flex-wrap gap-2 essencial:xl:col-span-full essencial:xl:row-start-3"
          >
            <UBadge
              v-for="reminder in remindersByEvent.get(event.id)"
              :key="reminder.lead"
              color="neutral"
              variant="subtle"
              :label="`Preferência: ${reminderLabels[reminder.lead]}`"
            />
          </div>
          <template #footer>
            <div class="flex flex-wrap items-center justify-between gap-3 essencial:xl:contents">
              <p class="text-xs text-muted essencial:xl:hidden">
                Criado em {{ formatDate(event.created_at) }}
              </p>
              <div
                v-if="!event.cancelled_at"
                class="ml-auto flex flex-wrap justify-end gap-2 essencial:xl:col-start-5 essencial:xl:row-span-2 essencial:xl:row-start-1"
              >
                <UButton
                  size="sm"
                  color="neutral"
                  variant="outline"
                  icon="i-lucide-calendar-plus"
                  label="Calendário"
                  @click="downloadEventCalendar(event, remindersByEvent.get(event.id)?.[0]?.lead || 'day')"
                />
                <UButton
                  size="sm"
                  color="neutral"
                  variant="outline"
                  icon="i-lucide-pencil"
                  label="Editar"
                  @click="editEvent(event)"
                />
                <UButton
                  size="sm"
                  color="error"
                  variant="outline"
                  icon="i-lucide-ban"
                  label="Cancelar"
                  :loading="saving"
                  @click="eventToCancel = event"
                />
              </div>
            </div>
          </template>
        </UCard>
      </div>
      <UCard
        v-else
        class="mt-5"
      >
        <div class="py-8 text-center">
          <UIcon
            name="i-lucide-calendar-plus"
            class="mx-auto size-10 text-muted"
          />
          <h3 class="mt-3 font-semibold">
            Nenhum evento encontrado
          </h3>
          <p class="mt-1 text-sm text-muted">
            Crie o primeiro evento da programação da CEDA.
          </p>
          <UButton
            class="mt-5"
            label="Criar evento"
            @click="openCreate"
          />
        </div>
      </UCard>
    </section>

    <UModal
      v-model:open="editorOpen"
      :ui="{ content: 'left-0 top-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[calc(100dvh-4rem)] sm:w-[calc(100vw-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl', header: 'pr-14 pt-[max(1rem,env(safe-area-inset-top))]', close: 'top-[max(1rem,env(safe-area-inset-top))]', body: 'overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]' }"
      :title="editingId ? 'Editar evento' : 'Novo evento'"
      description="Publique os detalhes do encontro. As preferências de aviso pertencem somente à sua conta."
    >
      <template #body>
        <UForm
          :state="form"
          :validate="validate"
          class="grid gap-4"
          @submit="saveEvent"
        >
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Tipo"
              required
            >
              <USelect
                v-model="form.kind"
                :items="kindItems"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Responsável"
              name="responsibleId"
              required
            >
              <USelect
                v-model="form.responsibleId"
                :items="responsibleItems"
                class="w-full"
              />
            </UFormField>
          </div>
          <UFormField
            label="Título"
            name="title"
            required
          >
            <UInput
              v-model="form.title"
              class="w-full"
              placeholder="Ex.: Culto de celebração"
            />
          </UFormField>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Início"
              name="startsAt"
              required
            >
              <UInput
                v-model="form.startsAt"
                type="datetime-local"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Término"
              name="endsAt"
            >
              <UInput
                v-model="form.endsAt"
                type="datetime-local"
                class="w-full"
              />
            </UFormField>
          </div>
          <UFormField label="Local">
            <UInput
              v-model="form.location"
              class="w-full"
              placeholder="Ex.: Sede CEDA"
            />
          </UFormField>
          <UFormField label="Descrição">
            <UTextarea
              v-model="form.description"
              :rows="5"
              class="w-full"
              placeholder="Informações importantes para a comunidade."
            />
          </UFormField>
          <UFormField
            v-if="form.kind === 'service' && !events.find(event => event.id === editingId)?.community_id && !events.find(event => event.id === editingId)?.ministry_id"
            label="Visibilidade para visitantes"
            description="Título, data, local e descrição aparecerão na página inicial e nos horários públicos. Os dados do responsável não serão exibidos."
          >
            <USwitch
              v-model="form.publicVisibility"
              label="Mostrar este culto aos visitantes"
            />
          </UFormField>
          <fieldset class="rounded-xl border border-default p-4">
            <legend class="px-1 text-sm font-semibold">
              Minhas preferências de aviso
            </legend>
            <p class="text-sm text-muted">
              Elas serão salvas na sua conta. Para receber um alerta, adicione o evento ao seu calendário após salvar. Este app ainda não envia lembretes por push.
            </p>
            <div class="mt-3 grid gap-2 sm:grid-cols-3">
              <UCheckbox
                v-model="form.remindWeek"
                label="1 semana antes"
              />
              <UCheckbox
                v-model="form.remindDay"
                label="1 dia antes"
              />
              <UCheckbox
                v-model="form.remindHour"
                label="1 hora antes"
              />
            </div>
          </fieldset>
          <div class="flex flex-wrap justify-end gap-2 pt-2">
            <UButton
              type="button"
              color="neutral"
              variant="outline"
              label="Cancelar"
              @click="editorOpen = false"
            />
            <UButton
              type="submit"
              :loading="saving"
              :label="editingId ? 'Salvar alterações' : 'Criar evento'"
            />
          </div>
        </UForm>
      </template>
    </UModal>
    <UModal
      v-model:open="cancelOpen"
      title="Cancelar este encontro?"
      description="Ele deixará de aparecer na agenda dos membros e, se for público, nas páginas para visitantes. O registro será mantido na gestão."
      :dismissible="!saving"
      :close="{ disabled: saving }"
    >
      <template #body>
        <div
          v-if="eventToCancel"
          class="space-y-2"
        >
          <p class="font-semibold">
            {{ eventToCancel.title }}
          </p><p class="text-sm text-muted">
            {{ formatDate(eventToCancel.starts_at) }}
          </p>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full flex-wrap justify-end gap-3">
          <UButton
            color="neutral"
            variant="outline"
            label="Manter encontro"
            :disabled="saving"
            @click="eventToCancel = null"
          />
          <UButton
            color="error"
            label="Confirmar cancelamento"
            :loading="saving"
            @click="eventToCancel && cancelEvent(eventToCancel)"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
