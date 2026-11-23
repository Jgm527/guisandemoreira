<template>
  <!-- Pantalla de acceso con el mismo aspecto que el resto de formularios. -->
  <section class="xestion-citas vista-acceso">
    <h4>🔐 Acceso al sistema</h4>

    <form
      class="citas-formulario acceso-formulario"
      @submit.prevent="acceder"
    >
      <div class="citas-grid">
        <div class="citas-campo citas-campo-ancho">
          <label for="usuario-acceso">Usuario:</label>
          <input
            id="usuario-acceso"
            v-model.trim="usuario"
            type="text"
            placeholder="Introduce tu usuario"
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
          :disabled="!usuario || !contrasinal"
        >
          Acceder
        </button>
      </div>

      <p
        v-if="mensaxe"
        class="citas-aviso"
      >
        {{ mensaxe }}
      </p>
      <p class="citas-aviso">
        Formulario de demostración: todavía no valida las credenciales contra el servidor.
      </p>
    </form>
  </section>
</template>

<script setup>
import { ref } from "vue"

// Datos del formulario y estado de visibilidad de la contraseña.
const usuario = ref("")
const contrasinal = ref("")
const amosarContrasinal = ref(false)
// Texto informativo que aparece tras enviar el formulario.
const mensaxe = ref("")

// No existe aun endpoint de autenticacion: se confirma la recepcion de los datos.
function acceder() {
  mensaxe.value = `Datos recibidos para el usuario "${usuario.value}".`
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
</style>
