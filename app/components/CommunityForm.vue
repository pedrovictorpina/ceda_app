<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ group?: { id: string, name: string, description: string | null } }>()
const emit = defineEmits<{ saved: [] }>()
const auth = useAuthStore()
const toast = useToast()
const form = reactive({ name: '', description: '' })
const saving = ref(false)
const errorMessage = ref('')

watch(open, () => {
  Object.assign(form, { name: props.group?.name || '', description: props.group?.description || '' })
  errorMessage.value = ''
})

async function save() {
  const values = { name: form.name.trim(), description: form.description.trim() || null }
  saving.value = true
  errorMessage.value = ''
  try {
    const { $supabase } = useNuxtApp()
    if (!$supabase || !auth.profile) throw new Error('session')
    const { error } = await (props.group
      ? $supabase.from('communities').update(values).eq('id', props.group.id).select('id').single()
      : $supabase.from('communities').insert({ ...values, created_by: auth.profile.id }))
    if (error) throw error
    open.value = false
    toast.add({ title: 'Grupo salvo', color: 'success' })
    emit('saved')
  } catch {
    errorMessage.value = 'Não foi possível salvar o grupo. Tente novamente.'
  } finally { saving.value = false }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="group ? 'Editar grupo' : 'Novo grupo ou ministério'"
    description="Todos os membros veem estes dados."
    :dismissible="!saving"
  >
    <template #body>
      <UForm
        id="community-form"
        :state="form"
        :validate="state => formErrors({ name: state.name.trim() ? undefined : 'Informe o nome do grupo.' })"
        class="space-y-4"
        novalidate
        @submit="save"
      >
        <UAlert
          v-if="errorMessage"
          color="error"
          :description="errorMessage"
        />
        <UFormField
          label="Nome"
          name="name"
          required
        >
          <UInput
            v-model="form.name"
            class="w-full"
            :maxlength="120"
          />
        </UFormField>
        <UFormField label="Descrição e liderança">
          <UTextarea
            v-model="form.description"
            class="w-full"
            :rows="4"
            :maxlength="1000"
            placeholder="O que a equipe faz e quem lidera"
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <UButton
        type="submit"
        form="community-form"
        label="Salvar"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
