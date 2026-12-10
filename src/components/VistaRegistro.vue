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
          <small
            v-if="contrasinalCurta"
            class="acceso-erro"
          >
            La contraseña debe tener al menos 6 caracteres.
          </small>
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

      <div class="consentimiento-privacidad">
        <label for="aceptar-privacidad">
          <input
            id="aceptar-privacidad"
            v-model="aceptaPrivacidad"
            type="checkbox"
            required
          >
          Aceptar la
          <RouterLink
            class="acceso-enlace"
            to="/politica-privacidad"
            target="_blank"
            rel="noopener noreferrer"
          >
            Política de Privacidad y Confidencialidad
          </RouterLink>
        </label>
      </div>

      <div class="citas-acciones-formulario">
        <!-- El boton se desactiva solo mientras se envia la peticion; el formulario
             valida los datos e informa del motivo cuando algo no es correcto. -->
        <button
          class="citas-boton-principal"
          type="submit"
          :disabled="enviando"
        >
          {{ enviando ? "Creando cuenta..." : "Registrarse" }}
        </button>
      </div>

      <p
        v-if="erro"
        class="citas-aviso"
        role="alert"
      >
        {{ erro }}
      </p>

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

      <p class="acceso-enlaces">
        <span>¿Es médico y aún no tiene contraseña?</span>
        <RouterLink class="acceso-enlace" to="/vista-activacion-medico">
          Activar cuenta
        </RouterLink>
      </p>
    </form>
  </section>
</template>

<script setup>
import { computed, ref } from "vue"
import { registroUsuario } from "../api/auth"

// Datos del formulario y estado de visibilidad de cada contraseña.
const dni = ref("")
const correo = ref("")
const contrasinal = ref("")
const contrasinalRepetida = ref("")
const aceptaPrivacidad = ref(false)
const amosarContrasinal = ref(false)
const amosarRepetida = ref(false)
// Mensajes de resultado: uno para el exito y otro para el error.
const mensaxe = ref("")
const erro = ref("")
// Bloquea el boton mientras el servidor responde.
const enviando = ref(false)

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

// Formato basico de correo; el servidor vuelve a comprobarlo.
function validarMail(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor ?? "").trim())
}

// Solo se avisa cuando el campo ya tiene contenido.
const dniInvalido = computed(() => dni.value !== "" && !validarDniNie(dni.value))
const correoInvalido = computed(() => correo.value !== "" && !validarMail(correo.value))
const contrasinalCurta = computed(
  () => contrasinal.value !== "" && contrasinal.value.length < 6
)
const contrasinaisDistintos = computed(
  () => contrasinalRepetida.value !== "" && contrasinal.value !== contrasinalRepetida.value
)

const formularioValido = computed(
  () =>
    validarDniNie(dni.value) &&
    validarMail(correo.value) &&
    contrasinal.value.length >= 6 &&
    contrasinal.value === contrasinalRepetida.value &&
    aceptaPrivacidad.value
)

// Envia el alta al servidor y muestra el resultado. El servidor comprueba los
// formatos, la unicidad del DNI/NIE y del correo, y asigna el rol de la cuenta.
async function rexistrarse() {
  erro.value = ""
  mensaxe.value = ""

  if (!formularioValido.value) {
    erro.value = motivoInvalido()
    return
  }

  enviando.value = true

  try {
    const resposta = await registroUsuario(
      dni.value.trim().toUpperCase(),
      correo.value.trim().toLowerCase(),
      contrasinal.value,
      aceptaPrivacidad.value
    )

    mensaxe.value = resposta?.mensaje || "Cuenta creada correctamente."
    // Las contraseñas no se conservan en memoria despues del alta.
    contrasinal.value = ""
    contrasinalRepetida.value = ""
  } catch (error) {
    erro.value =
      error.response?.data?.mensaje ||
      error.response?.data?.message ||
      error.response?.data?.error ||
      "No se pudo crear la cuenta."
  } finally {
    enviando.value = false
  }
}

// Devuelve el primer problema del formulario para indicarselo al usuario.
function motivoInvalido() {
  if (!validarDniNie(dni.value)) {
    return "El DNI/NIE no es válido: revisa los números y la letra."
  }

  if (!validarMail(correo.value)) {
    return "Introduce un correo electrónico válido."
  }

  if (contrasinal.value.length < 6) {
    return "La contraseña debe tener al menos 6 caracteres."
  }

  if (contrasinal.value !== contrasinalRepetida.value) {
    return "Las contraseñas no coinciden."
  }

  if (!aceptaPrivacidad.value) {
    return "Debes aceptar la Política de Privacidad y Confidencialidad."
  }

  return ""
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

.consentimiento-privacidad {
  display: flex;
  justify-content: center;
  text-align: center;
}

.consentimiento-privacidad label {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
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
