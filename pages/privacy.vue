<template>
  <article class="card space-y-3 leading-relaxed">
    <h1>{{ $t('privacy.title') }}</h1>
    <template v-if="locale === 'es'">
      <p class="text-sm text-slate-600">Vigente desde el 12 de diciembre de 2026</p>
      <h2>Resumen</h2>
      <p>ESA Copilot no recopila sus datos. Todo lo que escribe o fotografía (estudiantes, recibos, fechas límite, sesiones de terapia) se guarda solo en el almacenamiento de su dispositivo. No tenemos servidores que reciban su información.</p>
      <h2>Qué guarda la app en su dispositivo</h2>
      <ul class="list-disc pl-5">
        <li>Nombre, grado, condado, programa y monto de beca de cada estudiante.</li>
        <li>Recibos: tienda, fecha, monto, descripción, categoría, estado y la foto o PDF que usted agregue.</li>
        <li>Fechas límite, depósitos esperados y sesiones de terapia.</li>
        <li>Su preferencia de recordatorios. Si los activa, los recordatorios se programan en el propio teléfono; no pasan por ningún servidor.</li>
      </ul>
      <p>Nunca pedimos fechas de nacimiento, números de Seguro Social, diagnósticos ni datos bancarios.</p>
      <h2>Qué no hacemos</h2>
      <p>No usamos analíticas, publicidad, rastreo ni cookies de terceros. No vendemos ni compartimos datos. La única cookie es la que recuerda su idioma.</p>
      <h2>Copias de seguridad y exportaciones</h2>
      <p>Si descarga una copia de seguridad o un CSV, el archivo queda bajo su control. Guárdelo en un lugar seguro.</p>
      <h2>Niños</h2>
      <p>La app está dirigida a padres y tutores, no a niños. Solo guarda el nombre del estudiante y datos escolares básicos, y únicamente en su dispositivo.</p>
      <h2>Cómo borrar sus datos</h2>
      <p>Use Ajustes → "Eliminar todos los datos de este dispositivo", o desinstale la app.</p>
      <h2>Enlaces externos</h2>
      <p>Los enlaces a portales y fuentes oficiales abren sitios de terceros con sus propias políticas.</p>
      <h2>Contacto</h2>
      <p>{{ config.supportEmail }}</p>
    </template>
    <template v-else>
      <p class="text-sm text-slate-600">Effective December 12, 2026</p>
      <h2>Summary</h2>
      <p>ESA Copilot does not collect your data. Everything you enter or photograph (students, receipts, deadlines, therapy sessions) is stored only in your device's storage. We have no servers that receive your information.</p>
      <h2>What the app stores on your device</h2>
      <ul class="list-disc pl-5">
        <li>Each student's first name, grade, county, program and award amount.</li>
        <li>Receipts: store, date, amount, description, category, status, and any photo or PDF you add.</li>
        <li>Deadlines, expected deposits and therapy sessions.</li>
        <li>Your reminder setting. If you turn reminders on, they are scheduled by the phone itself and never go through a server.</li>
      </ul>
      <p>We never ask for birth dates, Social Security numbers, diagnoses or bank details.</p>
      <h2>What we don't do</h2>
      <p>No analytics, advertising, tracking or third-party cookies. We don't sell or share data. The only cookie remembers your language.</p>
      <h2>Backups and exports</h2>
      <p>If you download a backup or CSV, that file is under your control. Keep it somewhere safe.</p>
      <h2>Children</h2>
      <p>The app is for parents and guardians, not children. It stores only a student's first name and basic school details, and only on your device.</p>
      <h2>Deleting your data</h2>
      <p>Use Settings → "Delete all data on this device", or uninstall the app.</p>
      <h2>External links</h2>
      <p>Links to portals and official sources open third-party sites with their own policies.</p>
      <h2>Contact</h2>
      <p>{{ config.supportEmail }}</p>
    </template>
  </article>
</template>

<script setup lang="ts">
const { t, locale } = useI18n()
useHead({ title: () => t('privacy.title') })
const config = useAppConfig()
</script>
