<script setup lang="ts">
const { platform } = useAppInstall()
const device = ref<'ios' | 'android'>(platform.value === 'android' ? 'android' : 'ios')
const step = ref(0)
const playing = ref(true)
watch(device, () => {
  step.value = 0
})

const ua = navigator.userAgent
const safari = Number(ua.match(/Version\/(\d+)/)?.[1] || 27)
const bar = ua.includes('CriOS') ? 'chrome' : safari >= 27 ? 'menu' : safari === 26 ? 'dots' : 'share'

const sharePath = 'M-3 -2h-3v9h12v-9h-3M0 3v-11M-3 -5l3 -3l3 3'
const dotsPath = 'M-5 0h.01M0 0h.01M5 0h.01'
const addressBar = computed(() => device.value === 'android'
  ? { y: 42, icon: 'M0 -5v.01M0 0v.01M0 5v.01', x: 206 }
  : {
      menu: { y: 298, icon: 'M-6 -4h12M-6 0h12M-6 4h7', x: 38 },
      dots: { y: 298, icon: dotsPath, x: 202 },
      share: { y: 298, icon: sharePath, x: 120 },
      chrome: { y: 42, icon: sharePath, x: 202 }
    }[bar])
const menu = computed(() => device.value === 'android'
  ? { x: 58, y: 28, items: ['Nova guia', 'Favoritos', 'Compartilhar', 'Instalar e criar atalho'], target: 3 }
  : { x: bar === 'menu' ? 26 : 58, y: 150, items: ['Compartilhar', 'Adicionar aos Favoritos', 'Buscar na Página', 'Tamanho do texto'], target: 0 })

const steps = computed(() => {
  const start = { screen: 'page', x: addressBar.value.x, y: addressBar.value.y }
  const menuTap = { screen: 'menu', x: menu.value.x + 144, y: menu.value.y + 18 + menu.value.target * 30 }
  const done = { screen: 'home', x: 0, y: 0, before: 'Pronto! Abra o', label: 'CEDA', after: 'pelo ícone na tela inicial.' }
  if (device.value === 'android') {
    return [
      { ...start, before: 'No Chrome, toque nos', label: 'três pontos', after: 'ao lado do endereço.' },
      { ...menuTap, before: 'Toque em', label: 'Instalar e criar atalho', after: 'ou Adicionar à tela inicial.' },
      { screen: 'confirm', x: 184, y: 228, before: 'Toque em', label: 'Instalar', after: 'e confirme.' },
      done
    ]
  }
  return [
    ...(bar === 'menu' || bar === 'dots'
      ? [
          { ...start, before: 'No Safari, toque no', label: bar === 'menu' ? 'menu da página' : 'botão •••', after: 'ao lado do endereço.' },
          { ...menuTap, before: 'Toque em', label: 'Compartilhar', after: '(quadrado com seta para cima).' }
        ]
      : [{ ...start, before: 'Toque em', label: 'Compartilhar', after: '(quadrado com seta para cima).' }]),
    { screen: 'share', x: 192, y: 271, before: 'Role ou toque em Ver Mais e escolha', label: 'Adicionar à Tela de Início', after: '' },
    { screen: 'confirm', x: 196, y: 186, before: 'Toque em', label: 'Adicionar', after: 'e deixe Abrir como App da Web ligado, se aparecer.' },
    done
  ]
})
const current = computed(() => steps.value[step.value]!)

function select(index: number) {
  step.value = index
  playing.value = false
}
</script>

