<script setup lang="ts">
import { authErrorMessage, validatePasswordChange } from '~/utils/authFlow'

const form = reactive({ password: '', confirmation: '' })
const errors = ref<{ password?: string, confirmation?: string }>({})
const saving = ref(false)
const status = ref('')

async function save() {
  const { $supabase } = useNuxtApp()
  errors.value = validatePasswordChange(form.password, form.confirmation)
  if (!$supabase || saving.value || Object.keys(errors.value).length) return
  saving.value = true
  const { error } = await $supabase.auth.updateUser({ password: form.password })
  saving.value = false
  status.value = error ? authErrorMessage(error, 'password') : 'Senha atualizada.'
  if (!error) Object.assign(form, { password: '', confirmation: '' })
}
</script>

<template>
  <UCard class="max-w-2xl">
    <h2 class="font-semibold">
      Trocar senha
    </h2>
    <UForm
      :state="form"
      class="mt-4 space-y-4"
      novalidate
      @submit="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField
          label="Nova senha"
          :error="errors.password"
        >
          <UInput
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="Confirmar nova senha"
          :error="errors.confirmation"
        >
          <UInput
            v-model="form.confirmation"
            type="password"
            autocomplete="new-password"
            class="w-full"
          />
        </UFormField>
      </div>
      <UButton
        type="submit"
        variant="outline"
        color="neutral"
        label="Salvar nova senha"
        :loading="saving"
      />
      <UAlert
        v-if="status"
        color="neutral"
        variant="subtle"
        :description="status"
      />
    </UForm>
  </UCard>
</template>
