<template>
  <section class="xestion-citas vista-acceso">
    <h4>💼 Emprego</h4>

    <form class="citas-formulario" @submit.prevent="enviarFormulario">
      <div class="citas-grid">
        <div class="citas-campo">
          <label for="empleo-nombre">Nome:</label>
          <input id="empleo-nombre" v-model.trim="datos.nombre" type="text" required>
        </div>
        <div class="citas-campo">
          <label for="empleo-apellidos">Apelidos:</label>
          <input id="empleo-apellidos" v-model.trim="datos.apellidos" type="text" required>
        </div>
        <div class="citas-campo">
          <label for="empleo-email">Correo electrónico:</label>
          <input id="empleo-email" v-model.trim="datos.email" type="email">
        </div>
        <div class="citas-campo">
          <label for="empleo-telefono">Teléfono:</label>
          <input id="empleo-telefono" v-model.trim="datos.telefono" type="tel">
        </div>
        <div class="citas-campo citas-campo-motivo">
          <label for="empleo-puesto">Posto solicitado:</label>
          <input id="empleo-puesto" v-model.trim="datos.puesto" type="text">
        </div>
        <div class="citas-campo citas-campo-ancho">
          <label for="empleo-observaciones">Observacións:</label>
          <textarea id="empleo-observaciones" v-model.trim="datos.observaciones" rows="4"></textarea>
        </div>
        <div class="citas-campo citas-campo-ancho">
          <label for="empleo-pdf">Currículum en PDF:</label>
          <input
            id="empleo-pdf"
            ref="inputArchivo"
            type="file"
            accept="application/pdf,.pdf"
            required
            @change="seleccionarArchivo"
          >
          <p v-if="archivoSeleccionado" class="citas-aviso">
            Archivo seleccionado: {{ archivoSeleccionado.name }}
          </p>
        </div>
      </div>

      <div class="citas-acciones-formulario">
        <button class="citas-boton-principal" type="submit" :disabled="enviando">
          {{ enviando ? "Enviando..." : "Enviar candidatura" }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from "vue"
import { subirCurriculum } from "../api/empleo"
import { alertaError, alertaExito } from "../utils/alertas"

const datos = reactive({
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
  puesto: "",
  observaciones: ""
})
const archivoSeleccionado = ref(null)
const inputArchivo = ref(null)
const enviando = ref(false)

function seleccionarArchivo(event) {
  const archivo = event.target.files?.[0]
  const extensionPdf = archivo ? /\.pdf$/i.test(archivo.name) : false
  if (!archivo || (archivo.type !== "application/pdf" && !extensionPdf) || archivo.size > 5 * 1024 * 1024) {
    event.target.value = ""
    archivoSeleccionado.value = null
    alertaError("Selecciona un PDF de 5 MB como máximo.")
    return
  }
  archivoSeleccionado.value = archivo
}

function limpiarFormulario() {
  Object.assign(datos, {
    nombre: "",
    apellidos: "",
    email: "",
    telefono: "",
    puesto: "",
    observaciones: ""
  })
  archivoSeleccionado.value = null
  if (inputArchivo.value) inputArchivo.value.value = ""
}

async function enviarFormulario() {
  if (!datos.nombre || !datos.apellidos || !archivoSeleccionado.value) {
    alertaError("Indica nombre, apellidos y currículum.")
    return
  }

  enviando.value = true
  try {
    const respuesta = await subirCurriculum({
      ...datos,
      archivo: archivoSeleccionado.value
    })
    await alertaExito(respuesta.mensaje, "Currículum recibido")
    limpiarFormulario()
  } catch (error) {
    alertaError(
      error.response?.data?.mensaje ||
      "No se pudo enviar la candidatura. Comprueba la conexión."
    )
  } finally {
    enviando.value = false
  }
}
</script>
