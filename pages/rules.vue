<template>
  <div class="space-y-4">
    <h1>{{ $t('rules.title') }}</h1>
    <p class="text-slate-700">{{ $t('rules.intro') }}</p>

    <section v-for="p in programs" :key="p.id" class="card space-y-4" :aria-labelledby="`p-${p.id}`">
      <div>
        <h2 :id="`p-${p.id}`" class="text-xl">{{ $t(`programs.${p.id}`) }}</h2>
        <p class="text-sm text-slate-700">{{ p.name }} · {{ p.schoolYear }} · {{ $t('rules.lastVerified', { date: date(p.lastVerified) }) }}</p>
        <p class="text-sm text-slate-700">{{ $t('rules.administrators') }}: {{ p.administrators.join(', ') }} · {{ $t('rules.portal') }}: <a :href="p.portal.url" target="_blank" rel="noopener">{{ p.portal.name }}<span class="sr-only"> {{ $t('common.opensNewTab') }}</span></a></p>
        <p class="mt-2 rounded bg-amber-50 p-2 text-sm text-amber-900">{{ p.disclaimer }}</p>
      </div>

      <div v-if="p.rules.length">
        <h3 class="font-semibold">{{ $t('rules.rules') }}</h3>
        <ul class="mt-1 space-y-2">
          <li v-for="r in p.rules" :key="r.key">
            {{ loc(r, 'text') }} <VerifyBadge :verified="r.verified" />
            <a v-if="r.source" :href="r.source" target="_blank" rel="noopener" class="text-sm">{{ $t('rules.source') }}<span class="sr-only"> {{ $t('common.opensNewTab') }}</span></a>
          </li>
        </ul>
      </div>

      <div v-if="p.caps.length">
        <h3 class="font-semibold">{{ $t('rules.caps') }}</h3>
        <ul class="mt-1 space-y-2">
          <li v-for="c in p.caps" :key="c.key">{{ loc(c, 'description') }} <VerifyBadge :verified="c.verified" /></li>
        </ul>
      </div>

      <div>
        <h3 class="font-semibold">{{ $t('rules.deposits') }}</h3>
        <p class="text-sm">{{ p.deposits.notes }} <VerifyBadge :verified="p.deposits.verified" /></p>
      </div>

      <div v-if="p.deadlines.length">
        <h3 class="font-semibold">{{ $t('rules.deadlines') }}</h3>
        <ul class="mt-1 space-y-2">
          <li v-for="d in p.deadlines" :key="d.key">{{ loc(d, 'title') }} — {{ deadlineWhen(d, p.schoolYear) }} <VerifyBadge :verified="d.verified" /></li>
        </ul>
      </div>

      <div>
        <h3 class="font-semibold">{{ $t('rules.categories') }}</h3>
        <ul class="mt-1 grid gap-1 sm:grid-cols-2">
          <li v-for="c in p.categories" :key="c.id" class="flex flex-wrap items-center gap-2">{{ loc(c, 'name') }} <VerifyBadge :verified="c.verified" /></li>
        </ul>
      </div>

      <div>
        <h3 class="font-semibold">{{ $t('rules.sources') }}</h3>
        <ul class="mt-1 list-disc space-y-1 pl-5">
          <li v-for="s in p.sources" :key="s.url"><a :href="s.url" target="_blank" rel="noopener">{{ s.label }}<span class="sr-only"> {{ $t('common.opensNewTab') }}</span></a></li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { listPrograms, localized } from '~/lib/programs'
import { resolveDeadline } from '~/lib/schedule'
import type { DeadlineRule } from '~/lib/types'

const { t, locale } = useI18n()
useHead({ title: () => t('rules.title') })
const { date } = useFmt()
const programs = listPrograms()
const loc = (o: object, base: string) => localized(o as Record<string, unknown>, base, locale.value)
const deadlineWhen = (d: DeadlineRule, sy: string) => date(resolveDeadline(d, sy))
</script>
