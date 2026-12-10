<template>
  <!-- Pie compartido con enlaces legales y el ano calculado en tiempo de renderizado. -->
  <footer
    class="mt-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-1 bg-[#1b4965] px-24 py-3 text-center text-[0.9rem] leading-normal text-white max-[768px]:flex-col max-[768px]:gap-y-2 max-[768px]:px-4"
  >
    <!-- Utilidades Tailwind aplican el color de marca y el cambio responsive del pie. -->
    <ul class="m-0 flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-1 p-0 text-[#f9d342]">
      <li>
        <router-link
          to="/empleo"
          class="text-[#f9d342] no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d]"
        >
          Empleo
        </router-link>
      </li>
      <li>
        <router-link
          to="/sobrenos"
          class="text-[#f9d342] no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d]"
        >
          Sobre nós
        </router-link>
      </li>
      <li>
        <router-link
          to="/avisolegal"
          target="_blank"
          class="text-[#f9d342] no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d]"
        >
          Aviso Legal
        </router-link>
      </li>
    </ul>
    <p class="m-0">© {{ new Date().getFullYear() }} XestiónApp — Desenvolvido en Vue 3</p>
  </footer>
</template>

<!-- No usa estado ni metodos: los enlaces son estaticos y el ano se obtiene con JavaScript. -->
<script setup></script>
