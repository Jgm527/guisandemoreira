<template>
  <!-- Vista informativa enlazada desde el pie de pagina. Texto de demostracion. -->
  <main class="flex-1 rounded-lg bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.05)] sm:p-10">
    <section class="mx-auto max-w-3xl" aria-labelledby="aviso-legal-titulo">
      <h1 id="aviso-legal-titulo" class="mb-5 text-3xl font-bold tracking-tight text-[#183c4d] sm:text-4xl">
        Aviso legal
      </h1>

      <div class="space-y-4 text-base leading-7 text-[#52636b]">
        <p>
          Este sitio pertenece a Sanidad Teis y tiene una finalidad informativa:
          presentar los servicios del centro y permitir la gestión de pacientes,
          doctores y citas.
        </p>

        <h2 class="pt-2 text-xl font-bold text-[#183c4d]">
          Uso del sitio
        </h2>
        <p>
          La persona usuaria se compromete a utilizar la aplicación de forma
          correcta y a no introducir datos falsos ni datos de otras personas sin
          autorización.
        </p>

        <h2 class="pt-2 text-xl font-bold text-[#183c4d]">
          Propiedad intelectual
        </h2>
        <p>
          Los textos, las imágenes y el código de este proyecto se usan con fines
          educativos. No se permite su uso comercial sin permiso.
        </p>

        <h2 class="pt-2 text-xl font-bold text-[#183c4d]">
          Responsabilidad
        </h2>
        <p>
          La información de esta aplicación es de demostración. No sustituye el
          consejo de un profesional sanitario.
        </p>

        <p class="rounded-md bg-[#f1f7f8] p-4 text-sm">
          Este texto es contenido de demostración del proyecto didáctico y no
          constituye asesoramiento legal.
        </p>
      </div>
    </section>
  </main>
</template>

<!-- El contenido es estatico, asi que no requiere estado ni acciones. -->
<script setup></script>
