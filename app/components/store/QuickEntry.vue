<script setup lang="ts">
import type { StoreProduct } from '~/utils/storeCart'
import { parseStoreQuickEntry, parseStoreQuickRemoval, quickEntryNameKey, quickEntryUnitCents } from '~/utils/storeQuickEntry'
import type { QuickEntry } from '~/utils/storeQuickEntry'

const props = defineProps<{
  dayId: string
  products: (StoreProduct & { active: boolean })[]
  selected: string[]
  preparing: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ saved: [], busy: [value: boolean] }>()
const { $supabase } = useNuxtApp()
const phrase = ref('')
const draft = ref<QuickEntry | null>(null)
const basis = ref<'unit' | 'total'>()
const requestId = ref('')
const photo = ref<File>()
const photoOpen = ref(false)
const photoKey = ref(0)
const attemptedPhotoPath = ref<string>()
const busy = ref(false)
const message = ref('')
const removeConfirm = ref(false)
const removalId = ref<string>()
const removalProducts = computed(() => props.products
  .filter(item => props.selected.includes(item.id))
  .map(item => ({ label: item.name, value: item.id })))
const removalProduct = computed(() => props.products.find(item => item.id === removalId.value && props.selected.includes(item.id)))
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const matches = computed(() => draft.value ? props.products.filter(product => quickEntryNameKey(product.name) === quickEntryNameKey(draft.value!.name)) : [])
const product = computed(() => matches.value.length === 1 ? matches.value[0] : undefined)
const unitCents = computed(() => draft.value ? quickEntryUnitCents(draft.value, basis.value ?? draft.value.basis) : null)
const chosen = computed(() => !!product.value && props.selected.includes(product.value.id))
const needsCatalogChoice = computed(() => !!product.value && (product.value.stock_available !== draft.value?.quantity || Math.round(Number(product.value.sale_price) * 100) !== unitCents.value))
const canSave = computed(() => !!draft.value && unitCents.value !== null && matches.value.length < 2 && (!product.value || (product.value.active && product.value.stock_available > 0)))
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

function clearDraft() {
  draft.value = null
  basis.value = undefined
  photo.value = undefined
  photoOpen.value = false
  photoKey.value++
  attemptedPhotoPath.value = undefined
  removeConfirm.value = false
}

function review() {
  clearDraft()
  message.value = ''
  removalId.value = undefined
  const removalName = parseStoreQuickRemoval(phrase.value)
  if (removalName) {
    const matches = removalProducts.value.filter(item => quickEntryNameKey(item.label) === removalName)
    if (matches.length === 1) removalId.value = matches[0]?.value
    else message.value = 'Não encontrei um único produto com esse nome na seleção. Escolha o item na lista.'
    return
  }
  draft.value = parseStoreQuickEntry(phrase.value)
  if (!draft.value) {
    message.value = 'Diga a quantidade, o produto e o preço. Ex.: dez pães grandes a dez reais cada.'
    return
  }
  requestId.value = crypto.randomUUID()
}

async function addProduct() {
  const entry = draft.value
  const existing = product.value
  if (!$supabase || !entry || busy.value || props.disabled || !canSave.value || chosen.value) return
  busy.value = true
  emit('busy', true)
  message.value = ''
  try {
    if (existing) {
      const { error } = await $supabase.from('store_cash_day_products').insert({ cash_day_id: props.dayId, product_id: existing.id })
      if (error && error.code !== '23505') throw error
    } else {
      let imagePath: string | null = null
      if (photo.value) {
        const file = await shrinkPhoto(photo.value)
        const extension = extensions[file.type]
        if (!extension) throw new Error('Foto inválida')
        imagePath = `${requestId.value}/photo.${extension}`
        const storage = $supabase.storage.from('store-product-images')
        attemptedPhotoPath.value = imagePath
        const { error } = await storage.upload(imagePath, file, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false
        })
        if (error && !(await storage.exists(imagePath)).data) throw error
      }
      const { data, error } = await $supabase.rpc('add_quick_store_product', {
        p_day: props.dayId,
        p_product: requestId.value,
        p_name: entry.name,
        p_qty: entry.quantity,
        p_cents: unitCents.value,
        p_image: imagePath
      })
      // A network failure can occur after commit. Keep the same ID on retry,
      // and do not remove an uploaded file that a committed product may reference.
      if (error || data !== requestId.value) throw error ?? new Error('Resultado não confirmado')
    }
    phrase.value = ''
    clearDraft()
    message.value = 'Produto adicionado à seleção do caixa.'
    emit('saved')
  } catch {
    message.value = 'Não consegui confirmar a alteração. Confira a seleção do caixa antes de tentar novamente.'
  } finally {
    busy.value = false
    emit('busy', false)
  }
}

async function removeProduct(id: string) {
  if (!$supabase || busy.value || props.disabled || !props.selected.includes(id)) return
  busy.value = true
  emit('busy', true)
  message.value = ''
  try {
    if (props.preparing) {
      const { data, error } = await $supabase.from('store_cash_day_products').delete()
        .eq('cash_day_id', props.dayId).eq('product_id', id).select('product_id')
      if (error || data?.length !== 1) throw error ?? new Error('Produto não removido')
    } else {
      const { data, error } = await $supabase.rpc('remove_open_store_cash_product', {
        p_day_id: props.dayId,
        p_product_id: id
      })
      if (error?.code === '23514') {
        message.value = 'Há pedido em andamento com este item. Finalize o atendimento antes de retirá-lo.'
        return
      }
      if (error || data !== true) throw error ?? new Error('Produto não removido')
    }
    removeConfirm.value = false
    removalId.value = undefined
    message.value = 'Produto retirado deste caixa. O estoque, o cadastro e o histórico foram mantidos.'
    clearDraft()
    emit('saved')
  } catch {
    message.value = 'Não consegui confirmar a retirada. Confira a seleção antes de tentar novamente.'
  } finally {
    busy.value = false
    emit('busy', false)
  }
}
</script>

