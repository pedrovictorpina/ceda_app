<script setup lang="ts">
import { accountApi, accountApiError } from '~/utils/accountApi'
import { validateAuthEmail } from '~/utils/authFlow'
import { phoneError } from '~/utils/cellContact'
import { buildPersonalRegistrationUrl, buildRegistrationInvitationUrl, INVITATION_PRODUCTION_ORIGIN, invitationDescription } from '~/utils/invitations'

const emit = defineEmits<{ created: [] }>()
const toast = useToast()
const temporary = ref(false)
const expiresAt = ref('')
const expiry = computed(() => temporary.value ? new Date(expiresAt.value) : undefined)
const inviteError = computed(() => expiry.value && !(expiry.value.getTime() > Date.now()) ? 'Escolha uma data e um horário no futuro.' : '')
const inviteUrl = computed(() => inviteError.value ? '' : buildRegistrationInvitationUrl('general', expiry.value))
const inviteOpen = ref(false)
const imageOpen = ref(false)
const formOpen = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const access = ref('')
const draft = ref(false)
const form = reactive({ fullName: '', email: '', phone: '' })
const items = [
  { label: 'Cadastrar membro', icon: 'i-lucide-user-round-plus', onSelect: () => openForm() },
  { label: 'Iniciar cadastro e enviar link', icon: 'i-lucide-send', onSelect: () => openForm(true) },
  { label: 'Convidar por link', icon: 'i-lucide-link', onSelect: openInvite }
]

function openForm(asDraft = false) {
  draft.value = asDraft
  Object.assign(form, { fullName: '', email: '', phone: '' })
  access.value = ''
  errorMessage.value = ''
  formOpen.value = true
}

function openInvite() {
  temporary.value = false
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  expiresAt.value = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60 * 1000).toISOString().slice(0, 16)
  inviteOpen.value = true
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: 'Copiado', color: 'success', icon: 'i-lucide-circle-check' })
  } catch {
    toast.add({ title: 'Não foi possível copiar neste aparelho', color: 'error' })
  }
}

async function share(data: ShareData) {
  if (!navigator.share) return copy([data.text, data.url].filter(Boolean).join('\n'))
  await navigator.share(data).catch(() => undefined)
}

function validate(state: typeof form) {
  return formErrors({
    fullName: state.fullName.trim().length < 2 ? 'Informe o nome completo.' : undefined,
    email: !draft.value || state.email.trim() ? validateAuthEmail(state.email) : undefined,
    phone: phoneError(state.phone)
  })
}

async function save() {
  if (saving.value) return
  errorMessage.value = ''
  saving.value = true
  try {
    if (draft.value) {
      const { token } = await accountApi<{ token: string }>('/api/drafts', form)
      access.value = `${form.fullName.trim()}, seu cadastro no app CEDA já foi iniciado. Complete seus dados e crie sua senha:\n${buildPersonalRegistrationUrl(token)}\nO link é pessoal, vale por 7 dias e só funciona uma vez.`
      return
    }
    const { email, password } = await accountApi<{ email: string, password: string }>('/api/admin/members', form)
    access.value = `Seu acesso ao app CEDA:\n${INVITATION_PRODUCTION_ORIGIN}/entrar\nE-mail: ${email}\nSenha provisória: ${password}\nTroque a senha em Perfil depois de entrar.`
    emit('created')
  } catch (error) {
    errorMessage.value = accountApiError(error, 'Não foi possível cadastrar. Confira a conexão e tente novamente.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <UDropdownMenu
      :items="items"
      :content="{ align: 'end' }"
      :ui="{ item: 'min-h-11 items-center' }"
    >
      <UButton
        icon="i-lucide-plus"
        label="Novo membro"
        class="hide-while-typing max-md:fixed max-md:bottom-(--app-action-bottom) max-md:right-[max(1rem,env(safe-area-inset-right))] max-md:z-30 max-md:min-h-14 max-md:rounded-full max-md:px-5 max-md:shadow-xl"
      />
    </UDropdownMenu>

    <UModal
      v-model:open="formOpen"
      :title="draft ? 'Iniciar cadastro' : 'Cadastrar membro'"
      :description="access ? 'Envie agora: esta mensagem não será mostrada de novo.' : draft ? 'Preencha o que souber. A pessoa completa o resto pelo link e já entra aprovada.' : 'A conta já entra aprovada, com uma senha provisória.'"
      :dismissible="!saving && !access"
    >
      <template #body>
        <p
          v-if="access"
          class="whitespace-pre-line break-words rounded-xl bg-elevated p-4 text-sm leading-6"
        >
          {{ access }}
        </p>
        <UForm
          v-else
          id="new-member"
          :state="form"
          :validate="validate"
          class="space-y-4"
          novalidate
          @submit="save"
        >
          <UAlert
            v-if="errorMessage"
            color="error"
            variant="subtle"
            :description="errorMessage"
          />
          <UFormField
            label="Nome completo"
            name="fullName"
            required
          >
            <UInput
              v-model="form.fullName"
              class="w-full"
              :maxlength="120"
            />
          </UFormField>
          <UFormField
            :label="draft ? 'E-mail (opcional)' : 'E-mail'"
            name="email"
            :required="!draft"
          >
            <UInput
              v-model="form.email"
              type="email"
              autocapitalize="off"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Telefone (opcional)"
            name="phone"
          >
            <UInput
              v-model="form.phone"
              type="tel"
              class="w-full"
              :maxlength="30"
            />
          </UFormField>
        </UForm>
      </template>
      <template #footer>
        <div class="flex w-full flex-wrap justify-end gap-2">
          <template v-if="access">
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-copy"
              label="Copiar"
              @click="copy(access)"
            />
            <UButton
              icon="i-lucide-share-2"
              label="Compartilhar"
              @click="share({ text: access })"
            />
          </template>
          <UButton
            v-else
            type="submit"
            form="new-member"
            :label="draft ? 'Gerar link' : 'Cadastrar'"
            :loading="saving"
          />
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="inviteOpen"
      title="Convidar por link"
      description="Quem se cadastrar por ele aparece em Pessoas e só entra depois da aprovação."
    >
      <template #body>
        <div class="space-y-4">
          <URadioGroup
            v-model="temporary"
            legend="Validade do link"
            :items="[{ label: 'Permanente', value: false }, { label: 'Temporário', value: true }]"
            orientation="horizontal"
          />
          <UFormField
            v-if="temporary"
            label="Expira em"
            :error="inviteError"
          >
            <UInput
              v-model="expiresAt"
              type="datetime-local"
              class="w-full"
            />
          </UFormField>
          <UInput
            :model-value="inviteUrl"
            readonly
            aria-label="Link de convite"
            class="w-full"
          />
        </div>
      </template>
      <template #footer>
        <div class="flex w-full flex-wrap justify-end gap-2">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-qr-code"
            :disabled="!inviteUrl"
            label="QR Code"
            @click="inviteOpen = false; imageOpen = true"
          />
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-copy"
            :disabled="!inviteUrl"
            label="Copiar"
            @click="copy(inviteUrl)"
          />
          <UButton
            icon="i-lucide-share-2"
            :disabled="!inviteUrl"
            label="Compartilhar"
            @click="share({ text: invitationDescription('general'), url: inviteUrl })"
          />
        </div>
      </template>
    </UModal>
    <InviteImageExport
      v-model:open="imageOpen"
      :invite-url="inviteUrl"
    />
  </div>
</template>
