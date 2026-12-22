<script setup lang="ts">
const auth = useAuthStore()

const publicLinks = [
  { label: 'Sobre nós', to: '/sobre' },
  { label: 'Horários de culto', to: '/horarios-de-culto' },
  { label: 'Fale conosco', to: '/contato' }
]
</script>

<template>
  <NavigationAppShell v-if="auth.profile">
    <slot />
  </NavigationAppShell>

  <div
    v-else
    class="app-canvas public-canvas min-h-screen text-default"
  >
    <header class="public-mast sticky top-0 z-40">
      <div class="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2">
        <BrandLogo to="/" />
        <div
          class="order-3 flex w-full gap-1 overflow-x-auto pb-1 sm:order-none sm:w-auto sm:flex-1 sm:pb-0"
        >
          <UNavigationMenu
            class="glass-material visitor-links rounded-full"
            :items="publicLinks"
            aria-label="Navegação institucional"
            :ui="{ link: 'min-h-11 whitespace-nowrap' }"
          >
            <template #list-leading>
              <GlassLens />
            </template>
          </UNavigationMenu>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <GlassAppearance />
          <UColorModeButton />
          <UButton
            to="/entrar"
            label="Entrar"
          />
        </div>
      </div>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
