<template>
  <section class="xestion-citas vista-acceso">
    <h4>👨‍⚕ Activación de médico</h4>

    <form class="citas-formulario acceso-formulario" @submit.prevent="activar">
      <div class="citas-grid">
        <div class="citas-campo citas-campo-ancho">
          <label for="movil-medico">Móvil:</label>
          <input
            id="movil-medico"
            v-model.trim="movil"
            type="tel"
            inputmode="numeric"
            pattern="[67][0-9]{8}"
            maxlength="9"
            placeholder="6xxxxxxxx ou 7xxxxxxxx"
            required
          >
        </div>
        <div class="citas-campo citas-campo-ancho">
          <label for="correo-medico">Correo electrónico:</label>
          <input
            id="correo-medico"
            v-model.trim="correo"
            type="email"
            placeholder="medico@sanidadteis.es"
            required
          >
        </div>
        <div class="citas-campo citas-campo-ancho">
          <label for="contrasinal-medico">Contraseña:</label>
          <div class="acceso-contrasinal">
            <input
              id="contrasinal-medico"
              v-model="contrasinal"
              :type="mostrar ? 'text' : 'password'"
              minlength="6"
              autocomplete="new-password"
              required
            >
            <button
              class="citas-boton-secundario acceso-boton-ver"
              type="button"
              :aria-pressed="mostrar"
              :aria-label="mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              @click="mostrar = !mostrar"
            >
              <svg
                v-if="mostrar"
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
          <label for="repetir-medico">Repetir contraseña:</label>
          <input
            id="repetir-medico"
            v-model="repetir"
            :type="mostrar ? 'text' : 'password'"
            minlength="6"
            autocomplete="new-password"
            required
          >
        </div>
      </div>

      <div class="citas-acciones-formulario">
        <button class="citas-boton-principal" type="submit" :disabled="enviando">
          {{ enviando ? "Activando..." : "Activar conta" }}
        </button>
      </div>

      <p v-if="mensaje" class="citas-aviso">{{ mensaje }}</p>
      <p v-if="error" class="citas-aviso" role="alert">{{ error }}</p>

      <p class="acceso-enlaces">
        <span>Xa tes conta?</span>
        <RouterLink class="acceso-enlace" to="/vista-acceso">Iniciar sesión</RouterLink>
      </p>
    </form>
  </section>
</template>

<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"
import { registroMedico } from "../api/auth"

const router = useRouter()
const movil = ref("")
const correo = ref("")
const contrasinal = ref("")
const repetir = ref("")
const mostrar = ref(false)
const enviando = ref(false)
const mensaje = ref("")
const error = ref("")

async function activar() {
  error.value = ""
  mensaje.value = ""
  if (!/^[67]\d{8}$/.test(movil.value)) {
    error.value = "O móvil debe ter 9 díxitos e comezar por 6 ou 7."
    return
  }
  if (contrasinal.value.length < 6) {
    error.value = "La contraseña debe tener al menos 6 caracteres."
    return
  }
  if (contrasinal.value !== repetir.value) {
    error.value = "Las contraseñas no coinciden."
    return
  }

  enviando.value = true
  try {
    const respuesta = await registroMedico(
      movil.value,
      correo.value.trim().toLowerCase(),
      contrasinal.value
    )
    mensaje.value = respuesta.mensaje
    contrasinal.value = ""
    repetir.value = ""
    setTimeout(() => router.push("/vista-acceso"), 1200)
  } catch (err) {
    error.value =
      err.response?.data?.mensaje ||
      err.response?.data?.message ||
      "No se pudo activar la cuenta."
  } finally {
    enviando.value = false
  }
}
</script>

<style scoped>
.acceso-contrasinal {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.acceso-contrasinal input {
  flex: 1;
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
.acceso-enlaces {
  display: flex;
  justify-content: center;
  gap: 0.3rem;
}
.acceso-enlace {
  color: #1b4965;
  font-weight: 600;
  text-decoration: underline;
}
</style>
