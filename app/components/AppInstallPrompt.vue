<script setup lang="ts">
const { available, platform, open, dismissed, promptEvent, hideForever, install } = useAppInstall()
const hiddenForNow = ref(false)
</script>

<template>
  <aside
    v-if="available && platform !== 'other' && !dismissed && !hiddenForNow && !open"
    class="fixed inset-x-3 z-50 mx-auto max-w-lg rounded-2xl border border-default bg-default p-3 shadow-lg"
    style="top: max(0.75rem, env(safe-area-inset-top))"
    aria-label="Instalar aplicativo"
  >
    <p class="text-sm font-semibold">
      Quer instalar o app CEDA?
    </p>
    <p class="mt-1 text-sm text-muted">
      Tenha acesso rápido pela tela inicial do celular.
    </p>
    <div class="mt-2 flex flex-wrap gap-2">
      <UButton
        class="min-h-11"
        label="Sim, mostrar como"
        @click="open = true"
      />
      <UButton
        class="min-h-11"
        color="neutral"
        variant="ghost"
        label="Agora não"
        @click="hiddenForNow = true"
      />
      <UButton
        class="min-h-11"
        color="neutral"
        variant="ghost"
        label="Não exibir mais"
        @click="hideForever"
      />
    </div>
  </aside>
  <UModal
    v-model:open="open"
    title="Instalar o app CEDA"
    description="Adicione o app à tela inicial para encontrá-lo facilmente."
  >
    <template #body>
      <ol
        v-if="platform === 'ios'"
        class="list-decimal space-y-3 pl-5 text-sm leading-6"
      >
        <li>Abra esta página no Safari. Se estiver em outro navegador, copie o endereço e abra no Safari.</li>
        <li>Toque no botão <strong>Compartilhar</strong> (quadrado com uma seta para cima).</li>
        <li>Role as opções e toque em <strong>Adicionar à Tela de Início</strong>.</li>
        <li>Toque em <strong>Adicionar</strong>. O ícone do CEDA aparecerá na tela inicial.</li>
      </ol>
      <div
        v-else-if="platform === 'android'"
        class="space-y-4 text-sm leading-6"
      >
        <p v-if="promptEvent">
          Toque no botão abaixo e confirme a instalação quando o navegador pedir.
        </p>
        <ol class="list-decimal space-y-3 pl-5">
          <li>Se o botão de instalação não aparecer, abra o menu do navegador (⋮).</li>
          <li>Toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong> e confirme.</li>
        </ol>
      </div>
      <p
        v-else
        class="text-sm leading-6"
      >
        Abra o menu do navegador e procure <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>. A opção varia conforme o navegador.
      </p>
    </template>
    <template #footer>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-if="platform === 'android' && promptEvent"
          class="min-h-11"
          label="Instalar app"
          icon="i-lucide-download"
          @click="install"
        />
        <UButton
          class="min-h-11"
          color="neutral"
          variant="outline"
          label="Fechar"
          @click="open = false"
        />
      </div>
    </template>
  </UModal>
</template>
