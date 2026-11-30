import { cookies } from 'next/headers'
import { isLocale, type LocaleCode } from './i18n'

export async function getLocale(): Promise<LocaleCode> {
  const store = await cookies()
  const value = store.get('sketch_lang')?.value
  return value && isLocale(value) ? value : 'en'
}
