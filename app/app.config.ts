export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'stone'
    },
    button: {
      slots: {
        base: 'glass-action apple:rounded-full classic:rounded-xl classic:shadow-sm font-semibold apple:max-md:min-h-12 apple:max-md:min-w-12 classic:max-md:min-h-11 classic:max-md:min-w-11 motion-reduce:transition-none'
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
        root: 'apple:rounded-3xl apple:shadow-[var(--card-shadow)] classic:rounded-2xl classic:shadow-sm'
      }
    },
    input: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:min-h-12 classic:rounded-xl classic:shadow-sm classic:max-md:min-h-11 max-md:text-base'
      }
    },
    textarea: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:text-base classic:rounded-xl classic:shadow-sm'
      }
    },
    inputDate: {
      slots: {
        base: 'w-full apple:min-h-12 apple:rounded-2xl apple:shadow-xs classic:min-h-11 classic:rounded-xl classic:shadow-sm',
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
        thumb: 'apple:shadow-sm'
      }
    },
    select: {
      slots: {
        base: 'apple:rounded-2xl apple:shadow-xs apple:max-md:min-h-12 classic:rounded-xl classic:shadow-sm classic:max-md:min-h-11 max-md:text-base',
        content: 'glass-panel apple:rounded-2xl classic:rounded-xl classic:ring-primary/10 shadow-xl'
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
        content: 'glass-panel apple:rounded-3xl classic:rounded-2xl classic:border classic:border-default classic:bg-default p-3 shadow-xl'
      }
    },
    modal: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel shadow-2xl',
        header: 'pr-14'
      },
      variants: { fullscreen: { false: { content: 'apple:rounded-3xl classic:rounded-2xl' } } }
    },
    drawer: {
      slots: {
        overlay: 'glass-scrim',
        content: 'glass-panel apple:rounded-t-3xl classic:rounded-t-2xl',
        footer: 'safe-bottom'
      }
    },
    alert: {
      slots: {
        root: 'apple:rounded-[1.25rem] classic:rounded-2xl'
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
