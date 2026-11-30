<template>
  <!-- Navegacion principal; RouterLink cambia de pantalla sin recargar la aplicacion. -->
  <nav class="flex items-center justify-between bg-[#1b4965] px-24 py-[0.1rem] text-white">
    <div class="text-base leading-[normal] font-bold">XestiónApp</div>

    <!-- Zona derecha: menu movil, enlaces y desplegable de usuario. Es relativa para
         que los desplegables se anclen a los iconos y no al borde de la ventana. -->
    <div class="relative flex items-center gap-[0.8rem]">
      <!-- isOpen del script controla el menu movil y se refleja tambien en aria-expanded. -->
      <button
        class="hidden border-0 bg-transparent text-2xl leading-[normal] text-white max-[768px]:block"
        type="button"
        aria-label="Abrir"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        ☰
      </button>

      <!-- max-[768px]:* aplica cambios responsive; :class muestra u oculta la lista con isOpen. -->
      <ul
        :class="isOpen ? 'max-[768px]:flex' : 'max-[768px]:hidden'"
        class="menu-principal m-0 flex list-none gap-[0.8rem] p-0"
      >
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/">Inicio</RouterLink>
        </li>
        <li>
          <RouterLink
            class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]"
            to="/servicios"
          >
            Servicios
          </RouterLink>
        </li>
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/xestionPacientes">Pacientes</RouterLink>
        </li>
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/xestionDoctores">Doctores</RouterLink>
        </li>
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/citas">Citas</RouterLink>
        </li>
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/sobrenos">Sobre nós</RouterLink>
        </li>
      </ul>

      <!-- Icono de usuario: al pulsarlo despliega las pantallas de acceso y registro. -->
      <div ref="menuUsuario" class="relative">
        <button
          class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          type="button"
          aria-label="Menú de usuario"
          aria-haspopup="true"
          :aria-expanded="menuUsuarioAberto"
          @click="menuUsuarioAberto = !menuUsuarioAberto"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="h-5 w-5"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </button>

        <!-- El desplegable se ancla al boton y se cierra al elegir una opcion. -->
        <div
          v-if="menuUsuarioAberto"
          class="absolute right-0 top-[calc(100%+0.5rem)] z-20 min-w-[9rem] rounded-md border border-[#ddd] bg-white py-1 text-left shadow-[0_6px_18px_rgba(0,0,0,0.18)]"
        >
          <RouterLink
            class="block px-3 py-1.5 text-sm leading-tight text-[#333] no-underline transition-colors hover:bg-[#f0f0f0] focus-visible:bg-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1b4965] [&.router-link-active]:bg-[#eef4f8] [&.router-link-active]:font-semibold"
            to="/vista-registro"
            @click="menuUsuarioAberto = false"
          >
            Registro
          </RouterLink>
          <RouterLink
            class="block px-3 py-1.5 text-sm leading-tight text-[#333] no-underline transition-colors hover:bg-[#f0f0f0] focus-visible:bg-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1b4965] [&.router-link-active]:bg-[#eef4f8] [&.router-link-active]:font-semibold"
            to="/vista-acceso"
            @click="menuUsuarioAberto = false"
          >
            Acceso
          </RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue"

// Controla la visibilidad del menu movil y se enlaza al boton y a la lista de enlaces.
const isOpen = ref(false)
// Controla el desplegable del icono de usuario.
const menuUsuarioAberto = ref(false)
// Referencia al contenedor del desplegable para detectar clics fuera de el.
const menuUsuario = ref(null)

// Cierra el desplegable cuando se pulsa en cualquier otro punto de la pagina.
function pecharMenuUsuario(event) {
  if (menuUsuario.value && !menuUsuario.value.contains(event.target)) {
    menuUsuarioAberto.value = false
  }
}

onMounted(() => document.addEventListener("click", pecharMenuUsuario))
onBeforeUnmount(() => document.removeEventListener("click", pecharMenuUsuario))
</script>

<style scoped>
/* En pantallas pequenas el menu principal se convierte en un desplegable con el
   mismo aspecto que el del icono de usuario: fondo blanco, items compactos y
   resaltado de la opcion activa en lugar del subrayado amarillo. */
@media (max-width: 768px) {
  .menu-principal {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    z-index: 20;
    min-width: 9rem;
    flex-direction: column;
    gap: 0;
    padding: 0.25rem 0;
    border: 1px solid #ddd;
    border-radius: 0.375rem;
    background: #fff;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
    text-align: left;
  }

  .menu-principal a {
    display: block;
    padding: 0.375rem 0.75rem;
    color: #333;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1.25;
    text-decoration: none;
  }

  .menu-principal a:hover {
    background: #f0f0f0;
    color: #333;
  }

  .menu-principal a.router-link-active {
    border-bottom-width: 0;
    background: #eef4f8;
    font-weight: 600;
  }
}
</style>
