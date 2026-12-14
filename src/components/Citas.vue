<template>
  <!-- Gestiona altas, ediciones, consultas y eliminaciones de citas medicas. -->
  <section class="xestion-citas">
    <template v-if="authStore.esPaciente">
      <div class="paciente-citas-cabecera">
        <div>
          <p class="paciente-citas-eyebrow">Área personal</p>
          <h4>Mis citas</h4>
        </div>
        <button
          class="citas-boton-informe citas-boton-actualizar"
          type="button"
          title="Actualizar citas"
          aria-label="Actualizar citas"
          :disabled="cargando"
          @click="cargarDatos"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 7v5h-5M4 17v-5h5M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
          </svg>
        </button>
      </div>

      <section
        v-if="perfilPaciente"
        class="paciente-ficha"
        aria-labelledby="paciente-ficha-titulo"
      >
        <div class="paciente-ficha-identidad">
          <span class="paciente-ficha-iniciales" aria-hidden="true">{{ inicialesPaciente }}</span>
          <div>
            <p class="paciente-citas-eyebrow">Datos del paciente</p>
            <h5 id="paciente-ficha-titulo">{{ perfilPaciente.nomepac }} {{ perfilPaciente.apelpac }}</h5>
            <p>{{ perfilPaciente.dnipac }}</p>
          </div>
        </div>
        <dl class="paciente-ficha-datos">
          <div><dt>Fecha de nacimiento</dt><dd>{{ perfilPaciente.nacipac || "No indicada" }}</dd></div>
          <div><dt>Teléfono</dt><dd>{{ perfilPaciente.movilpac || "No indicado" }}</dd></div>
          <div><dt>Correo</dt><dd>{{ perfilPaciente.mailpac || "No indicado" }}</dd></div>
          <div><dt>Dirección</dt><dd>{{ perfilPaciente.dirpac || "No indicada" }}</dd></div>
          <div><dt>Municipio</dt><dd>{{ perfilPaciente.munipac || "No indicado" }}</dd></div>
          <div><dt>Provincia</dt><dd>{{ perfilPaciente.propac || "No indicada" }}</dd></div>
        </dl>
      </section>

      <p v-if="cargando" class="citas-mensaje-lista">Cargando tus citas...</p>
      <p v-else-if="errorPaciente" class="citas-aviso">{{ errorPaciente }}</p>
      <section v-else class="paciente-citas-listado" aria-labelledby="paciente-citas-titulo">
        <p v-if="!citas.length" class="citas-mensaje-lista">No tienes citas registradas.</p>
        <section
          v-for="grupo in gruposCitasPaciente"
          :key="grupo.clave"
          class="paciente-citas-grupo"
          :class="`paciente-citas-grupo-${grupo.clave}`"
          :aria-label="grupo.titulo"
        >
          <h6 class="paciente-citas-grupo-titulo">{{ grupo.titulo }} <span>{{ grupo.citas.length }}</span></h6>
          <button
            v-for="item in grupo.citas"
            :key="item._id"
            class="paciente-cita-resumen"
            :class="{ 'paciente-cita-resumen-pasada': grupo.clave === 'anteriores' }"
            type="button"
            @click="citaSeleccionada = item"
          >
            <span class="paciente-cita-fecha">
              <strong>{{ formatearFecha(item.fecha) }}</strong>
              <span>{{ item.hora }}</span>
            </span>
            <span class="paciente-cita-texto">
              <strong>{{ nombreDoctor(item.doctorId) }}</strong>
              <span>{{ item.motivo }}</span>
            </span>
            <span class="paciente-cita-estado" :data-estado="item.estado">{{ etiquetaEstado(item.estado) }}</span>
            <span class="paciente-cita-abrir">Ver detalles</span>
          </button>
        </section>
      </section>

      <div
        v-if="citaSeleccionada"
        class="paciente-modal-fondo"
        role="presentation"
        @click.self="citaSeleccionada = null"
      >
        <section
          class="paciente-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paciente-modal-titulo"
        >
          <header class="paciente-modal-cabecera">
            <div>
              <p class="paciente-citas-eyebrow">Detalle de la cita</p>
              <h5 id="paciente-modal-titulo">{{ formatearFecha(citaSeleccionada.fecha) }} · {{ citaSeleccionada.hora }}</h5>
            </div>
            <button class="paciente-modal-cerrar" type="button" aria-label="Cerrar detalles" autofocus @click="citaSeleccionada = null">×</button>
          </header>
          <dl class="paciente-modal-datos">
            <div><dt>Doctor</dt><dd>{{ nombreDoctor(citaSeleccionada.doctorId) }}</dd></div>
            <div><dt>Especialidad</dt><dd>{{ especialidadDoctor(citaSeleccionada.doctorId) }}</dd></div>
            <div><dt>Estado</dt><dd>{{ etiquetaEstado(citaSeleccionada.estado) }}</dd></div>
            <div><dt>Precio</dt><dd>{{ formatearPrecio(citaSeleccionada.tarifa) }}</dd></div>
            <div class="paciente-modal-ancho"><dt>Motivo</dt><dd>{{ citaSeleccionada.motivo || "No indicado" }}</dd></div>
            <div class="paciente-modal-ancho"><dt>Diagnóstico</dt><dd>{{ citaSeleccionada.diagnostico || "Pendiente de registrar" }}</dd></div>
            <div class="paciente-modal-ancho"><dt>Tratamiento</dt><dd>{{ citaSeleccionada.tratamento || "Pendiente de registrar" }}</dd></div>
          </dl>
        </section>
      </div>
    </template>

    <template v-else>
    <h4>🗓️ Xestión de citas</h4>

    <!-- Sin selección no hay nada que consultar, salvo que se pidan todas las citas. -->
    <p
      v-if="!pacienteStore.dnipac && !doctorStore.idDoctor && !editando"
      class="citas-aviso"
    >
      Selecciona un paciente o un doctor en su pestaña para consultar sus citas, o marca
      "Listar todas" para ver las citas de todo el sistema.
    </p>

    <!-- El formulario solo aparece cuando hay una seleccion con la que crear o editar. -->
    <template v-if="pacienteStore.dnipac || doctorStore.idDoctor || editando">
      <p
        v-if="(!pacienteStore.dnipac || !doctorStore.idDoctor) && !editando"
        class="citas-aviso"
      >
        Puedes consultar las citas con una selección. Para crear o editar una cita,
        selecciona un paciente y un doctor.
      </p>

      <!-- El submit llama a guardarCita(); cita y formularioValido se definen en el script. -->
      <form
        class="citas-formulario"
        @submit.prevent="guardarCita"
      >
        <!-- Cada control enlaza con una propiedad del objeto reactivo cita. -->
        <div class="citas-grid">
          <div class="citas-campo">
            <label for="id-cita">ID cita:</label>
            <input
              id="id-cita"
              :value="cita._id || 'Se genera al guardar'"
              class="centrado"
              type="text"
              disabled
            >
          </div>

          <div class="citas-campo">
            <label for="paciente-cita">Paciente:</label>
            <select
              id="paciente-cita"
              class="centrado"
              :value="pacienteCita"
              disabled
            >
              <option
                v-if="!pacienteCita"
                value=""
              >
                Selecciona un paciente en su pestaña
              </option>
              <option
                v-else
                :value="pacienteCita"
              >
                {{ nombrePaciente(pacienteCita) }} — {{ pacienteCita }}
              </option>
            </select>
          </div>

          <div class="citas-campo">
            <label for="doctor-cita">Doctor:</label>
            <select
              id="doctor-cita"
              :value="doctorCita"
              disabled
            >
              <option
                v-if="!doctorCita"
                value=""
              >
                Selecciona un doctor en su pestaña
              </option>
              <option
                v-else
                :value="doctorCita"
              >
                {{ nombreDoctor(doctorCita) }} — {{ especialidadDoctor(doctorCita) }}
              </option>
            </select>
          </div>

          <div class="citas-campo">
            <label for="fecha-cita">Fecha:</label>
            <input
              id="fecha-cita"
              v-model="cita.fecha"
              type="date"
              required
            >
          </div>

          <div class="citas-campo">
            <label for="hora-cita">Hora:</label>
            <input
              id="hora-cita"
              v-model="cita.hora"
              type="time"
              required
            >
          </div>

          <div class="citas-campo">
            <label for="estado-cita">Estado:</label>
            <select
              id="estado-cita"
              v-model="cita.estado"
              required
            >
              <option value="pendente">
                Pendiente
              </option>
              <option value="confirmada">
                Confirmada
              </option>
              <option value="realizada">
                Realizada
              </option>
              <option value="cancelada">
                Cancelada
              </option>
            </select>
          </div>

          <div class="citas-campo">
            <label for="precio-cita">Precio (€):</label>
            <input
              id="precio-cita"
              v-model.number="cita.tarifa"
              class="centrado"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              required
            >
          </div>

          <div class="citas-campo citas-campo-motivo">
            <label for="motivo-cita">Motivo de la cita:</label>
            <input
              id="motivo-cita"
              v-model.trim="cita.motivo"
              type="text"
              maxlength="250"
              required
              placeholder="Describe brevemente el motivo"
            >
          </div>

          <div class="citas-campo citas-campo-ancho">
            <label for="diagnostico-cita">Diagnóstico:</label>
            <textarea
              id="diagnostico-cita"
              v-model.trim="cita.diagnostico"
              rows="3"
              maxlength="1000"
              placeholder="Diagnóstico de la consulta"
            />
          </div>

          <div class="citas-campo citas-campo-ancho">
            <label for="tratamiento-cita">Tratamiento:</label>
            <textarea
              id="tratamiento-cita"
              v-model.trim="cita.tratamento"
              rows="3"
              maxlength="1000"
              placeholder="Tratamiento indicado al paciente"
            />
          </div>
        </div>

        <!-- El aviso depende de la lista de doctores obtenida desde la API. -->
        <p
          v-if="!cargando && !doctores.length"
          class="citas-aviso"
        >
          Primero debes registrar al menos un doctor para poder crear una cita.
        </p>

        <div class="citas-acciones-formulario">
          <!-- El estado de edicion y la validacion del script cambian el texto y disponibilidad. -->
          <button
            class="citas-boton-principal"
            type="submit"
            :disabled="guardando || !formularioValido"
          >
            Guardar
          </button>
          <button
            v-if="editando"
            class="citas-boton-secundario"
            type="button"
            @click="limpiarFormulario"
          >
            Cancelar
          </button>
          <button
            v-else
            class="citas-boton-secundario"
            type="button"
            @click="limpiarSeleccion"
          >
            Limpiar
          </button>
        </div>
      </form>
    </template>

    <div class="citas-cabecera-lista">
      <h4>📋 Listado de citas<span v-if="listarTodas"> (todas)</span></h4>
      <!-- Cambia entre las citas filtradas por paciente/doctor y todas las del sistema. -->
      <label
        class="citas-filtro-todas"
        for="listar-todas"
      >
        <input
          id="listar-todas"
          v-model="listarTodas"
          type="checkbox"
        >
        Listar todas
      </label>
      <button
        class="citas-boton-informe"
        type="button"
        title="Exportar"
        aria-label="Exportar"
        :disabled="cargando || citas.length === 0"
        @click="exportarCitas"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <path d="M6 14h12v7H6zM18 12h.01" />
        </svg>
      </button>
      <!-- Actualiza las citas del paciente seleccionado y el catalogo de doctores. -->
      <button
        class="citas-boton-informe citas-boton-actualizar"
        type="button"
        title="Actualizar"
        aria-label="Actualizar"
        :disabled="cargando"
        :class="{ 'animate-spin': cargando }"
        @click="cargarDatos"
      >
        <svg
          aria-hidden="true"
          class="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M20 7v5h-5" />
          <path d="M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
        </svg>
      </button>
    </div>

    <!-- Estados alternativos de la lista: carga, tabla con datos o mensaje vacio. -->
    <p
      v-if="cargando"
      class="citas-mensaje-lista"
    >
      Cargando citas...
    </p>
    <div
      v-else-if="citas.length"
      class="citas-tabla-wrapper"
    >
      <table>
        <thead>
          <tr>
            <th>Fecha y hora</th>
            <th>Paciente</th>
            <th>Doctor</th>
            <th>Motivo</th>
            <th>Diagnóstico</th>
            <th>Tratamiento</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <!-- citas procede de la API; las funciones del script convierten relaciones y estados. -->
          <tr
            v-for="item in citas"
            :key="item._id"
          >
            <td>{{ formatearFecha(item.fecha) }} · {{ item.hora }}</td>
            <td>{{ nombrePaciente(item.pacienteDNI) }}</td>
            <td>{{ nombreDoctor(item.doctorId) }}</td>
            <td>{{ item.motivo }}</td>
            <td :title="item.diagnostico || ''">
              {{ item.diagnostico || "—" }}
            </td>
            <td :title="item.tratamento || ''">
              {{ item.tratamento || "—" }}
            </td>
            <td>{{ formatearPrecio(item.tarifa) }}</td>
            <td>{{ etiquetaEstado(item.estado) }}</td>
            <td class="citas-celda-acciones">
              <!-- Los eventos reciben la cita de esta fila y llaman a las funciones del script. -->
              <button
                class="citas-boton-accion"
                type="button"
                title="Editar"
                aria-label="Editar"
                @click="editarCita(item)"
              >
                ✏️
              </button>
              <button
                class="citas-boton-accion"
                type="button"
                title="Eliminar"
                aria-label="Eliminar"
                @click="eliminarCita(item)"
              >
                🗑️
              </button>

              <button
                class="citas-boton-accion"
                type="button"
                title="Generar Ticket"
                aria-label="Generar Ticket"
                :disabled="cargando || citas.length === 0"
                @click="generarTicket(item)"
              >
                📅
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p
      v-else
      class="citas-mensaje-lista"
    >
      No hay citas cargadas.
    </p>
    </template>
  </section>
