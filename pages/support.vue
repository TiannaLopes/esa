<template>
  <article class="card space-y-3 leading-relaxed">
    <h1>{{ $t('support.title') }}</h1>
    <template v-if="locale === 'es'">
      <h2>¿Esta app es de Step Up For Students o del estado?</h2>
      <p>No. ESA Copilot es independiente. Usted sigue enviando reembolsos y compras en el portal oficial (EMA, Odyssey, etc.). La app le ayuda a organizarse y le muestra qué escribir.</p>
      <h2>¿La categoría sugerida significa que mi compra está aprobada?</h2>
      <p>No. Es una suposición basada en palabras clave. Su organización de becas toma la decisión final. Revise las reglas del programa y la guía de compras oficial.</p>
      <h2>¿Cómo paso mis datos a un teléfono nuevo?</h2>
      <p>En Ajustes, descargue una copia de seguridad completa. En el teléfono nuevo, abra la app y elija "Restaurar desde una copia".</p>
      <h2>¿Por qué algunas reglas dicen "Verificar"?</h2>
      <p>Esas reglas aún no se han confirmado con el manual oficial de este año. Consulte la fuente antes de depender de ellas.</p>
      <h2>Contacto</h2>
      <p>Escríbanos a {{ config.supportEmail }}.</p>
    </template>
    <template v-else>
      <h2>Is this app from Step Up For Students or the state?</h2>
      <p>No. ESA Copilot is independent. You still submit reimbursements and purchases in the official portal (EMA, Odyssey, etc.). The app helps you stay organized and shows you what to type.</p>
      <h2>Does a suggested category mean my purchase is approved?</h2>
      <p>No. It's a guess based on keywords. Your scholarship organization makes the final decision. Check the program rules and the official purchasing guide.</p>
      <h2>How do I move my data to a new phone?</h2>
      <p>In Settings, download a full backup. On the new phone, open the app and choose "Restore from a backup".</p>
      <h2>Why do some rules say "Verify"?</h2>
      <p>Those rules haven't been confirmed against this year's official handbook yet. Check the source before relying on them.</p>
      <h2>Contact</h2>
      <p>Email us at {{ config.supportEmail }}.</p>
    </template>
  </article>
</template>

<script setup lang="ts">
const { t, locale } = useI18n()
useHead({ title: () => t('support.title') })
const config = useAppConfig()
</script>
