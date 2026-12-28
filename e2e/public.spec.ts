import { expect, test } from '@playwright/test'

test('public routes render their primary content', async ({ page }) => {
  const routes = [
    ['/', 'Onde a Fé se torna Amor'],
    ['/entrar', 'Área de membros'],
    ['/cadastro', 'Criar cadastro'],
    ['/sobre', 'Sobre Nós'],
    ['/contato', 'Fale Conosco'],
    ['/horarios-de-culto', 'Horários de Culto'],
    ['/privacidade', 'Privacidade e seus dados']
  ] as const

  for (const [path, heading] of routes) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible()
  }
})

test('protected routes redirect signed-out visitors to login', async ({ page }) => {
  const protectedRoutes = [
    '/inicio', '/palavra-do-dia', '/noticias', '/comunidade', '/oracao',
    '/eventos', '/feed', '/galeria', '/campanhas', '/social', '/notificacoes', '/celulas',
    '/sementinhas', '/sementinhas/turmas', '/ovelhinhas', '/perfil', '/design-system', '/escola-de-crescimento', '/admin', '/operacao/financeiro'
  ]

  for (const path of protectedRoutes) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/entrar(?:\?|$)/)
  }
})

test('theme and public navigation are keyboard-accessible', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const themeButton = page.getByRole('button', { name: /modo escuro/i })
  await themeButton.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('link', { name: 'Entrar' }).click()
  await expect(page).toHaveURL(/\/entrar$/)
})

test('login exposes secure access controls and registration link', async ({ page }) => {
  await page.goto('/entrar')
  await expect(page.getByText('Ambiente local sem Supabase')).toHaveCount(0)
  const password = page.getByLabel('Senha', { exact: true })
  await expect(password).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Mostrar senha' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await expect(page.getByRole('button', { name: 'Ocultar senha' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Lembrar meu acesso' })).toBeChecked()
  await page.getByRole('link', { name: 'Criar cadastro' }).click()
  await expect(page).toHaveURL(/\/cadastro$/)
})

test('registration validates fields, privacy acceptance and return link', async ({ page }) => {
  await page.goto('/cadastro')
  await expect(page.getByText('Ambiente sem Supabase')).toHaveCount(0)
  await page.getByRole('button', { name: 'Criar cadastro' }).click()
  await expect(page.getByText('Informe seu nome completo.')).toBeVisible()
  await expect(page.getByText('Informe um e-mail válido.')).toBeVisible()
  await expect(page.getByText('Use ao menos 8 caracteres, com maiúscula, minúscula e número.')).toBeVisible()
  await expect(page.getByText('Confirme sua senha.')).toBeVisible()
  await expect(page.getByText('Você precisa aceitar a Política de Privacidade.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('href', '/privacidade')
  await page.getByRole('link', { name: 'Voltar para entrar' }).click()
  await expect(page).toHaveURL(/\/entrar$/)
})

test('appearance switches on mobile, survives reload and is independent from dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const html = page.locator('html')
  const appearance = page.getByRole('button', { name: 'Aparência', exact: true })
  await expect(html).toHaveAttribute('data-ceda-appearance', 'ios27')
  await expect(appearance.locator('.lg-ready')).toHaveAttribute('data-lg-mode', 'backdrop')
  const visit = page.getByRole('link', { name: 'Planejar uma visita' })
  expect((await visit.locator('.lg-ready').boundingBox())?.width).toBe((await visit.boundingBox())?.width)
  await appearance.click()
  await page.getByRole('radio', { name: /Padrão/ }).click()
  await expect(page.locator('.lg-ready')).toHaveCount(0)
  await expect(html).toHaveAttribute('data-ceda-appearance', 'classic')
  await expect(page.getByText('Opacidade do vidro')).toHaveCount(0)
  await page.reload()
  await expect(html).toHaveAttribute('data-ceda-appearance', 'classic')
  const darkMode = page.getByRole('button', { name: /modo escuro/i })
  await darkMode.click()
  await expect(html).toHaveClass(/dark/)
  await appearance.click()
  await page.getByRole('radio', { name: /iOS 27/ }).click()
  await expect(html).toHaveAttribute('data-ceda-appearance', 'ios27')
  await expect(html).toHaveClass(/dark/)
  await expect(page.getByText('Opacidade do vidro')).toBeVisible()
})