</template>

<script setup>
// Estado reactivo, valores calculados y carga inicial de la pantalla.
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue"
// Acceso al store de pacientes para poder filtrar citas por paciente.
import { usepacienteStore } from "../store/pacienteStore.js";
import { useDoctorStore } from "../store/doctorStore.js";
import { useAuthStore } from "../store/authStore.js";
// Operaciones de escritura/lectura de citas y catalogos relacionados.
import { deleteCita, getCitas, saveCita, updateCita } from "../api/citas.js"
import { getDoctores } from "../api/doctores.js"
import { getPacienteByDni, getPacientes } from "../api/pacientes.js"
import { generarPDF, generarTicketCita } from "../utils/pdf.js"
import {
  alertaConfirmacion,
  alertaError,
  alertaExito
} from "../utils/alertas.js"

// Acceso al store de pacientes para poder filtrar citas por paciente.
const pacienteStore = usepacienteStore()
const doctorStore = useDoctorStore()
const authStore = useAuthStore()

// Fabrica valores iniciales para reutilizar el mismo formulario en altas y ediciones.
const citaVacia = () => ({
  _id: "",
  pacienteDNI: "",
  doctorId: "",
  fecha: "",
  hora: "",
  motivo: "",
  diagnostico: "",
  tratamento: "",
  tarifa: 0,
  estado: "pendente"
})

