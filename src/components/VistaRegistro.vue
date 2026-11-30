<template>
  <!-- Pantalla de registro con el mismo aspecto que el resto de formularios. -->
  <section class="xestion-citas vista-acceso">
    <h4>📋 Registro</h4>

    <form
      class="citas-formulario acceso-formulario"
      @submit.prevent="rexistrarse"
    >
      <div class="citas-grid">
        <div class="citas-campo citas-campo-ancho">
          <label for="dni-rexistro">DNI/NIE:</label>
          <input
            id="dni-rexistro"
            v-model.trim="dni"
            class="uppercase"
            :class="{ 'acceso-campo-erro': dniInvalido }"
            type="text"
            maxlength="9"
            placeholder="Ej.: 12345678Z"
            autocomplete="off"
            :aria-invalid="dniInvalido"
            required
          >
          <small
            v-if="dniInvalido"
            class="acceso-erro"
          >
            El DNI/NIE no es válido: revisa los números y la letra.
          </small>
        </div>

        <div class="citas-campo citas-campo-ancho">
          <label for="correo-rexistro">Correo electrónico:</label>
          <input
            id="correo-rexistro"
            v-model.trim="correo"
            :class="{ 'acceso-campo-erro': correoInvalido }"
            type="email"
            placeholder="exemplo@correo.com"
            autocomplete="email"
            :aria-invalid="correoInvalido"
            required
          >
          <small
            v-if="correoInvalido"
            class="acceso-erro"
          >
            Introduce un correo electrónico válido.
          </small>
        </div>

        <div class="citas-campo citas-campo-ancho">
          <label for="contrasinal-rexistro">Contraseña:</label>
          <div class="acceso-contrasinal">
            <input
              id="contrasinal-rexistro"
              v-model="contrasinal"
              :type="amosarContrasinal ? 'text' : 'password'"
              placeholder="Introduce la contraseña"
              autocomplete="new-password"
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

        <div class="citas-campo citas-campo-ancho">
          <label for="contrasinal-repetida-rexistro">Repetir contraseña:</label>
          <div class="acceso-contrasinal">
            <input
              id="contrasinal-repetida-rexistro"
              v-model="contrasinalRepetida"
              :class="{ 'acceso-campo-erro': contrasinaisDistintos }"
              :type="amosarRepetida ? 'text' : 'password'"
              placeholder="Repite la contraseña"
              autocomplete="new-password"
              :aria-invalid="contrasinaisDistintos"
              required
            >
            <button
              class="citas-boton-secundario acceso-boton-ver"
              type="button"
              :aria-pressed="amosarRepetida"
              :aria-label="amosarRepetida ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              @click="amosarRepetida = !amosarRepetida"
            >
              <svg
                v-if="amosarRepetida"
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
          <small
            v-if="contrasinaisDistintos"
            class="acceso-erro"
          >
            Las contraseñas no coinciden.
          </small>
        </div>
      </div>

      <div class="citas-acciones-formulario">
        <button
          class="citas-boton-principal"
          type="submit"
          :disabled="!formularioValido"
        >
          Registrarse
        </button>
      </div>

      <p
        v-if="mensaxe"
        class="citas-aviso"
      >
        {{ mensaxe }}
      </p>

      <!-- Enlace de vuelta a la pantalla de acceso para quien ya tiene cuenta. -->
      <p class="acceso-enlaces">
        <span>¿Ya tienes cuenta?</span>
        <RouterLink
          class="acceso-enlace"
          to="/vista-acceso"
        >
          Iniciar sesión
        </RouterLink>
      </p>
    </form>
  </section>
</template>

<script setup>
import { computed, ref } from "vue"

// Datos del formulario y estado de visibilidad de cada contraseña.
const dni = ref("")
const correo = ref("")
const contrasinal = ref("")
const contrasinalRepetida = ref("")
const amosarContrasinal = ref(false)
const amosarRepetida = ref(false)
// Texto informativo que aparece tras enviar el formulario.
const mensaxe = ref("")

const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE"

// Acepta DNI (8 digitos + letra) y NIE (X/Y/Z + 7 digitos + letra), comprobando
// la letra de control en ambos casos.
function validarDniNie(valor) {
  const limpio = String(valor ?? "").trim().toUpperCase()

  if (/^\d{8}[A-Z]$/.test(limpio)) {
    return limpio.charAt(8) === LETRAS_DNI[Number(limpio.slice(0, 8)) % 23]
  }

  if (/^[XYZ]\d{7}[A-Z]$/.test(limpio)) {
    const numero = Number(
      limpio
        .replace(/^X/, "0")
        .replace(/^Y/, "1")
        .replace(/^Z/, "2")
        .slice(0, 8)
    )

    return limpio.charAt(8) === LETRAS_DNI[numero % 23]
  }

  return false
}

// Solo se avisa cuando el campo ya tiene contenido.
const dniInvalido = computed(() => dni.value !== "" && !validarDniNie(dni.value))
const correoInvalido = computed(
  () => correo.value !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value)
)
const contrasinaisDistintos = computed(
  () => contrasinalRepetida.value !== "" && contrasinal.value !== contrasinalRepetida.value
)

const formularioValido = computed(
  () =>
    validarDniNie(dni.value) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value) &&
    contrasinal.value !== "" &&
    contrasinal.value === contrasinalRepetida.value
)

// No existe aun endpoint de registro: se confirma la recepcion de los datos.
function rexistrarse() {
  if (!formularioValido.value) {
    return
  }

  mensaxe.value = `Datos recibidos para el DNI/NIE "${dni.value}" y el correo "${correo.value}".`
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

/* Mensajes de validacion de cada campo. */
.acceso-erro {
  color: #e3342f;
  font-size: 0.85rem;
}

.acceso-campo-erro {
  border: 2px solid #e3342f;
  background: rgba(227, 52, 47, 0.15);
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
