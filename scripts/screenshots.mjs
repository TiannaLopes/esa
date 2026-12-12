// Generates App Store screenshots (1290x2796, iPhone 6.7"/6.9") in English and Spanish.
// Usage: npm run build && npx serve .output/public -l 4173 -s  (in another terminal), then: node scripts/screenshots.mjs
import { chromium } from '@playwright/test'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const out = 'docs/app-store/screenshots'
const T = {
  en: { start: 'Get started', name: 'Student first name', prog: 'Scholarship program', award: 'Award amount for the year ($)', add: 'Add student', go: 'Go to my dashboard', v: 'Store or provider', t: 'Total ($)', d: 'What did you buy?', s: 'Save receipt', g: 'Move to', ready: 'Ready to submit', sub: 'Submitted', ap: 'Approved', paid: 'Paid' },
  es: { start: 'Comenzar', name: 'Nombre del estudiante', prog: 'Programa de beca', award: 'Monto de la beca para el año ($)', add: 'Agregar estudiante', go: 'Ir a mi inicio', v: 'Tienda o proveedor', t: 'Total ($)', d: '¿Qué compró?', s: 'Guardar recibo', g: 'Cambiar a', ready: 'Listo para enviar', sub: 'Enviado', ap: 'Aprobado', paid: 'Pagado' },
}

const browser = await chromium.launch({ channel: 'chrome' })
for (const lang of ['en', 'es']) {
  const L = T[lang]
  const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: lang === 'es' ? 'es-US' : 'en-US' })
  const p = await ctx.newPage()
  const settle = () => p.waitForTimeout(600)
  const scrollTo = async (sel, offset = 90) => { await settle(); await p.evaluate(([s, o]) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o) }, [sel, offset]); await p.waitForTimeout(200) }

  await p.goto(base + '/'); await p.getByRole('link', { name: L.start }).waitFor(); await settle()
  await p.screenshot({ path: `${out}/${lang}-1-welcome.png` })
  await p.getByRole('link', { name: L.start }).click()
  await p.getByRole('checkbox').check()
  await p.getByLabel(L.name).fill('Ana'); await p.getByLabel(L.award).fill('8000'); await p.getByRole('button', { name: L.add }).click()
  await p.getByText('Ana —').waitFor(); await settle()
  await p.getByLabel(L.name).fill('Leo'); await p.getByLabel(L.prog).selectOption('fl-fes-ua'); await p.getByLabel(L.award).fill('12500'); await p.getByRole('button', { name: L.add }).click()
  await p.getByText('Leo —').waitFor()
  await p.getByRole('button', { name: L.go }).click()

  const add = async (v, t, d, steps) => {
    await p.goto(base + '/receipts/new'); await p.getByLabel(L.v).fill(v); await p.getByLabel(L.t).fill(t); await p.getByLabel(L.d).fill(d)
    await p.getByRole('button', { name: L.s }).click(); await p.waitForURL(/receipts\/\d+/)
    for (const s of steps) { await p.getByRole('group', { name: L.g }).getByRole('button', { name: s, exact: true }).click(); await p.waitForTimeout(250) }
  }
  await add('Amazon', '189.00', 'math curriculum workbook', [L.ready, L.sub, L.ap, L.paid])
  await add('Target', '24.99', 'notebooks, pencils and crayons', [L.ready])
  await add('Guitar Center', '149.00', 'ukulele', [L.ready, L.sub])

  await p.goto(base + '/dashboard'); await settle(); await p.screenshot({ path: `${out}/${lang}-2-dashboard.png` })
  await p.goto(base + '/receipts/new'); await p.getByLabel(L.v).fill('Guitar Center'); await p.getByLabel(L.t).fill('149'); await p.getByLabel(L.d).fill('ukulele and guitar strings')
  await p.locator('body').click({ position: { x: 5, y: 5 } })
  await scrollTo('#r-total', 110); await p.screenshot({ path: `${out}/${lang}-3-suggestion.png` })
  await p.goto(base + '/receipts/2'); await scrollTo('h1', 70); await p.screenshot({ path: `${out}/${lang}-4-portal-helper.png` })
  await p.goto(base + '/status'); await settle(); await p.screenshot({ path: `${out}/${lang}-5-status.png` })
  await p.goto(base + '/deadlines'); await settle(); await p.screenshot({ path: `${out}/${lang}-6-deadlines.png` })
  await ctx.close()
}
await browser.close()
console.log(`Screenshots written to ${out}`)
