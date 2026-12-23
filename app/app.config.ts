export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'stone'
    },
    button: {
      slots: {
        base: 'glass-action apple:rounded-full classic:rounded-xl classic:shadow-sm font-semibold apple:max-md:min-h-12 apple:max-md:min-w-12 classic:max-md:min-h-11 classic:max-md:min-w-11 motion-reduce:transition-none essencial:shadow-none essencial:disabled:opacity-45 essencial:not-disabled:active:translate-y-px'
      },
      variants: {
        size: {
          xs: { base: 'essencial:md:min-h-7' },
          sm: { base: 'essencial:md:min-h-8 essencial:md:text-[.8125rem]' },
          md: { base: 'essencial:md:min-h-10 essencial:md:text-[.9375rem]' },
          lg: { base: 'essencial:md:min-h-10 essencial:md:text-[.9375rem]' },
          xl: { base: 'essencial:md:min-h-10 essencial:md:text-[.9375rem]' }
        }
      },
      compoundVariants: [{
        size: ['md', 'lg', 'xl'],
        square: false,
        class: 'essencial:px-4 essencial:gap-2'
      }, {
        size: ['md', 'lg', 'xl'],
        square: true,
        class: 'essencial:md:min-w-10'
      }, {
        size: 'sm',
        square: true,
        class: 'essencial:md:min-w-8'
      }, {
        color: 'neutral',
        variant: 'soft',
        class: 'essencial:bg-default essencial:ring essencial:ring-inset essencial:ring-default'
      }, {
        color: 'error',
        variant: 'outline',
        class: 'essencial:ring-error'
      }, {
        square: true,
        class: 'justify-center'
      }, {
        color: 'primary',
        variant: 'solid',
        class: 'hover:bg-[var(--ui-primary-hover)] active:bg-[var(--ui-primary-hover)] focus-visible:outline-primary'
      }]
    },
    card: {
      slots: {
        root: 'apple:rounded-3xl apple:shadow-[var(--card-shadow)] classic:rounded-2xl classic:shadow-sm essencial:divide-y-0 essencial:shadow-none',
        header: 'essencial:p-4 essencial:pb-0',
        body: 'essencial:sm:p-4',
        footer: 'essencial:p-4 essencial:pt-0'
      }
    },
    badge: {
      slots: {
        base: 'essencial:rounded-full essencial:h-[1.375rem] essencial:px-2 essencial:text-xs essencial:ring-0'
      }
    },
    formField: {
      slots: {
        root: 'essencial:text-[.8125rem]',
        error: 'essencial:mt-1',
        help: 'essencial:mt-1 essencial:text-xs'
      }
    },
    input: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:min-h-12 classic:rounded-xl classic:shadow-sm classic:max-md:min-h-11 max-md:text-base essencial:shadow-none essencial:ring-[1.5px] essencial:ring-default essencial:md:min-h-10 essencial:md:text-[.9375rem]'
      }
    },
    textarea: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:text-base classic:rounded-xl classic:shadow-sm essencial:shadow-none essencial:ring-[1.5px] essencial:ring-default essencial:px-3 essencial:py-2 essencial:md:text-[.9375rem]'
      }
    },
    inputDate: {
      slots: {
        base: 'w-full apple:min-h-12 apple:rounded-2xl apple:shadow-xs classic:min-h-11 classic:rounded-xl classic:shadow-sm essencial:shadow-none essencial:ring-[1.5px] essencial:ring-default essencial:md:min-h-10 essencial:md:text-[.9375rem]',
        trailing: 'pe-0'
      }
    },
    checkbox: {
      slots: {
        base: 'rounded-md essencial:rounded-sm essencial:size-[1.125rem]'
      }
    },
    switch: {
      slots: {
        base: 'shadow-inner essencial:shadow-none',
        thumb: 'apple:shadow-sm essencial:shadow-none'
      }
    },
    select: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:min-h-12 classic:rounded-xl classic:shadow-sm classic:max-md:min-h-11 max-md:text-base essencial:shadow-none essencial:ring-[1.5px] essencial:ring-default essencial:md:min-h-10 essencial:md:text-[.9375rem]',
        content: 'glass-panel apple:rounded-2xl classic:rounded-xl classic:ring-primary/10 shadow-xl essencial:rounded-2xl',
        item: 'essencial:min-h-9 essencial:items-center essencial:text-[.9375rem] essencial:max-md:min-h-11'
      }
    },
    radioGroup: {
      slots: {
        item: 'rounded-xl',
        label: 'font-medium'
      }
    },
    navigationMenu: {
      slots: {
        link: 'apple:rounded-full classic:rounded-xl before:rounded-[inherit]',
        linkLabel: 'font-medium'
      }
    },
    tabs: {
      variants: {
        variant: { pill: { list: 'glass-material rounded-full', trigger: 'apple:min-h-12 rounded-full', indicator: 'rounded-full apple:shadow-sm' } }
      }
    },
    table: {
      slots: {
        th: 'apple:bg-muted font-semibold',
        td: 'text-sm'
      }
    },
    accordion: {
      slots: {
        trigger: 'min-h-11 rounded-lg font-medium focus-visible:outline-primary'
      }
    },
    popover: {
      slots: {
        content: 'glass-panel apple:rounded-3xl classic:rounded-2xl classic:border classic:border-default classic:bg-default p-3 shadow-xl essencial:border-0'
      }
    },
    modal: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel shadow-2xl essencial:divide-y-0',
        header: 'pr-14 essencial:min-h-0 essencial:sm:p-6 essencial:sm:pr-14 essencial:sm:pb-0',
        title: 'essencial:text-lg/6 essencial:font-bold',
        footer: 'essencial:gap-3 essencial:sm:p-6 essencial:sm:pt-0'
      },
      variants: { fullscreen: { false: { content: 'apple:rounded-3xl classic:rounded-2xl essencial-sheet' } } }
    },
    drawer: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel apple:rounded-t-3xl classic:rounded-t-2xl essencial-drawer',
        title: 'essencial:text-[1.0625rem] essencial:font-bold',
        footer: 'safe-bottom'
      }
    },
    alert: {
      slots: {
        root: 'apple:rounded-[1.25rem] classic:rounded-2xl essencial:rounded-xl essencial:px-3 essencial:py-2.5',
        description: 'essencial:text-[.8125rem]'
      },
      defaultVariants: { variant: 'subtle' }
    },
    toast: {
      slots: {
        root: 'essencial:rounded-[.625rem] essencial:bg-inverted essencial:ring-0 essencial:shadow-none',
        title: 'essencial:text-inverted',
        description: 'essencial:text-inverted/80',
        close: 'essencial:text-inverted'
      }
    },
    toaster: {
      slots: {
        viewport: 'essencial:sm:right-auto essencial:sm:left-5 essencial:sm:bottom-5'
      }
    },
    calendar: {
      slots: {
        header: 'rounded-xl bg-primary/5 px-2 py-1',
        headingLabel: 'font-semibold text-primary',
        cellTrigger: 'focus-visible:outline-primary/50'
      }
    }
  }
})
