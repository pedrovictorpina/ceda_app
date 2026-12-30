import { describe, expect, it } from 'vitest'
import { normalizePhone } from '../app/utils/cellContact'
import { validateRegistration, type RegistrationInput } from '../app/utils/registration'

const valid: RegistrationInput = {
  fullName: 'Pessoa Teste',
  email: 'pessoa@example.test',
  phone: '+55 11 99999-9999',
  password: 'Senha123',
  passwordConfirmation: 'Senha123',
  acceptedPrivacy: true,
  birthDate: '',
  birthdayGreetingsOptIn: false
}

describe('registration validation', () => {
  it('accepts a complete valid registration', () => {
    expect(validateRegistration(valid)).toEqual({})
  })

  it('requires identity, valid email, strong password, confirmation and privacy acceptance', () => {
    const errors = validateRegistration({ ...valid, fullName: '', email: 'invalid', password: 'weak', passwordConfirmation: 'other', acceptedPrivacy: false })
    expect(errors).toMatchObject({
      fullName: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
      passwordConfirmation: expect.any(String),
      acceptedPrivacy: expect.any(String)
    })
  })

  it('requires an explicit password confirmation', () => {
    expect(validateRegistration({ ...valid, passwordConfirmation: '' }).passwordConfirmation).toBe('Confirme sua senha.')
  })

  it('keeps phone optional but validates it when present', () => {
    expect(validateRegistration({ ...valid, phone: '' }).phone).toBeUndefined()
    expect(validateRegistration({ ...valid, phone: 'abc' }).phone).toBeDefined()
  })

  it('saves the same phone however it is typed and rejects incomplete numbers', () => {
    for (const phone of ['11987654321', '(11) 98765-4321', '+55 11 98765 4321']) expect(normalizePhone(phone)).toBe('(11) 98765-4321')
    expect(normalizePhone('+1 415 555 2671')).toBe('+1 415 555 2671')
    expect(normalizePhone('')).toBe('')
    expect(normalizePhone('98765-4321')).toBeNull()
  })

  it('keeps birth date optional but validates it when present', () => {
    expect(validateRegistration({ ...valid, birthDate: '1990-10-12' })).toEqual({})
    expect(validateRegistration({ ...valid, birthDate: '2999-01-01' }).birthDate).toMatch(/futuro/)
    expect(validateRegistration({ ...valid, birthDate: '1850-01-01' }).birthDate).toMatch(/1900/)
  })

  it('requires a birth date to opt in to birthday greetings', () => {
    expect(validateRegistration({ ...valid, birthdayGreetingsOptIn: true }).birthDate).toBe('Informe sua data de nascimento para receber felicitações.')
    expect(validateRegistration({ ...valid, birthdayGreetingsOptIn: true, birthDate: '1990-10-12' })).toEqual({})
  })
})
