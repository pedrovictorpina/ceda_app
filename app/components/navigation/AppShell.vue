<script setup lang="ts">
import { canManageChurch, canOperateStore, canTeachChildren, hasRole } from '~/utils/authorization'
import { bottomNavProfile, buildSearchIndex, findActiveItem, isAdministrationPath, pickBottomNavItems, searchNavigation, type SearchableEntry } from '~/utils/navigation'
import type { NavigationItem } from '~/types/domain'
import type { MenuGroup } from './AppMenuSheet.vue'

const appearance = useCedaAppearance()

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()
const { visibleMemberItems, visibleAdministratorItems, visibleSections } = useAppNavigation()
const { recent, ensureLoaded, remember } = useRecentNavigation()
const sidebarCollapsed = ref(false)
const menuOpen = ref(false)
const signingOut = ref(false)
const desktopSearch = ref('')

// Páginas de conta ficam no cabeçalho, mas continuam encontráveis pela busca do menu.
const accountEntries: SearchableEntry[] = [
  { label: 'Perfil', icon: 'i-lucide-user-round', to: '/perfil', keywords: ['conta', 'dados'] },
  { label: 'Notificações', icon: 'i-lucide-bell', to: '/notificacoes', keywords: ['avisos', 'alertas'] },
  { label: 'Política de Privacidade', icon: 'i-lucide-file-lock-2', to: '/privacidade', keywords: ['LGPD', 'dados'] }
]

const canUseAdminView = computed(() => canManageChurch(auth.profile))
const isAdminView = computed(() => canUseAdminView.value && isAdministrationPath(route.path))
const roleLabel = computed(() => {
  if (hasRole(auth.profile, 'administrator')) return 'Administrador'
  if (hasRole(auth.profile, 'pastor')) return 'Pastor'
  if (hasRole(auth.profile, 'cashier')) return 'Caixa e balcão'
  if (hasRole(auth.profile, 'teacher')) return 'Professor(a)'
  return 'Membro'
})
const activeItems = computed(() => isAdminView.value ? visibleAdministratorItems.value : visibleMemberItems.value)
const activeItem = computed(() => findActiveItem(activeItems.value, route.path))

const bottomItems = computed(() => pickBottomNavItems(activeItems.value, bottomNavProfile({
  isAdminView: isAdminView.value,
  canOperateStore: canOperateStore(auth.profile),
  caresForChildren: Boolean(auth.profile?.hasChildren) || canTeachChildren(auth.profile)
})))

const groupDefinitions = computed<Array<{ id: NonNullable<NavigationItem['group']>, label: string }>>(() => isAdminView.value
  ? [
      { id: 'main', label: 'Painel' },
      { id: 'administration', label: 'Gestão da igreja' },
      { id: 'operations', label: 'Operação' }
    ]
  : [
      { id: 'main', label: 'Principal' },
      { id: 'community', label: 'Comunidade' },
      { id: 'church', label: 'Igreja' },
      { id: 'operations', label: 'Operação' },
      { id: 'more', label: 'Mais' }
    ])

function groupItems(items: NavigationItem[]): MenuGroup[] {
  return groupDefinitions.value
    .map(group => ({ ...group, items: items.filter(item => item.group === group.id) }))
    .filter(group => group.items.length)
}

const sidebarGroups = computed(() => groupItems(activeItems.value))
// O menu em tela cheia reúne todos os destinos, inclusive os da barra inferior.
const mobileMenuGroups = computed<MenuGroup[]>(() => [
  ...groupItems(activeItems.value.filter(item => !item.webOnly)),
  { id: 'account', label: 'Sua conta', items: accountEntries }
])
const searchIndex = computed(() => [
  ...buildSearchIndex(activeItems.value.filter(item => !item.webOnly), visibleSections.value),
  ...accountEntries
])
const recentEntries = computed(() => recent.value.flatMap((to) => {
  if (to === route.path) return []
  const entry = searchIndex.value.find(candidate => candidate.to === to)
  return entry ? [entry] : []
}))
const desktopResults = computed(() => searchNavigation(searchIndex.value, desktopSearch.value))

const sidebarMenu = computed(() => sidebarGroups.value.map(group => [
  { type: 'label' as const, label: group.label },
  ...group.items.map(item => ({ ...item, 'active': item === activeItem.value, 'aria-label': item.label }))
]))

async function openMenu() {
  ensureLoaded()
  menuOpen.value = true
}

async function signOut() {
  if (signingOut.value) return
  signingOut.value = true
  try {
    await auth.signOut()
  } catch {
    toast.add({ title: 'Não foi possível sair', description: 'Sua conta continua conectada. Verifique a conexão e tente sair novamente.', color: 'error', icon: 'i-lucide-wifi-off' })
    return
  } finally {
    signingOut.value = false
  }
  menuOpen.value = false
  await navigateTo('/entrar')
}

async function changeView(view: 'member' | 'administrator') {
  if (view === 'administrator' && !canUseAdminView.value) return
  await navigateTo(view === 'administrator' ? '/admin' : '/inicio')
}

watch(() => route.path, (path) => {
  desktopSearch.value = ''
  if (searchIndex.value.some(entry => entry.to === path)) remember(path)
}, { immediate: true })
</script>

