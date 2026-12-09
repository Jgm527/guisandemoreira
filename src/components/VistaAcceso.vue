<template>
  <!-- Pantalla de acceso con el mismo aspecto que el resto de formularios. -->
  <section class="xestion-citas vista-acceso">
    <h4>👤 Acceso</h4>

    <form
      class="citas-formulario acceso-formulario"
      @submit.prevent="handleSubmit"
    >
      <div class="citas-grid">
        <div class="citas-campo citas-campo-ancho">
          <label for="usuario-acceso">Usuario (DNI, correo ou móvil):</label>
          <input
            id="usuario-acceso"
            v-model.trim="usuario"
            type="text"
            placeholder="Usuario (DNI, correo ou móvil)"
            autocomplete="username"
            required
          >
        </div>

        <div class="citas-campo citas-campo-ancho">
          <label for="contrasinal-acceso">Contraseña:</label>
          <div class="acceso-contrasinal">
            <input
              id="contrasinal-acceso"
              v-model="contrasinal"
              :type="amosarContrasinal ? 'text' : 'password'"
              placeholder="Introduce la contraseña"
              autocomplete="current-password"
              required
            >
            <button
              class="citas-boton-secundario acceso-boton-ver"
              type="button"
              :aria-pressed="amosarContrasinal"
              :aria-label="amosarContrasinal ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              @click="amosarContrasinal = !amosarContrasinal"
            >
              <svg
                v-if="amosarContrasinal"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                v-else
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a14.8 14.8 0 0 1-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.1 0 2.1-.2 3-.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div class="citas-acciones-formulario">
        <button
          class="citas-boton-principal"
          type="submit"
          :disabled="cargando || !usuario || !contrasinal"
        >
          {{ cargando ? "Accedendo..." : "Acceder" }}
        </button>
      </div>

      <!-- Enlaces auxiliares: recuperacion de contraseña y alta de cuenta nueva. -->
      <p class="acceso-enlaces">
        <span>¿Has olvidado tu contraseña?</span>
        <a
          class="acceso-enlace"
          href="#"
          @click.prevent="avisoRecuperacion = true"
        >
          Recuperar
        </a>
      </p>

      <p class="acceso-enlaces">
        <span>¿No tienes cuenta?</span>
        <RouterLink
          class="acceso-enlace"
          to="/vista-registro"
        >
          Registrarse
        </RouterLink>
      </p>

      <p class="acceso-enlaces">
        <span>¿Es médico y aún no tiene contraseña?</span>
        <RouterLink class="acceso-enlace" to="/vista-activacion-medico">
          Activar cuenta
        </RouterLink>
      </p>

      <p
        v-if="avisoRecuperacion"
        class="citas-aviso"
      >
        La recuperación de contraseña todavía no está disponible.
      </p>

      <p
        v-if="mensaxe"
        class="citas-aviso"
      >
        {{ mensaxe }}
      </p>
    </form>
  </section>
</template>

<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { loginUsuario } from "../api/auth";
import { useAuthStore } from "../store/authStore";

// Datos del formulario y estado de visibilidad de la contraseña.
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const usuario = ref("");
const contrasinal = ref("");
const amosarContrasinal = ref(false);
const cargando = ref(false);
const mensaxe = ref("");
const avisoRecuperacion = ref(false);

async function handleSubmit() {
  mensaxe.value = "";

  const usuarioLimpio = usuario.value.trim();
  if (!usuarioLimpio || !contrasinal.value.trim()) {
    mensaxe.value = "Debes indicar usuario (DNI, correo ou móvil) e contrasinal.";
    return;
  }

  cargando.value = true;
  try {
    const data = await loginUsuario({
      usuario: usuarioLimpio,
      password: contrasinal.value,
    });

    if (!data?.token) {
      throw new Error("Non se recibiu un token de autenticación válido.");
    }

    // El store recibe un objeto con todos los datos de la sesion, no argumentos sueltos.
    authStore.setAuthData({
      dniusu: data.dniusu,
      mailusu: data.mailusu,
      rol: data.rol || "",
      token: data.token,
      doctor: data.doctor || null,
    });

    contrasinal.value = "";
    const redirect = route.query.redirect
    await router.push(typeof redirect === "string" && redirect.startsWith("/") ? redirect : "/");
  } catch (err) {
    mensaxe.value =
      err.response?.data?.message ||
      err.response?.data?.mensaje ||
      err.response?.data?.error ||
      err.message ||
      "Error ao iniciar sesión.";
  } finally {
    cargando.value = false;
  }
}
</script>

<style scoped>
/* El icono de visibilidad se coloca junto al campo, sin tapar el texto escrito. */
.acceso-contrasinal {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.acceso-boton-ver {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0.5rem;
  flex-shrink: 0;
}

.acceso-boton-ver svg {
  width: 1.25rem;
  height: 1.25rem;
}

.acceso-formulario {
  margin-inline: auto;
  max-width: 32rem;
}

/* Enlaces de navegacion entre acceso y registro. */
.acceso-enlaces {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  color: #555;
  font-size: 0.85rem;
  text-align: center;
}

.acceso-enlace {
  color: #1b4965;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.acceso-enlace:hover {
  color: #153c54;
}

.acceso-enlace:focus-visible {
  outline: 2px solid #1b4965;
  outline-offset: 2px;
}
</style>
