<script setup lang="ts">
defineProps<{ walkers?: boolean, opening?: boolean, hiding?: boolean }>()
const doorway = useId()
const shortHair = 'M-9-65a9 9 0 0 1 17-4c-6 0-9-1-12 1z'
const longHair = 'M-9-52v-14a9 9 0 0 1 17-3c-6 0-8 0-10 3l-1 14z'
const people = [
  { x: 20, scale: 0.82, clothes: '#fb923c', skin: '#8d4a25', hair: longHair },
  { x: 45, scale: 0.55, clothes: '#fde68a', skin: '#c98250', hair: shortHair },
  { x: 67, scale: 0.88, clothes: '#fff7ed', skin: '#c98250', hair: shortHair },
  { x: 98, scale: 0.8, clothes: '#fdba74', skin: '#e0a576', hair: longHair },
  { x: 122, scale: 0.84, clothes: '#f97316', skin: '#6b3518', hair: shortHair }
]
</script>

<template>
  <svg
    :class="{ opening, hiding }"
    viewBox="0 0 400 380"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <defs>
      <clipPath :id="doorway"><path d="M166 332v-66a34 34 0 0 1 68 0v66z" /></clipPath>
    </defs>
    <SceneLandscape />
    <g
      class="scene-layer"
      style="--f:24"
    >
      <g
        class="scene-rise"
        style="animation-delay:.2s"
      >
        <path
          d="M318 332V160h48v172z"
          fill="var(--wall-2)"
        />
        <path
          d="M312 162l30-36 30 36z"
          fill="var(--wood)"
        />
        <path
          d="M342 127v-22M334 112h16"
          stroke="var(--wood)"
          stroke-width="4"
        />
        <path
          d="M328 206v-26a14 14 0 0 1 28 0v26z"
          fill="var(--wood)"
        />
        <g class="scene-bell">
          <path
            d="M342 176v5M333 199c3-3 3-18 9-18s6 15 9 18z"
            fill="#fbbf24"
            stroke="#fbbf24"
          />
          <circle
            cx="342"
            cy="201"
            r="3"
            fill="#d97706"
          />
        </g>
        <path
          d="M88 332v-98a112 112 0 0 1 224 0v98z"
          fill="var(--wall)"
        />
        <path
          d="M200 122a112 112 0 0 1 112 112v98h-40V214a96 96 0 0 0-72-92z"
          fill="var(--wall-2)"
          opacity=".55"
        />
        <path
          d="M88 332v-98a112 112 0 0 1 224 0v98"
          fill="none"
          stroke="var(--wood)"
          stroke-width="13"
        />
        <path
          d="M104 332v-98a96 96 0 0 1 192 0v98"
          fill="none"
          stroke="var(--wood-2)"
          stroke-width="6"
        />
        <path
          d="M200 160v52M184 177h32"
          stroke="var(--wood)"
          stroke-width="6"
          stroke-linecap="round"
        />
        <g
          v-for="x in [116, 254]"
          :key="x"
          :transform="`translate(${x} 0)`"
        >
          <path
            d="M0 318v-46a15 15 0 0 1 30 0v46z"
            fill="var(--light)"
            stroke="var(--wood)"
            stroke-width="4"
          />
          <path
            d="M15 316v-40M15 300q-10-2-11-14 10 2 11 14 1-12 11-16 0 14-11 16"
            fill="var(--hill-3)"
            stroke="var(--hill-3)"
            opacity=".6"
          />
        </g>
        <g :clip-path="`url(#${doorway})`">
          <path
            d="M160 226h80v110h-80z"
            fill="var(--light)"
          />
          <g
            class="scene-layer"
            style="--f:-8"
          >
            <path
              d="M200 262v22M192 269h16"
              stroke="#b45309"
              stroke-width="3"
            />
            <path
              d="M184 292h32v10h-32z"
              fill="#fff7ed"
            />
            <path
              d="M160 312h28v6h-28zM212 312h30v6h-30zM154 322h32v8h-32zM214 322h34v8h-34z"
              fill="#93410f"
            />
          </g>
          <g class="scene-door">
            <path
              d="M166 230h34v104h-34z"
              fill="var(--wood-2)"
            />
            <path
              d="M172 256h22v28h-22zM172 292h22v32h-22z"
              fill="var(--wood)"
            />
            <circle
              cx="195"
              cy="288"
              r="2.2"
              fill="#fbbf24"
            />
          </g>
          <g class="scene-door right">
            <path
              d="M200 230h34v104h-34z"
              fill="var(--wood-2)"
            />
            <path
              d="M206 256h22v28h-22zM206 292h22v32h-22z"
              fill="var(--wood)"
            />
            <circle
              cx="205"
              cy="288"
              r="2.2"
              fill="#fbbf24"
            />
          </g>
        </g>
        <path
          d="M166 332v-66a34 34 0 0 1 68 0v66"
          fill="none"
          stroke="var(--wood)"
          stroke-width="5"
        />
        <path
          d="M158 330h84v6h-84z"
          fill="var(--path)"
        />
      </g>
      <path
        d="M-900 330q500-14 1000 0t1200 0v900H-900z"
        fill="var(--ground)"
      />
      <path
        d="M160 335h80c10 40 60 80 130 160H30c70-80 120-120 130-160z"
        fill="var(--path)"
        opacity=".85"
      />
      <path
        class="scene-glow"
        d="M168 334h64l120 170H48z"
        fill="var(--light)"
      />
    </g>
    <template v-if="walkers">
      <g
        class="scene-layer"
        style="--f:28"
      >
        <g
          class="scene-pass"
          style="animation-duration:20s"
        >
          <g
            v-for="i in 5"
            :key="i"
            :transform="`translate(${i * 400 - 1600} 0)`"
          >
            <g
              v-for="tree in ['translate(-50 338) scale(.7)', 'translate(60 340) scale(.85)']"
              :key="tree"
              :transform="tree"
            >
              <path
                d="M-3 0v-30h6V0z"
                fill="var(--wood)"
              />
              <ellipse
                cy="-46"
                rx="17"
                ry="25"
                fill="var(--hill-3)"
              />
            </g>
          </g>
        </g>
      </g>
      <g
        class="scene-layer"
        style="--f:36"
      >
        <path
          d="M-1400 356q700-10 1400 0t1300 0v900h-2700z"
          fill="var(--ground-2)"
        />
        <g
          v-for="(person, i) in people"
          :key="person.x"
          :transform="`translate(${person.x} 362) scale(${person.scale})`"
        >
          <g
            class="scene-walk"
            :style="{ '--delay': `${-i * 0.17}s` }"
          >
            <path
              class="scene-leg"
              d="M-3-24h6V0h5v3h-11z"
              fill="#3b1206"
            />
            <path
              class="scene-leg back"
              d="M-3-24h6V0h5v3h-11z"
              fill="#5c1d0a"
            />
            <path
              d="M-10-22c-1-24 2-34 10-34s11 10 10 34z"
              :fill="person.clothes"
            />
            <circle
              cy="-65"
              r="8.5"
              :fill="person.skin"
            />
            <path
              :d="person.hair"
              fill="#2b0f05"
            />
            <path
              d="M8-46l12 14"
              :stroke="person.clothes"
              stroke-width="5"
              stroke-linecap="round"
            />
          </g>
        </g>
      </g>
      <g
        class="scene-layer"
        style="--f:46"
      >
        <g
          class="scene-pass"
          style="animation-duration:9s"
        >
          <path
            v-for="i in 5"
            :key="i"
            :transform="`translate(${i * 400 - 1600} 0)`"
            d="M20 384q2-14-6-20 10 4 10 14 2-14 10-18-6 12-4 24zM210 388q2-14-6-20 10 4 10 14 2-14 10-18-6 12-4 24zM330 380q2-10-4-14 8 2 8 10 2-10 8-12-4 8-4 16z"
            fill="var(--front)"
          />
        </g>
      </g>
    </template>
    <g
      v-else
      class="scene-layer"
      style="--f:34"
    >
      <g class="scene-sheep">
        <path
          d="M48 318v14M56 320v12M66 320v12M74 318v14"
          stroke="#4a1d0c"
          stroke-width="5"
          stroke-linecap="round"
        />
        <g
          class="scene-wool"
          fill="#fff4e6"
        >
          <circle
            cx="42"
            cy="304"
            r="14"
          /><circle
            cx="60"
            cy="300"
            r="20"
          /><circle
            cx="79"
            cy="304"
            r="14"
          />
          <circle
            cx="50"
            cy="314"
            r="13"
          /><circle
            cx="70"
            cy="314"
            r="13"
          /><circle
            cx="60"
            cy="318"
            r="11"
          />
        </g>
        <ellipse
          cx="60"
          cy="286"
          rx="15"
          ry="17"
          fill="#6b2f15"
        />
        <g fill="#fff4e6"><circle
          cx="51"
          cy="271"
          r="7"
        /><circle
          cx="60"
          cy="268"
          r="9"
        /><circle
          cx="69"
          cy="271"
          r="7"
        /></g>
        <path
          d="M57 294h6l-3 3zM60 297v3"
          fill="#2b0f05"
          stroke="#2b0f05"
          stroke-linecap="round"
        />
        <g class="scene-eyes">
          <ellipse
            cx="54"
            cy="284"
            rx="4.6"
            ry="5.2"
            fill="#fff"
          /><ellipse
            cx="66"
            cy="284"
            rx="4.6"
            ry="5.2"
            fill="#fff"
          />
          <g
            class="scene-pupils"
            fill="#1c0d05"
          ><circle
            cx="54"
            cy="284"
            r="2.6"
          /><circle
            cx="66"
            cy="284"
            r="2.6"
          /></g>
        </g>
        <ellipse
          class="scene-ear"
          cx="37"
          cy="280"
          rx="11"
          ry="6"
          fill="#823b1c"
        />
        <ellipse
          class="scene-ear right"
          cx="83"
          cy="280"
          rx="11"
          ry="6"
          fill="#823b1c"
        />
      </g>
    </g>
    <g
      class="scene-layer"
      style="--f:56"
    >
      <g
        v-if="walkers"
        transform="translate(430 420) scale(.8)"
      ><ScenePlant /></g>
      <template v-else>
        <g transform="translate(-34 400) scale(.95)"><ScenePlant /></g>
        <g transform="translate(440 404)"><ScenePlant /></g>
        <g transform="translate(-330 420) scale(1.3)"><ScenePlant /></g>
        <g transform="translate(760 440) scale(1.4)"><ScenePlant /></g>
      </template>
    </g>
  </svg>
</template>