<template>
  <div>
    <UTabs
      v-model="device"
      :items="[{ label: 'iPhone', value: 'ios' }, { label: 'Android', value: 'android' }]"
      :content="false"
      :ui="{ trigger: 'min-h-11 flex-1' }"
    />
    <div class="mt-4 grid items-center gap-4 sm:grid-cols-2">
      <div class="relative sm:pr-10">
        <svg
          viewBox="0 0 240 340"
          class="install-phone mx-auto block w-full max-w-48 sm:max-w-60"
          :class="{ paused: !playing }"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="install-screen"><rect
              x="14"
              y="8"
              width="212"
              height="324"
              rx="26"
            /></clipPath>
          </defs>
          <rect
            class="frame"
            x="8"
            y="2"
            width="224"
            height="336"
            rx="32"
          />
          <g clip-path="url(#install-screen)">
            <rect
              class="surface"
              width="240"
              height="340"
            />
            <image
              href="/icons/ceda-192.png"
              x="88"
              y="92"
              width="64"
              height="64"
            />
            <path
              class="lines"
              d="M70 176h100M52 194h136M52 210h136M84 226h72"
            />
            <g :transform="`translate(0 ${addressBar.y})`">
              <rect
                class="raised"
                x="22"
                y="-15"
                width="196"
                height="30"
                rx="15"
              />
              <path
                v-if="addressBar.x !== 120"
                class="lines"
                d="M78 0h84"
              />
              <path
                class="icon"
                :d="addressBar.icon"
                :transform="`translate(${addressBar.x} 0)`"
              />
            </g>

            <rect
              class="shade"
              :class="{ on: ['menu', 'share', 'confirm'].includes(current.screen) }"
              width="240"
              height="340"
            />

            <g
              class="screen"
              :class="{ on: current.screen === 'menu' }"
            >
              <g :transform="`translate(${menu.x} ${menu.y})`">
                <rect
                  class="surface"
                  width="156"
                  height="128"
                  rx="14"
                />
                <rect
                  class="target"
                  x="4"
                  :y="4 + menu.target * 30"
                  width="148"
                  height="28"
                  rx="10"
                />
                <text
                  v-for="(item, index) in menu.items"
                  :key="item"
                  x="14"
                  :y="22 + index * 30"
                >{{ item }}</text>
              </g>
            </g>

            <g
              class="screen"
              :class="{ on: current.screen === 'share' }"
            >
              <rect
                class="surface"
                x="14"
                y="120"
                width="212"
                height="230"
                rx="22"
              />
              <image
                href="/icons/ceda-192.png"
                x="28"
                y="132"
                width="30"
                height="30"
              />
              <text
                x="68"
                y="151"
                font-weight="600"
              >CEDA</text>
              <rect
                class="raised"
                x="26"
                y="174"
                width="188"
                height="150"
                rx="14"
              />
              <rect
                class="target"
                x="30"
                y="256"
                width="180"
                height="30"
                rx="10"
              />
              <text
                v-for="(item, index) in ['Copiar', 'Adicionar aos Favoritos', 'Buscar na Página', 'Adicionar à Tela de Início', 'Imprimir']"
                :key="item"
                x="38"
                :y="193 + index * 27.5"
              >{{ item }}</text>
            </g>

            <g
              class="screen"
              :class="{ on: current.screen === 'confirm' }"
            >
              <template v-if="device === 'ios'">
                <rect
                  class="surface"
                  x="14"
                  y="150"
                  width="212"
                  height="200"
                  rx="22"
                />
                <text
                  x="28"
                  y="176"
                >Cancelar</text>
                <rect
                  class="action"
                  x="156"
                  y="160"
                  width="62"
                  height="24"
                  rx="12"
                />
                <text
                  class="on-action"
                  x="187"
                  y="176"
                  text-anchor="middle"
                >Adicionar</text>
                <image
                  href="/icons/ceda-192.png"
                  x="28"
                  y="202"
                  width="40"
                  height="40"
                />
                <text
                  x="80"
                  y="226"
                  font-weight="600"
                >CEDA</text>
                <rect
                  class="raised"
                  x="26"
                  y="258"
                  width="188"
                  height="38"
                  rx="14"
                />
                <text
                  x="36"
                  y="281"
                >Abrir como App da Web</text>
                <rect
                  class="toggle"
                  x="178"
                  y="268"
                  width="28"
                  height="18"
                  rx="9"
                />
                <circle
                  cx="197"
                  cy="277"
                  r="7"
                  fill="#fff"
                />
              </template>
              <template v-else>
                <rect
                  class="surface"
                  x="28"
                  y="112"
                  width="184"
                  height="126"
                  rx="22"
                />
                <text
                  x="44"
                  y="138"
                  font-weight="600"
                >Instalar app</text>
                <image
                  href="/icons/ceda-192.png"
                  x="44"
                  y="150"
                  width="36"
                  height="36"
                />
                <text
                  x="92"
                  y="172"
                >CEDA</text>
                <text
                  x="84"
                  y="218"
                >Cancelar</text>
                <rect
                  class="action"
                  x="146"
                  y="202"
                  width="56"
                  height="24"
                  rx="12"
                />
                <text
                  class="on-action"
                  x="174"
                  y="218"
                  text-anchor="middle"
                >Instalar</text>
              </template>
            </g>

            <g
              class="screen home"
              :class="{ on: current.screen === 'home' }"
            >
              <rect
                class="wallpaper"
                width="240"
                height="340"
              />
              <rect
                v-for="index in 11"
                :key="index"
                class="app"
                :x="30 + ((index - 1) % 4) * 48"
                :y="50 + Math.floor((index - 1) / 4) * 66"
                width="36"
                height="36"
                rx="10"
              />
              <g class="new-app">
                <image
                  href="/icons/ceda-192.png"
                  x="172"
                  y="180"
                  width="40"
                  height="40"
                />
                <text
                  class="on-action"
                  x="192"
                  y="234"
                  text-anchor="middle"
                >CEDA</text>
              </g>
            </g>
          </g>
          <g
            class="finger"
            :class="{ gone: current.screen === 'home' }"
            :style="{ transform: `translate(${current.x}px, ${current.y}px)` }"
          >
            <g :key="`${device}-${step}`">
              <circle
                class="ring"
                r="14"
                @animationend="step = (step + 1) % steps.length"
              />
              <circle
                class="dot"
                r="11"
              />
            </g>
          </g>
        </svg>
        <UButton
          class="absolute bottom-0 right-0 min-h-11 min-w-11 motion-reduce:hidden"
          color="neutral"
          variant="ghost"
          :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
          :aria-label="playing ? 'Pausar animação' : 'Continuar animação'"
          @click="playing = !playing"
        />
      </div>
      <div>
        <ol class="space-y-1 text-sm leading-5">
          <li
            v-for="(item, index) in steps"
            :key="index"
          >
            <UButton
              block
              color="neutral"
              :variant="index === step ? 'soft' : 'ghost'"
              class="min-h-11 justify-start whitespace-normal text-left font-normal apple:rounded-2xl"
              :aria-current="index === step ? 'step' : undefined"
              @click="select(index)"
            >
              <span
                class="grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold"
                :class="index === step ? 'bg-primary text-inverted' : 'bg-elevated'"
              >{{ index + 1 }}</span>
              <span>{{ item.before }} <strong>{{ item.label }}</strong> {{ item.after }}</span>
            </UButton>
          </li>
        </ol>
        <p class="mt-3 text-xs leading-5 text-muted">
          {{ device === 'ios'
            ? 'Se o botão Compartilhar já aparecer na tela, toque direto nele. No iPad, ele fica no alto. Se abriu pelo WhatsApp ou Instagram, abra antes no Safari.'
            : 'Em outros navegadores, abra o menu e procure Instalar ou Adicionar à tela inicial. Se abriu pelo WhatsApp ou Instagram, abra antes no Chrome.' }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.install-phone text { fill: var(--ui-text-highlighted); font-size: 11px; }
.frame { fill: var(--ui-bg-elevated); stroke: var(--ui-border-accented); stroke-width: 2; }
.install-phone image { clip-path: inset(0 round 22%); }
.surface { fill: var(--ui-bg); stroke: var(--ui-border); }
.raised { fill: var(--ui-bg-elevated); }
.lines { stroke: var(--ui-border-accented); stroke-width: 6; stroke-linecap: round; }
.icon { fill: none; stroke: var(--ui-text-highlighted); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.target { fill: var(--ui-primary); opacity: .18; }
.action { fill: var(--color-orange-700); }
.toggle { fill: #15803d; }
.install-phone .on-action { fill: #fff; font-weight: 600; }
.wallpaper { fill: var(--color-orange-900); }
.app { fill: #fff; opacity: .22; }
.shade { fill: #000; opacity: 0; transition: opacity .3s; }
.shade.on { opacity: .35; }
.screen { opacity: 0; transform: translateY(36px); transition: opacity .25s, transform .45s cubic-bezier(.2, .8, .2, 1); }
.screen.on { opacity: 1; transform: none; }
.finger { transition: transform .7s cubic-bezier(.4, 0, .2, 1) .3s, opacity .2s; }
.finger.gone { opacity: 0; }
.dot { fill: var(--color-orange-500); fill-opacity: .55; stroke: #fff; stroke-width: 2; animation: tap 3.4s both; }
.ring { fill: none; stroke: var(--color-orange-500); stroke-width: 3; opacity: 0; animation: ring 3.4s both; }
.paused :is(.dot, .ring) { animation-play-state: paused; }
.new-app { transform-box: fill-box; transform-origin: center; }
.home.on .new-app { animation: land .7s cubic-bezier(.3, 1.5, .5, 1) .3s backwards; }
@keyframes tap { 0%, 55%, 75%, 100% { transform: scale(1); } 64% { transform: scale(.7); } }
@keyframes ring { 0%, 62% { opacity: 0; transform: scale(.7); } 66% { opacity: 1; } 90%, 100% { opacity: 0; transform: scale(2); } }
@keyframes land { from { opacity: 0; transform: scale(0); } }
@media (prefers-reduced-motion: reduce) {
  .install-phone * { animation: none !important; transition: none !important; }
}
</style>
