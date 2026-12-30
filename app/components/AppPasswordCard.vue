<script setup lang="ts">
import { authErrorMessage, validatePasswordChange } from '~/utils/authFlow'

const form = reactive({ password: '', confirmation: '' })
const saving = ref(false)
const status = ref('')

async function save() {
  const { $supabase } = useNuxtApp()
  if (!$supabase || saving.value) return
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
      :validate="state => formErrors(validatePasswordChange(state.password, state.confirmation))"
      class="mt-4 space-y-4"
      novalidate
      @submit="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField
          label="Nova senha"
          name="password"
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
          name="confirmation"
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
