<template>
  <div class="flex min-h-screen flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
    <a href="#main" class="sr-only-focusable fixed left-2 top-2 z-50 rounded bg-white px-3 py-2 font-semibold shadow">{{ $t('app.skip') }}</a>

    <header class="border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]">
      <div class="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <NuxtLink :to="hasStudents ? '/dashboard' : '/'" class="flex items-center gap-2 text-lg font-bold text-teal-800 no-underline">
          <img :src="`${baseURL}icons/icon-192.png`" alt="" class="h-8 w-8 rounded-lg" width="32" height="32">
          {{ $t('app.name') }}
        </NuxtLink>
        <div class="flex items-center gap-2">
          <label for="lang" class="text-sm font-medium text-slate-700">{{ $t('app.language') }}</label>
          <select id="lang" v-model="lang" class="input min-h-[40px] w-auto py-1 text-sm">
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>
      </div>
      <nav v-if="hasStudents" :aria-label="$t('nav.main')" class="hidden md:block">
        <ul class="mx-auto flex max-w-3xl gap-1 px-4 pb-2">
          <li v-for="item in navItems" :key="item.to">
            <NuxtLink :to="item.to" class="btn-sm btn text-slate-700 no-underline hover:bg-slate-100" active-class="bg-teal-50 !text-teal-900">{{ $t(item.label) }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </header>

    <p v-if="storageError" role="alert" class="mx-auto mt-3 max-w-3xl rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-900">{{ $t('app.storageError') }}</p>

    <main id="main" tabindex="-1" class="mx-auto w-full max-w-3xl flex-1 px-4 py-5 focus:outline-none">
      <slot />
    </main>

    <footer class="border-t border-slate-200 bg-white">
      <div class="mx-auto max-w-3xl space-y-2 px-4 py-4 text-sm text-slate-600">
        <p>{{ $t('app.disclaimer') }}</p>
        <p class="flex flex-wrap gap-x-4 gap-y-1">
          <NuxtLink to="/rules">{{ $t('nav.rules') }}</NuxtLink>
          <NuxtLink to="/privacy">{{ $t('nav.privacy') }}</NuxtLink>
          <NuxtLink to="/support">{{ $t('nav.support') }}</NuxtLink>
        </p>
      </div>
    </footer>

    <nav v-if="hasStudents" :aria-label="$t('nav.main')" class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul class="grid grid-cols-5">
        <li v-for="item in navItems" :key="item.to">
          <NuxtLink :to="item.to" class="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-700 no-underline" active-class="!text-teal-800 bg-teal-50">
            <span aria-hidden="true" class="text-lg leading-none">{{ item.icon }}</span>
            {{ $t(item.label) }}
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <ConfirmDialog />

    <div aria-live="polite" role="status" class="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6">
      <p v-if="toast" class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">{{ toast }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { liveQuery } from 'dexie'

const baseURL = useRuntimeConfig().app.baseURL

const { locale, setLocale } = useI18n()
const lang = computed({ get: () => locale.value, set: (v) => setLocale(v as 'en' | 'es') })
const studentCount = useLive(() => db().students.count(), -1)
const hasStudents = computed(() => studentCount.value > 0)
const { message: toast } = useToast()

// Some browsers (private mode, embedded viewers) block IndexedDB. Warn instead of failing silently.
const storageError = ref(false)
const reminders = useReminders()
let reminderSub: { unsubscribe: () => void } | null = null
onMounted(async () => {
  try { await db().open() } catch { storageError.value = true; return }
  if (reminders.native) {
    reminderSub = liveQuery(() => db().deadlines.toArray()).subscribe({ next: () => reminders.sync().catch(console.error) })
    // Tapping a reminder opens the deadlines screen.
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
      const path = e.notification.extra?.path
      if (typeof path === 'string' && path.startsWith('/')) navigateTo(path)
    })
  }
})
onBeforeUnmount(() => reminderSub?.unsubscribe())

const navItems = [
  { to: '/dashboard', label: 'nav.dashboard', icon: '⌂' },
  { to: '/receipts', label: 'nav.receipts', icon: '🧾' },
  { to: '/status', label: 'nav.status', icon: '⇄' },
  { to: '/deadlines', label: 'nav.deadlines', icon: '◷' },
  { to: '/settings', label: 'nav.more', icon: '☰' },
]

// Move focus to the main region after navigation so screen reader users land on the new page.
const route = useRoute()
watch(() => route.fullPath, () => nextTick(() => document.getElementById('main')?.focus({ preventScroll: true })))
</script>
