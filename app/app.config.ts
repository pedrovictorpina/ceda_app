export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'stone'
    },
    button: {
      slots: {
        base: 'glass-action rounded-full font-semibold max-md:min-h-12 max-md:min-w-12 motion-reduce:transition-none'
      },
      compoundVariants: [{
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
        root: 'rounded-3xl shadow-[var(--card-shadow)]'
      }
    },
    input: {
      slots: {
        base: 'rounded-2xl shadow-xs max-md:min-h-12 max-md:text-base'
      }
    },
    textarea: {
      slots: {
        base: 'rounded-2xl shadow-xs max-md:text-base'
      }
    },
    inputDate: {
      slots: {
        base: 'w-full min-h-12 rounded-2xl shadow-xs',
        trailing: 'pe-0'
      }
    },
    checkbox: {
      slots: {
        base: 'rounded-md'
      }
    },
    switch: {
      slots: {
        base: 'shadow-inner',
        thumb: 'shadow-sm'
      }
    },
    select: {
      slots: {
        base: 'rounded-2xl shadow-xs max-md:min-h-12 max-md:text-base',
        content: 'glass-panel rounded-2xl shadow-xl'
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
        link: 'rounded-full before:rounded-[inherit]',
        linkLabel: 'font-medium'
      }
    },
    tabs: {
      variants: {
        variant: { pill: { list: 'glass-material rounded-full', trigger: 'min-h-12 rounded-full', indicator: 'rounded-full shadow-sm' } }
      }
    },
    table: {
      slots: {
        th: 'bg-muted font-semibold',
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
        content: 'glass-panel rounded-3xl p-3 shadow-xl'
      }
    },
    modal: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel shadow-2xl',
        header: 'pr-14'
      },
      variants: { fullscreen: { false: { content: 'rounded-3xl' } } }
    },
    drawer: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel rounded-t-3xl',
        footer: 'safe-bottom'
      }
    },
    alert: {
      slots: {
        root: 'rounded-[1.25rem]'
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
