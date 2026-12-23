<template>
  <SceneFrame aria-hidden="true">
    <svg
      viewBox="0 0 400 190"
      preserveAspectRatio="xMidYMax slice"
    >
      <SceneLandscape :hills-up="120" />
      <g
        class="scene-layer"
        style="--f:24"
      >
        <path
          d="M-600 176q400-30 800-6t800 0v400H-600z"
          fill="var(--ground)"
        />
      </g>
      <g
        class="scene-layer"
        style="--f:34"
      >
        <g transform="translate(0 164)">
          <path
            d="M108 4q46-16 92 0 46-16 92 0v14q-46-14-92 0-46-14-92 0z"
            fill="var(--wood)"
          />
          <path
            d="M114-42q43-16 86 0V2q-43-16-86 0z"
            fill="#fff7ed"
          />
          <path
            d="M286-42q-43-16-86 0V2q43-16 86 0z"
            fill="#ffedd5"
          />
          <path
            d="M126-32q30-10 62-1M126-22q30-10 62-1M126-12q30-10 62-1M212-33q30-9 62 1M212-23q30-9 62 1M212-13q30-9 62 1"
            stroke="#fdba74"
            stroke-width="2.5"
            fill="none"
          />
          <path
            class="scene-page"
            d="M286-42q-43-16-86 0V2q43-16 86 0z"
            fill="#fff"
            stroke="#fed7aa"
          />
        </g>
      </g>
    </svg>
  </SceneFrame>
</template>