// Colecciones y formulario visibles desde el template.
const citas = ref([])
const pacientes = ref([])
const doctores = ref([])
const perfilPaciente = ref(null)
const citaSeleccionada = ref(null)
const errorPaciente = ref("")
const cita = reactive(citaVacia())
// Indicadores de modo y peticiones para evitar acciones duplicadas y mostrar carga.
const editando = ref(false)
const cargando = ref(false)
const guardando = ref(false)
// Al activarse se piden todas las citas en lugar de las del paciente o doctor elegidos.
const listarTodas = ref(false)
const ahora = ref(Date.now())
let temporizadorCitas
const inicialesPaciente = computed(() =>
  [perfilPaciente.value?.nomepac, perfilPaciente.value?.apelpac]
    .filter(Boolean)
    .map((nombre) => nombre.charAt(0).toUpperCase())
    .join("")
)
const gruposCitasPaciente = computed(() => {
  const proximas = []
  const anteriores = []

  for (const item of citas.value) {
    const instanteCita = new Date(`${item.fecha}T${item.hora || "00:00"}:00`).getTime()
    ;(instanteCita >= ahora.value ? proximas : anteriores).push(item)
  }

  const porFechaAscendente = (a, b) =>
    `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`)

  return [
    { clave: "proximas", titulo: "Próximas", citas: proximas.sort(porFechaAscendente) },
    { clave: "anteriores", titulo: "Anteriores", citas: anteriores.sort(porFechaAscendente).reverse() }
  ].filter((grupo) => grupo.citas.length)
})