<template>
  <div class="app-canvas min-h-screen text-default">
    <ULink
      to="#conteudo-principal"
      class="fixed left-4 top-2 z-50 -translate-y-20 rounded-xl bg-default p-3 font-semibold focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-primary"
    >Pular para o conteúdo</ULink>
    <header class="glass-material app-mast fixed inset-x-0 top-0 z-40 flex items-center gap-1 px-3">
      <GlassLens />
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <UButton
          class="hidden md:inline-flex"
          color="neutral"
          variant="ghost"
          :icon="sidebarCollapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
          aria-label="Alternar barra lateral"
          @click="sidebarCollapsed = !sidebarCollapsed"
        />
        <BrandLogo to="/inicio" />
        <UBadge
          class="hidden shrink-0 sm:inline-flex"
          color="neutral"
          variant="subtle"
        >
          {{ roleLabel }}
        </UBadge>
      </div>
      <div class="flex items-center gap-1 sm:gap-2">
        <USwitch
          v-if="canUseAdminView"
          :model-value="isAdminView"
          :aria-label="isAdminView ? 'Visão administrador' : 'Visão membro'"
          :title="isAdminView ? 'Visão administrador' : 'Visão membro'"
          @update:model-value="changeView($event ? 'administrator' : 'member')"
        />
        <NavigationAppNotificationsButton />
        <GlassAppearance />
        <UColorModeButton />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-circle-user-round"
          class="hidden md:inline-flex"
          :aria-label="`Perfil de ${auth.profile?.name || 'membro'}`"
          title="Perfil"
          to="/perfil"
        />
      </div>
    </header>

    <aside
      class="app-rail glass-material fixed z-30 hidden flex-col rounded-3xl p-3 transition-[width] md:flex"
      :class="sidebarCollapsed ? 'w-20' : 'w-68'"
    >
      <!-- Itens dependem do papel carregado no navegador: renderizar só no cliente evita hidratação com links trocados. -->
      <ClientOnly>
        <UButton
          v-if="sidebarCollapsed"
          class="mb-3"
          color="neutral"
          variant="ghost"
          icon="i-lucide-search"
          aria-label="Expandir barra e buscar no menu"
          @click="sidebarCollapsed = false"
        />
        <UInput
          v-else
          v-model="desktopSearch"
          class="mb-3 w-full"
          icon="i-lucide-search"
          placeholder="Buscar no menu"
          aria-label="Buscar páginas e tarefas no menu"
        />
        <nav
          v-if="desktopSearch.trim()"
          aria-label="Resultados da busca no menu"
          class="sidebar-scroll-left flex-1 overflow-y-auto"
        >
          <p
            class="sr-only"
            role="status"
          >
            {{ desktopResults.length }} resultados encontrados
          </p>
          <ULink
            v-for="entry in desktopResults"
            :key="entry.to"
            :to="entry.to"
            class="focus-ring flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-elevated"
          >
            <UIcon
              :name="entry.icon"
              class="size-5 shrink-0 text-primary"
            />
            <span>{{ entry.label }}</span>
          </ULink>
          <p
            v-if="!desktopResults.length"
            class="p-3 text-sm text-muted"
          >
            Nenhuma página encontrada. Tente outra palavra.
          </p>
        </nav>
        <UNavigationMenu
          v-else
          :items="sidebarMenu"
          orientation="vertical"
          :collapsed="sidebarCollapsed"
          tooltip
          aria-label="Navegação principal"
          class="sidebar-scroll-left flex-1 overflow-y-auto"
          :ui="{ link: 'min-h-11', linkLeadingIcon: 'size-5' }"
        />
        <template #fallback>
          <div class="flex-1" />
        </template>
      </ClientOnly>
      <div class="mt-3 border-t border-default pt-3">
        <UButton
          color="neutral"
          variant="ghost"
          block
          icon="i-lucide-log-out"
          :label="sidebarCollapsed ? undefined : 'Sair'"
          aria-label="Sair da conta"
          :loading="signingOut"
          :title="sidebarCollapsed ? 'Sair' : undefined"
          @click="signOut"
        />
      </div>
    </aside>

    <main
      id="conteudo-principal"
      tabindex="-1"
      class="app-content min-h-screen px-4 transition-[margin] md:px-8"
      :class="sidebarCollapsed ? 'md:ml-20' : 'md:ml-68'"
    >
      <div class="mx-auto max-w-6xl">
        <ClientOnly>
          <NavigationAppSectionTabs />
        </ClientOnly>
        <slot />
      </div>
    </main>

    <ClientOnly>
      <NavigationAppBottomNav
        :items="bottomItems"
        :active-to="activeItem?.to"
        :menu-open="menuOpen"
        @open-menu="openMenu"
      />
      <template #fallback>
        <div
          class="fixed z-40 h-16 md:hidden"
          :class="appearance === 'classic' ? 'safe-bottom inset-x-0 bottom-0 border-t border-default bg-default' : 'glass-material app-dock rounded-full'"
          aria-hidden="true"
        />
      </template>
    </ClientOnly>

    <NavigationAppMenuSheet
      v-model:open="menuOpen"
      :groups="mobileMenuGroups"
      :search-index="searchIndex"
      :recent="recentEntries"
      :active-to="activeItem?.to || route.path"
      :can-use-admin-view="canUseAdminView"
      :is-admin-view="isAdminView"
      @change-view="changeView(isAdminView ? 'member' : 'administrator')"
      @sign-out="signOut"
    />
  </div>
</template>