<template>
  <section
    class="grid gap-3 rounded-2xl border border-default bg-elevated/40 p-4"
    aria-label="Balcão rápido"
  >
    <div>
      <h3 class="flex items-center gap-2 font-semibold">
        <UIcon
          name="i-lucide-mic"
          aria-hidden="true"
        />
        Balcão rápido
      </h3>
      <p class="text-sm text-muted">
        Digite ou use o microfone do teclado. A foto é opcional.
      </p>
    </div>
    <UForm
      class="grid gap-2 sm:grid-cols-[1fr_auto]"
      @submit="review"
    >
      <UInput
        v-model="phrase"
        aria-label="Quantidade, produto e preço"
        placeholder="Ex.: dez pães grandes a dez reais cada"
        class="w-full"
        :maxlength="280"
        :disabled="busy || disabled"
        @update:model-value="clearDraft"
      />
      <UButton
        type="submit"
        label="Conferir"
        class="min-h-11 justify-center"
        :disabled="busy || disabled || !phrase.trim()"
      />
    </UForm>
    <div
      v-if="draft"
      class="grid gap-2 rounded-xl border border-default bg-default p-3"
    >
      <p class="font-semibold">
        {{ product?.name ?? draft.name }}
      </p>
      <p
        v-if="unitCents !== null"
        class="text-sm"
      >
        {{ draft.quantity }} un. · {{ money.format(unitCents / 100) }} cada
      </p>
      <template v-if="draft.basis === 'unknown' && !basis">
        <p class="text-sm">
          {{ money.format(draft.cents / 100) }} por unidade ou pelo lote todo?
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton
            label="Por unidade"
            variant="soft"
            class="min-h-11"
            @click="basis = 'unit'"
          />
          <UButton
            label="Pelo lote todo"
            variant="soft"
            class="min-h-11"
            @click="basis = 'total'"
          />
        </div>
      </template>
      <p
        v-else-if="unitCents === null"
        class="text-sm text-error"
      >
        O total não dá um preço inteiro em centavos por unidade. Edite a frase com o preço unitário.
      </p>
      <p
        v-if="matches.length > 1"
        class="text-sm text-warning"
      >
        Encontrei mais de um cadastro com esse nome. Escolha o produto na lista do caixa.
      </p>
      <p
        v-else-if="product"
        class="text-sm text-muted"
      >
        Cadastro existente: {{ product.stock_available }} em estoque · {{ money.format(Number(product.sale_price)) }} cada.
        {{ !product.active ? 'Produto inativo.' : needsCatalogChoice ? 'Preço e estoque não serão alterados.' : '' }}
      </p>
      <p
        v-else
        class="text-sm text-muted"
      >
        Novo cadastro com entrada inicial de estoque.
      </p>
      <template v-if="unitCents !== null && !matches.length">
        <UButton
          v-if="!photoOpen"
          label="Adicionar foto (opcional)"
          icon="i-lucide-camera"
          variant="ghost"
          class="min-h-11 justify-self-start"
          :disabled="busy"
          @click="photoOpen = true"
        />
        <StorePhotoPicker
          v-else-if="!busy && !attemptedPhotoPath"
          :input-key="photoKey"
          @file="photo = $event"
        />
        <p
          v-if="photo"
          class="text-sm text-muted"
        >
          Foto selecionada.
        </p>
      </template>
      <UButton
        v-if="canSave && !chosen"
        :label="needsCatalogChoice ? 'Usar preço e estoque do cadastro' : 'Adicionar ao caixa de hoje'"
        icon="i-lucide-check"
        class="min-h-11 justify-center"
        :loading="busy"
        :disabled="disabled"
        @click="addProduct"
      />
      <p
        v-if="chosen && !removeConfirm"
        class="text-sm text-muted"
      >
        Já está na seleção de hoje.
      </p>
      <UButton
        v-if="chosen && product"
        :label="removeConfirm ? 'Confirmar retirada da seleção' : 'Retirar da seleção'"
        color="neutral"
        variant="outline"
        class="min-h-11 justify-center"
        :disabled="disabled"
        :loading="busy"
        @click="removeConfirm ? removeProduct(product.id) : removeConfirm = true"
      />
    </div>
    <div
      v-if="removalProducts.length"
      class="grid gap-2 border-t border-default pt-3"
    >
      <p class="font-semibold">
        Retirar produto da venda
      </p>
      <USelect
        v-model="removalId"
        :items="removalProducts"
        aria-label="Produto para retirar do caixa"
        placeholder="Escolha um produto"
        class="min-h-11"
        :disabled="busy || disabled"
      />
      <UButton
        v-if="removalProduct"
        :label="`Confirmar retirada de ${removalProduct.name}`"
        color="neutral"
        variant="outline"
        class="min-h-11 justify-center"
        :disabled="disabled"
        :loading="busy"
        @click="removeProduct(removalProduct.id)"
      />
    </div>
    <p
      v-if="message"
      class="text-sm text-muted"
      role="status"
    >
      {{ message }}
    </p>
  </section>
</template>
