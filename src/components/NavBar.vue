<template>
  <!-- Navegacion principal; RouterLink cambia de pantalla sin recargar la aplicacion. -->
  <nav class="flex items-center justify-between gap-6 bg-[#1b4965] py-3 pl-24 pr-4 text-white max-[768px]:px-3">
    <div class="text-base leading-[normal] font-bold">XestiónApp</div>

    <!-- Zona derecha: menu movil, enlaces y desplegable de usuario. Es relativa para
         que los desplegables se anclen a los iconos y no al borde de la ventana. -->
    <div class="relative flex items-center gap-[1.25rem]">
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

      <!-- max-[768px]:* aplica cambios responsive; :class muestra u oculta la lista con isOpen.
           Cada enlace cierra el menu movil despues de elegir una seccion. -->
      <ul
        :class="isOpen ? 'max-[768px]:flex' : 'max-[768px]:hidden'"
        class="menu-principal m-0 flex list-none gap-[1.5rem] p-0"
      >
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/" @click="pecharMenuMovil">Inicio</RouterLink>
        </li>
        <li>
          <RouterLink
            class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]"
            to="/servicios"
            @click="pecharMenuMovil"
          >
            Servicios
          </RouterLink>
        </li>
        <li v-if="authStore.estaAutenticado && ['admin', 'doctor'].includes(authStore.rol)">
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/xestionPacientes" @click="pecharMenuMovil">Pacientes</RouterLink>
        </li>
        <li v-if="authStore.estaAutenticado && ['admin', 'doctor'].includes(authStore.rol)">
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/xestionDoctores" @click="pecharMenuMovil">Doctores</RouterLink>
        </li>
        <li v-if="authStore.estaAutenticado && ['admin', 'doctor'].includes(authStore.rol)">
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/citas" @click="pecharMenuMovil">Citas</RouterLink>
        </li>
        <li>
          <RouterLink class="font-medium text-white no-underline transition-colors hover:text-[#ffe66d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe66d] [&.router-link-active]:border-b-[0.2rem] [&.router-link-active]:border-[#ffe66d]" to="/empleo" @click="pecharMenuMovil">Empleo</RouterLink>
        </li>
      </ul>

      <!-- Icono de usuario: al pulsarlo despliega acceso, registro o la sesion abierta. -->
      <div ref="menuUsuario" class="relative">
        <button
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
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
            class="h-[1.05rem] w-[1.05rem]"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </button>

        <!-- Con sesion iniciada se muestra la cuenta y la opcion de cerrar sesion;
             sin sesion se ofrecen las pantallas de registro y acceso. -->
        <div
          v-if="menuUsuarioAberto"
          class="absolute right-0 top-[calc(100%+0.5rem)] z-20 min-w-[11rem] rounded-md border border-[#ddd] bg-white py-1 text-left shadow-[0_6px_18px_rgba(0,0,0,0.18)]"
        >
          <template v-if="authStore.estaAutenticado">
            <div class="border-b border-[#eee] px-3 py-2">
              <p class="m-0 text-sm leading-tight font-semibold text-[#333]">
                {{ authStore.nombreCompleto || authStore.mailusu || authStore.dniusu }}
              </p>
              <p class="m-0 text-xs leading-tight text-[#6b7780]">
                Rol: {{ etiquetaRol }}
              </p>
            </div>
            <button
              class="block w-full cursor-pointer border-0 bg-transparent px-3 py-1.5 text-left text-sm leading-tight text-[#333] transition-colors hover:bg-[#f0f0f0] focus-visible:bg-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1b4965]"
              type="button"
              @click="cerrarSesion"
            >
              Cerrar sesión
            </button>
          </template>
          <template v-else>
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
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from "../store/authStore"

const router = useRouter()
// Sesion guardada en el navegador: decide si el menu muestra acceso o salida.
const authStore = useAuthStore()

// Controla la visibilidad del menu movil y se enlaza al boton y a la lista de enlaces.
const isOpen = ref(false)
// Controla el desplegable del icono de usuario.
const menuUsuarioAberto = ref(false)
// Referencia al contenedor del desplegable para detectar clics fuera de el.
const menuUsuario = ref(null)

// Texto legible del rol guardado en la sesion; una cuenta sin coincidencia no tiene rol.
const etiquetaRol = computed(() => {
  const etiquetas = {
    admin: "Administrador",
    doctor: "Doctor",
    paciente: "Paciente",
  }

  return etiquetas[authStore.rol] ?? "Sin clasificar"
})

// Cierra el menu movil despues de elegir una seccion.
function pecharMenuMovil() {
  isOpen.value = false
}

// Borra la sesion del estado y del navegador y vuelve a la portada.
async function cerrarSesion() {
  authStore.logout()
  menuUsuarioAberto.value = false
  await router.push("/")
}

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