// Referencias que se guardaran: en un alta las del store, en una edicion las de la propia cita.
const pacienteCita = computed(() =>
  editando.value ? String(cita.pacienteDNI ?? "") : String(pacienteStore.dnipac ?? "")
)

const doctorCita = computed(() =>
  editando.value ? String(cita.doctorId ?? "") : String(doctorStore.idDoctor ?? "")
)

// Habilita el envio solo cuando los campos necesarios tienen contenido util.
const formularioValido = computed(() =>
  Boolean(
    cita.fecha &&
    cita.hora &&
    pacienteCita.value &&
    doctorCita.value &&
    cita.motivo.trim() &&
    cita.estado &&
    cita.tarifa !== "" &&
    cita.tarifa !== null &&
    Number.isFinite(Number(cita.tarifa)) &&
    Number(cita.tarifa) >= 0
  )
)

// Al abrir la pantalla basta con que haya un paciente, un doctor o el listado completo.
onMounted(async () => {
  window.addEventListener("keydown", manejarEscapeModal)
  temporizadorCitas = setInterval(() => {
    ahora.value = Date.now()
  }, 60_000)

  if (authStore.esPaciente || pacienteStore.dnipac || doctorStore.idDoctor || listarTodas.value) {
    await cargarDatos()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", manejarEscapeModal)
  clearInterval(temporizadorCitas)
})

function manejarEscapeModal(event) {
  if (event.key === "Escape" && citaSeleccionada.value) {
    citaSeleccionada.value = null
  }
}

// Al cambiar de paciente o de doctor se descarta el formulario y la lista anterior.
watch(() => [pacienteStore.dnipac, doctorStore.idDoctor], async ([dniPaciente, idDoctor]) => {
  citas.value = []
  pacientes.value = []
  doctores.value = []
  limpiarFormulario()

  if (dniPaciente || idDoctor || listarTodas.value) {
    await cargarDatos()
  }
})

// Marcar o desmarcar "Listar todas" solo recarga el listado; no toca lo escrito en el formulario.
watch(listarTodas, async () => {
  await cargarDatos()
})

// Refresca citas y catalogos, filtrando por cada seleccion que exista en Pinia.
async function cargarDatos() {
  if (authStore.esPaciente) {
    cargando.value = true
    errorPaciente.value = ""
    try {
      const [perfil, listaCitas] = await Promise.all([
        getPacienteByDni(authStore.dniusu),
        getCitas()
      ])
      perfilPaciente.value = perfil
      citas.value = listaCitas
    } catch (error) {
      errorPaciente.value = mensajeError(error, "No se pudieron cargar tus datos y citas.")
    } finally {
      cargando.value = false
    }
    return
  }

  const dniPaciente = pacienteStore.dnipac
  const idDoctor = doctorStore.idDoctor
  const todas = listarTodas.value
  if (!dniPaciente && !idDoctor && !todas) {
    citas.value = []
    pacientes.value = []
    doctores.value = []
    return
  }

  cargando.value = true

  try {
    // Los catalogos permiten mostrar el nombre de la otra persona aunque solo
    // se haya seleccionado paciente o doctor en su pestaña.
    const [listaCitas, listaPacientes, listaDoctores] = await Promise.all([
      // Sin filtros el backend devuelve todas las citas del sistema.
      getCitas(todas ? {} : { pacienteDNI: dniPaciente, doctorId: idDoctor }),
      getPacientes(),
      getDoctores()
    ])

    // Ignora una respuesta tardia si entretanto cambio la seleccion o el filtro.
    if (
      String(pacienteStore.dnipac) !== String(dniPaciente) ||
      String(doctorStore.idDoctor) !== String(idDoctor) ||
      listarTodas.value !== todas
    ) {
      return
    }

    // Verifica tambien en el cliente los filtros, por si el backend activo aun no se reinicio.
    citas.value = todas
      ? listaCitas
      : listaCitas.filter((item) =>
        (!dniPaciente || normalizarDNI(item.pacienteDNI) === normalizarDNI(dniPaciente)) &&
        (!idDoctor || idRelacionado(item.doctorId) === String(idDoctor))
      )
    pacientes.value = listaPacientes
    doctores.value = listaDoctores
  } catch (error) {
    alertaError(mensajeError(error, "No se pudieron cargar las citas, pacientes y doctores."))
  } finally {
    cargando.value = false
  }
}

async function exportarCitas() {
  const paciente = pacienteStore.dnipac
    ? pacientes.value.find(
      (item) => normalizarDNI(item.dnipac) === normalizarDNI(pacienteStore.dnipac)
    )
    : null
  const doctor = doctores.value.find(
    (item) => String(item._id) === String(doctorStore.idDoctor)
  )
  const filtros = []

  if (listarTodas.value) {
    filtros.push("Todas las citas")
  }
  if (pacienteStore.dnipac) {
    const nombre = paciente
      ? `${paciente.nomepac} ${paciente.apelpac}`
      : `${pacienteStore.nomepac} ${pacienteStore.apelpac}`
    filtros.push(`Paciente: ${nombre}`)
  }
  if (doctorStore.idDoctor) {
    const nombre = doctor
      ? `${doctor.nomedoc} ${doctor.apeldoc}`
      : `${doctorStore.nomedoc} ${doctorStore.apeldoc}`
    filtros.push(`Doctor: ${nombre}`)
  }

  try {
    await generarPDF({
      titulo: "Informe de citas",
      descripcion: filtros.join(" | "),
      cabeceras: [
        "Fecha",
        "Hora",
        "Paciente",
        "Doctor",
        "Motivo",
        "Diagnóstico",
        "Tratamiento",
        "Precio",
        "Estado",
      ],
      filas: citas.value.map((item) => [
        formatearFecha(item.fecha),
        item.hora ?? "",
        nombrePaciente(item.pacienteDNI),
        nombreDoctor(item.doctorId),
        item.motivo ?? "",
        item.diagnostico ?? "",
        item.tratamento ?? "",
        formatearPrecio(item.tarifa),
        etiquetaEstado(item.estado),
      ]),
      nombreArchivo: "informe_citas.pdf",
      orientacion: "landscape",
      diseno: "citas",
    })
  } catch (error) {
    alertaError(mensajeError(error, "No se pudo generar el informe de citas."))
  }
}

async function generarTicket(item) {
  const paciente = pacientes.value.find(
    (registro) => normalizarDNI(registro.dnipac) === normalizarDNI(item.pacienteDNI)
  )
  const doctor = doctores.value.find(
    (registro) => String(registro._id) === idRelacionado(item.doctorId)
  )

  try {
    if (!paciente || !doctor) {
      throw new Error("No se encontraron los datos del paciente o del doctor de esta cita.")
    }

    await generarTicketCita({
      codigoCita: item._id,
      nombrePaciente: `${paciente.nomepac} ${paciente.apelpac}`,
      apellidosDoctor: doctor.apeldoc,
      nombreDoctor: doctor.nomedoc,
      especialidad: doctor.espedoc,
      dia: item.fecha,
      hora: item.hora,
      motivo: item.motivo,
      estado: etiquetaEstado(item.estado),
      precio: item.tarifa,
      nombreArchivo: `ticket-cita-${item._id}`,
    })
  } catch (error) {
    alertaError(mensajeError(error, "No se pudo generar el ticket."))
  }
}

// Para crear o editar el backend exige ambos identificadores, aunque el listado
// pueda consultarse filtrando solo por una de las dos selecciones.
async function guardarCita() {
  if (!formularioValido.value) {
    return
  }

  guardando.value = true

  // En una edicion se conservan el paciente y el doctor de la propia cita, aunque en las
  // pestañas haya otra seleccion (es el caso de editar desde "Listar todas").
  const datosCita = {
    pacienteDNI: pacienteCita.value,
    doctorId: doctorCita.value,
    fecha: cita.fecha,
    hora: cita.hora,
    motivo: cita.motivo.trim(),
    diagnostico: String(cita.diagnostico ?? "").trim(),
    tratamento: String(cita.tratamento ?? "").trim(),
    tarifa: Math.round((Number(cita.tarifa) || 0) * 100) / 100,
    estado: cita.estado
  }

  try {
    const estabaEditando = editando.value
    if (estabaEditando) {
      const citaActualizada = await updateCita(cita._id, datosCita)
      Object.assign(cita, citaActualizada)
    } else {
      const citaGuardada = await saveCita(datosCita)
      Object.assign(cita, citaGuardada)
    }

    editando.value = true
    await alertaExito(
      estabaEditando ? "La cita se ha actualizado correctamente." : "La cita se ha guardado correctamente."
    )
    await cargarDatos()
  } catch (error) {
    alertaError(mensajeError(error, "No se pudo guardar la cita."))
  } finally {
    guardando.value = false
  }
}

// Copia la cita seleccionada al formulario y normaliza las referencias para los selectores.
function editarCita(item) {
  Object.assign(cita, citaVacia(), {
    ...item,
    pacienteDNI: String(item.pacienteDNI ?? ""),
    doctorId: idRelacionado(item.doctorId),
    diagnostico: item.diagnostico ?? "",
    tratamento: item.tratamento ?? "",
    tarifa: Number(item.tarifa ?? 0),
    estado: item.estado ?? "pendente"
  })
  editando.value = true
}

// Elimina una cita tras confirmacion; limpia el formulario si se editaba esa misma cita.
async function eliminarCita(item) {
  // confirmacion indica si el usuario acepta borrar el registro seleccionado.
  const confirmacion = await alertaConfirmacion(
    `¿Eliminar la cita del ${formatearFecha(item.fecha)} a las ${item.hora}?`,
    "Eliminar cita"
  )
  if (!confirmacion.isConfirmed) {
    return
  }

  try {
    await deleteCita(item._id)
    if (cita._id === item._id) {
      limpiarFormulario()
    }
    await alertaExito("La cita se ha eliminado correctamente.")
    await cargarDatos()
  } catch (error) {
    alertaError(mensajeError(error, "No se pudo eliminar la cita."))
  }
}

// Restablece el formulario y termina el modo de edicion.
function limpiarFormulario() {
  Object.assign(cita, citaVacia())
  editando.value = false
}

// Limpia el formulario y las selecciones compartidas de paciente y doctor.
function limpiarSeleccion() {
  limpiarFormulario()
  pacienteStore.limpiarPaciente()
  doctorStore.limpiarDoctor()
}

// Busca el paciente relacionado en el catálogo, con el store como respaldo.
function nombrePaciente(pacienteDNI) {
  const dni = normalizarDNI(pacienteDNI)
  if (!dni) {
    return "Paciente no disponible"
  }

  const paciente = pacientes.value.find((item) => normalizarDNI(item.dnipac) === dni)
  if (paciente) {
    return `${paciente.nomepac} ${paciente.apelpac}`
  }

  if (normalizarDNI(pacienteStore.dnipac) === dni) {
    return `${pacienteStore.nomepac} ${pacienteStore.apelpac}`
  }

  return "Paciente no disponible"
}

function normalizarDNI(dni) {
  return String(dni ?? "").trim().toUpperCase()
}

// Resuelve el identificador de doctor a su nombre para mostrarlo en la tabla.
function nombreDoctor(doctorId) {
  if (doctorId && typeof doctorId === "object" && doctorId.nomedoc) {
    return `${doctorId.nomedoc} ${doctorId.apeldoc ?? ""}`.trim()
  }
  // id normaliza la referencia para poder compararla con el listado de doctores.
  const id = idRelacionado(doctorId)
  // doctor es el registro local que se mostrara en la fila de la cita.
  const doctor = doctores.value.find((item) => item._id === id)
  return doctor
    ? `${doctor.nomedoc} ${doctor.apeldoc}`
    : "Doctor no disponible"
}

// Especialidad del doctor de la cita, buscando en el catalogo ya cargado.
function especialidadDoctor(doctorId) {
  if (doctorId && typeof doctorId === "object" && doctorId.espedoc) {
    return doctorId.espedoc
  }
  const id = idRelacionado(doctorId)
  const doctor = doctores.value.find((item) => item._id === id)
  return doctor?.espedoc || "Especialidad no disponible"
}

// Devuelve siempre un string tanto si Mongoose entrega una referencia poblada como un ID.
function idRelacionado(relacion) {
  return String(relacion?._id ?? relacion ?? "")
}

// Convierte el codigo interno de estado en una etiqueta legible para la interfaz.
function etiquetaEstado(estado) {
  // Traduce los codigos de base de datos a etiquetas visibles para la persona usuaria.
  const etiquetas = {
    pendente: "Pendiente",
    confirmada: "Confirmada",
    realizada: "Realizada",
    cancelada: "Cancelada"
  }
  return etiquetas[estado] ?? estado
}

// Muestra AAAA-MM-DD como DD/MM/AAAA sin depender de la zona horaria del navegador.
function formatearFecha(fecha) {
  const texto = String(fecha ?? "").slice(0, 10)
  const [ano, mes, dia] = texto.split("-")

  if (!ano || !mes || !dia) {
    return texto
  }

  return `${dia}/${mes}/${ano}`
}

// Presenta el importe con dos decimales y el simbolo del euro.
function formatearPrecio(precio) {
  return `${Number(precio ?? 0).toFixed(2)} €`
}

// Extrae el mensaje del backend desde Axios o devuelve el texto alternativo.
function mensajeError(error, porDefecto) {
  return error.response?.data?.mensaje || error.response?.data?.message || porDefecto
}
</script>

<style scoped>
.paciente-citas-cabecera,
.paciente-modal-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.paciente-citas-cabecera h4 {
  margin: 0;
  color: #173f4f;
  font-size: 1.5rem;
}

.paciente-citas-eyebrow {
  margin: 0 0 0.3rem;
  color: #567080;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.paciente-ficha {
  margin: 1.5rem 0 2rem;
  overflow: hidden;
  border: 1px solid #d7e2e8;
  border-radius: 0.5rem;
  background: linear-gradient(115deg, #f2f7fa, #fff 70%);
}

.paciente-ficha-identidad {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #dce7ed;
}

.paciente-ficha-iniciales {
  display: grid;
  width: 3.5rem;
  aspect-ratio: 1;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: #d9e9f1;
  color: #1b4965;
  font-size: 1.2rem;
  font-weight: 700;
}

.paciente-ficha-identidad h5,
.paciente-modal h5,
.paciente-citas-listado h5 {
  margin: 0;
  color: #173f4f;
  font-size: 1.1rem;
}

.paciente-ficha-identidad > div > p:last-child {
  margin: 0.25rem 0 0;
  color: #587078;
}

.paciente-ficha-datos,
.paciente-modal-datos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem 1.5rem;
  margin: 0;
  padding: 1.25rem 1.5rem;
}

.paciente-ficha-datos div,
.paciente-modal-datos div {
  min-width: 0;
}

.paciente-ficha-datos dt,
.paciente-modal-datos dt {
  margin-bottom: 0.25rem;
  color: #62757a;
  font-size: 0.78rem;
  font-weight: 600;
}

.paciente-ficha-datos dd,
.paciente-modal-datos dd {
  overflow-wrap: anywhere;
  margin: 0;
  color: #263d43;
}

.paciente-citas-listado h5 {
  margin-bottom: 0.75rem;
}

.paciente-citas-grupo + .paciente-citas-grupo {
  margin-top: 1.5rem;
}

.paciente-citas-grupo-titulo {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  padding: 0.55rem 0;
  border-bottom: 2px solid #d7e2e8;
  color: #1b4965;
  font-size: 0.95rem;
}

.paciente-citas-grupo-titulo span {
  color: #62757a;
  font-size: 0.8rem;
  font-weight: 500;
}

.paciente-citas-grupo-anteriores .paciente-citas-grupo-titulo {
  color: #62757a;
}

.paciente-cita-resumen {
  display: grid;
  width: 100%;
  grid-template-columns: minmax(8rem, 0.8fr) minmax(12rem, 2fr) auto auto;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 0;
  border-top: 1px solid #dce5eb;
  background: #fff;
  color: inherit;
  cursor: pointer;
  text-align: left;
}

.paciente-cita-resumen:last-of-type {
  border-bottom: 1px solid #dce5eb;
}

.paciente-cita-resumen:hover,
.paciente-cita-resumen:focus-visible {
  background: #f2f7fa;
}

.paciente-cita-resumen-pasada {
  background: #f8fafb;
  color: #596c75;
}

.paciente-cita-resumen-pasada:hover,
.paciente-cita-resumen-pasada:focus-visible {
  background: #f0f4f6;
}

.paciente-cita-fecha,
.paciente-cita-texto {
  display: grid;
  gap: 0.2rem;
}

.paciente-cita-texto span {
  overflow: hidden;
  color: #62757a;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.paciente-cita-estado {
  border-radius: 999px;
  background: #eaf1f5;
  padding: 0.35rem 0.65rem;
  color: #31566b;
  font-size: 0.8rem;
  white-space: nowrap;
}

.paciente-cita-estado[data-estado="cancelada"] {
  background: #f8e9e6;
  color: #8c3d32;
}

.paciente-cita-abrir {
  color: #1b4965;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
}

.paciente-modal-fondo {
  position: fixed;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(18 38 43 / 55%);
  inset: 0;
}

.paciente-modal {
  width: min(100%, 38rem);
  max-height: min(90vh, 48rem);
  overflow-y: auto;
  border-radius: 0.5rem;
  background: #fff;
  box-shadow: 0 1rem 3rem rgb(0 0 0 / 22%);
}

.paciente-modal-cabecera {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #dce3e0;
}

.paciente-modal-cerrar {
  width: 2.5rem;
  aspect-ratio: 1;
  border: 1px solid #d7e2e8;
  border-radius: 0.35rem;
  background: #fff;
  color: #263d43;
  cursor: pointer;
  font-size: 1.5rem;
}

.paciente-modal-ancho {
  grid-column: 1 / -1;
}

@media (max-width: 700px) {
  .paciente-ficha-datos,
  .paciente-modal-datos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .paciente-cita-resumen {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.75rem;
  }

  .paciente-cita-texto {
    grid-column: 1;
  }

  .paciente-cita-estado,
  .paciente-cita-abrir {
    grid-column: 2;
    grid-row: 1;
  }

  .paciente-cita-abrir {
    grid-row: 2;
  }
}

@media (max-width: 440px) {
  .paciente-ficha-datos,
  .paciente-modal-datos {
    grid-template-columns: 1fr;
  }

  .paciente-modal-ancho {
    grid-column: auto;
  }
}
</style>
