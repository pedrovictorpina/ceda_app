<script setup lang="ts">
import { accountApi, accountApiError } from '~/utils/accountApi'
import { authErrorMessage, validateAuthEmail } from '~/utils/authFlow'

const auth = useAuthStore()
const form = reactive({ email: '', password: '' })
const saving = ref(false)
const status = ref('')

async function save() {
  const email = form.email.trim().toLowerCase()
  const { $supabase } = useNuxtApp()
  if (saving.value || !$supabase) return
  status.value = ''
  saving.value = true
  try {
    const { changed } = await accountApi<{ changed: boolean }>('/api/account/email', { email, password: form.password })
    if (changed) {
      if (auth.profile) auth.profile.email = email
      status.value = 'E-mail atualizado. Use o novo endereço no próximo acesso.'
    } else {
      const { error } = await $supabase.auth.updateUser({ email }, { emailRedirectTo: `${window.location.origin}/perfil` })
      status.value = error ? authErrorMessage(error, 'recovery') : `Enviamos um link para ${email}. A troca vale depois da confirmação. Se chegar uma mensagem também no e-mail atual, confirme nas duas.`
      if (error) return
    }
    Object.assign(form, { email: '', password: '' })
  } catch (error) {
    status.value = accountApiError(error, 'Não foi possível trocar o e-mail. Confira a conexão e tente novamente.')
  } finally { saving.value = false }
}
</script>

<template>
  <UCard class="max-w-2xl">
    <h2 class="font-semibold">
      Trocar e-mail
    </h2>
    <p class="mt-1 break-all text-sm text-muted">
      Você entra com {{ auth.profile?.email }}.
    </p>
    <UForm
      :state="form"
      :validate="state => formErrors({ email: validateAuthEmail(state.email), password: state.password ? undefined : 'Informe sua senha atual.' })"
      class="mt-4 space-y-4"
      novalidate
      @submit="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField
          label="Novo e-mail"
          name="email"
        >
          <UInput
            v-model="form.email"
            type="email"
            autocomplete="email"
            autocapitalize="off"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="Senha atual"
          name="password"
        >
          <UInput
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            class="w-full"
          />
        </UFormField>
      </div>
      <UButton
        type="submit"
        variant="outline"
        color="neutral"
        label="Salvar novo e-mail"
        :loading="saving"
      />
      <UAlert
        v-if="status"
        color="neutral"
        variant="subtle"
        :description="status"
        close
        @update:open="status = ''"
      />
    </UForm>
  </UCard>
</template>
