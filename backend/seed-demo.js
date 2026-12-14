import "dotenv/config"
import bcrypt from "bcrypt"
import mongoose from "mongoose"
import Cita from "./modelos/Cita.js"
import Doctor from "./modelos/Doctor.js"
import Paciente from "./modelos/Paciente.js"
import Usuario from "./modelos/Usuario.js"

const databaseName = "bbdd"
const adminEmail = "admin@sanidadteis.es"
const password = "abc123"
const letrasDni = "TRWAGMYFPDXBNJZSQVHLCKE"
const dryRun = process.argv.includes("--dry-run")

const pacientesDatos = [
  { numero: 12345670, nomepac: "Ana", apelpac: "García López", nacipac: "1986-04-12", mailpac: "ana.garcia@example.com", movilpac: "612345670", dirpac: "Rúa de García Barbón, 18", propac: "Pontevedra", munipac: "Vigo" },
  { numero: 23456781, nomepac: "Luis", apelpac: "Fernández Varela", nacipac: "1974-11-03", mailpac: "luis.fernandez@example.com", movilpac: "622345671", dirpac: "Rúa do Vilar, 24", propac: "Coruña, A", munipac: "Santiago de Compostela" },
  { numero: 34567892, nomepac: "Carmen", apelpac: "Pérez Soto", nacipac: "1992-08-21", mailpac: "carmen.perez@example.com", movilpac: "632345672", dirpac: "Rúa do Paseo, 11", propac: "Ourense", munipac: "Ourense" },
  { numero: 45678903, nomepac: "Diego", apelpac: "Martínez Rey", nacipac: "1968-02-16", mailpac: "diego.martinez@example.com", movilpac: "642345673", dirpac: "Rúa da Raíña, 7", propac: "Lugo", munipac: "Lugo" },
  { numero: 56789014, nomepac: "Lucía", apelpac: "Gómez Castro", nacipac: "1989-06-30", mailpac: "lucia.gomez@example.com", movilpac: "652345674", dirpac: "Calle de Alcalá, 52", propac: "Madrid", munipac: "Madrid" },
  { numero: 67890125, nomepac: "Pablo", apelpac: "Rodríguez Vidal", nacipac: "1979-01-09", mailpac: "pablo.rodriguez@example.com", movilpac: "712345675", dirpac: "Carrer de Sants, 40", propac: "Barcelona", munipac: "Barcelona" },
  { numero: 78901236, nomepac: "Noa", apelpac: "Sánchez Iglesias", nacipac: "2001-09-14", mailpac: "noa.sanchez@example.com", movilpac: "722345676", dirpac: "Rúa Benito Corbal, 32", propac: "Pontevedra", munipac: "Pontevedra" },
  { numero: 89012347, nomepac: "Miguel", apelpac: "Torres Blanco", nacipac: "1957-12-05", mailpac: "miguel.torres@example.com", movilpac: "732345677", dirpac: "Calle San Jacinto, 21", propac: "Sevilla", munipac: "Sevilla" },
  { numero: 90123458, nomepac: "Elena", apelpac: "Martín Ríos", nacipac: "1995-03-26", mailpac: "elena.martin@example.com", movilpac: "742345678", dirpac: "Calle Larios, 16", propac: "Málaga", munipac: "Málaga" },
  { numero: 11223344, nomepac: "David", apelpac: "López Núñez", nacipac: "1983-07-18", mailpac: "david.lopez@example.com", movilpac: "752345679", dirpac: "Carrer de Colón, 28", propac: "Valencia", munipac: "Valencia" }
]

const doctoresDatos = [
  { nomedoc: "Marta", apeldoc: "Pérez Alonso", coledoc: "SI", movildoc: "611123001", maildoc: "marta.perez@example.com", espedoc: "Medicina de Familia" },
  { nomedoc: "Javier", apeldoc: "Gómez Ruiz", coledoc: "SI", movildoc: "611123002", maildoc: "javier.gomez@example.com", espedoc: "Cardiología" },
  { nomedoc: "Lucía", apeldoc: "Fernández Díaz", coledoc: "SI", movildoc: "611123003", maildoc: "lucia.fernandez@example.com", espedoc: "Dermatología" },
  { nomedoc: "Diego", apeldoc: "Rodríguez Castro", coledoc: "SI", movildoc: "611123004", maildoc: "diego.rodriguez@example.com", espedoc: "Traumatología y Cirugía Ortopédica" },
  { nomedoc: "Elena", apeldoc: "Sánchez Vidal", coledoc: "SI", movildoc: "611123005", maildoc: "elena.sanchez@example.com", espedoc: "Endocrinología y Nutrición" },
  { nomedoc: "Pablo", apeldoc: "Martín Torres", coledoc: "SI", movildoc: "611123006", maildoc: "pablo.martin@example.com", espedoc: "Oftalmología" },
  { nomedoc: "Sara", apeldoc: "Castro Romero", coledoc: "SI", movildoc: "611123007", maildoc: "sara.castro@example.com", espedoc: "Gastroenterología" }
]

const citasPorPaciente = [3, 2, 4, 1, 5, 3, 2, 4, 1, 3]
const citasPlantilla = [
  { dias: 7, estado: "pendente" },
  { dias: 21, estado: "confirmada" },
  { dias: -42, estado: "realizada" },
  { dias: -75, estado: "cancelada" },
  { dias: 35, estado: "confirmada" }
]
const motivos = [
  "Revisión general y seguimiento",
  "Control de presión arterial",
  "Valoración de una lesión cutánea",
  "Dolor lumbar y movilidad",
  "Seguimiento de glucemia",
  "Revisión de agudeza visual",
  "Molestias digestivas recurrentes"
]
const detallesRealizados = [
  ["Exploración general sin hallazgos relevantes", "Mantener hábitos saludables y revisión anual"],
  ["Presión arterial dentro del objetivo", "Continuar control domiciliario y tratamiento pautado"],
  ["Dermatitis leve localizada", "Tratamiento tópico durante siete días"],
  ["Contractura muscular sin signos de alarma", "Ejercicios suaves y calor local"],
  ["Control glucémico estable", "Mantener pauta y seguimiento periódico"],
  ["Agudeza visual estable", "Revisión oftalmológica anual"],
  ["Dispepsia funcional probable", "Medidas dietéticas y seguimiento si persiste"]
]

function generarDni(numero) {
  const base = String(numero).padStart(8, "0")
  return `${base}${letrasDni[Number(base) % 23]}`
}

function fechaRelativa(dias) {
  const fecha = new Date()
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

async function validarDocumento(documento, etiqueta) {
  try {
    await documento.validate()
  } catch (error) {
    throw new Error(`${etiqueta}: ${error.message}`)
  }
}

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI no está configurado.")
  }
  if (!dryRun && process.env.SEED_DEMO_DATA !== "1") {
    throw new Error("El borrado requiere ejecutar con SEED_DEMO_DATA=1.")
  }

  await mongoose.connect(process.env.MONGO_URI)
  if (mongoose.connection.db.databaseName !== databaseName) {
    throw new Error(`Base inesperada: ${mongoose.connection.db.databaseName}. No se ha borrado nada.`)
  }

  const admins = await Usuario.find({ rol: "admin" })
  const admin = admins.find((usuario) => usuario.mailusu === adminEmail)
  if (admins.length !== 1 || !admin) {
    throw new Error("Se esperaba exactamente la cuenta admin@sanidadteis.es; no se ha borrado nada.")
  }
  const adminOriginal = {
    id: String(admin._id),
    dniusu: admin.dniusu,
    mailusu: admin.mailusu,
    passusu: admin.passusu
  }

  const pacientes = pacientesDatos.map(({ numero, ...datos }) => new Paciente({
    ...datos,
    dnipac: generarDni(numero),
    rol: "paciente"
  }))
  const doctores = doctoresDatos.map((datos) => new Doctor({ ...datos, rol: "doctor" }))
  const passwordHash = await bcrypt.hash(password, 10)
  const usuarios = [
    ...pacientes.map((paciente) => new Usuario({
      dniusu: paciente.dnipac,
      mailusu: paciente.mailpac,
      passusu: passwordHash,
      rol: "paciente",
      lopdpac: true
    })),
    ...doctores.map((doctor) => new Usuario({
      mailusu: doctor.maildoc,
      passusu: passwordHash,
      rol: "doctor",
      lopdpac: false
    }))
  ]
  const citas = []

  for (const [indicePaciente, paciente] of pacientes.entries()) {
    for (let indiceCita = 0; indiceCita < citasPorPaciente[indicePaciente]; indiceCita += 1) {
      const plantilla = citasPlantilla[indiceCita]
      const indiceDoctor = (indicePaciente + indiceCita * 2) % doctores.length
      const detalle = detallesRealizados[indiceDoctor]
      citas.push(new Cita({
        pacienteDNI: paciente.dnipac,
        doctorId: doctores[indiceDoctor]._id,
        fecha: fechaRelativa(plantilla.dias + indicePaciente * 2),
        hora: `${String(9 + ((indicePaciente + indiceCita) % 8)).padStart(2, "0")}:${indiceCita % 2 ? "30" : "00"}`,
        motivo: motivos[indiceDoctor],
        diagnostico: plantilla.estado === "realizada" ? detalle[0] : "",
        tratamento: plantilla.estado === "realizada" ? detalle[1] : "",
        tarifa: 45 + indiceDoctor * 5,
        estado: plantilla.estado
      }))
    }
  }

  await Promise.all([
    ...pacientes.map((documento) => validarDocumento(documento, "Paciente de demostración inválido")),
    ...doctores.map((documento) => validarDocumento(documento, "Doctor de demostración inválido")),
    ...usuarios.map((documento) => validarDocumento(documento, "Usuario de demostración inválido")),
    ...citas.map((documento) => validarDocumento(documento, "Cita de demostración inválida"))
  ])

  const emails = usuarios.map((usuario) => usuario.mailusu.toLowerCase())
  const dnis = pacientes.map((paciente) => paciente.dnipac)
  if (new Set(emails).size !== emails.length || new Set(dnis).size !== dnis.length) {
    throw new Error("El conjunto de datos contiene correos o DNIs duplicados.")
  }

  if (dryRun) {
    console.log(JSON.stringify({
      mode: "dry-run",
      database: databaseName,
      pacientes: pacientes.length,
      doctores: doctores.length,
      citas: citas.length,
      cuentasNuevas: usuarios.length,
      adminPreservado: adminEmail
    }, null, 2))
    return
  }

  await Cita.deleteMany({})
  await Paciente.deleteMany({})
  await Doctor.deleteMany({})
  await Usuario.deleteMany({ rol: { $ne: "admin" } })

  await Paciente.insertMany(pacientes)
  await Doctor.insertMany(doctores)
  await Usuario.insertMany(usuarios)
  await Cita.insertMany(citas)

  const adminFinal = await Usuario.findById(adminOriginal.id).lean()
  if (
    !adminFinal ||
    adminFinal.mailusu !== adminOriginal.mailusu ||
    adminFinal.dniusu !== adminOriginal.dniusu ||
    adminFinal.passusu !== adminOriginal.passusu
  ) {
    throw new Error("La verificación del admin no coincide con la cuenta original.")
  }

  const resumen = {
    database: databaseName,
    pacientes: await Paciente.countDocuments(),
    doctores: await Doctor.countDocuments(),
    citas: await Cita.countDocuments(),
    cuentasPaciente: await Usuario.countDocuments({ rol: "paciente" }),
    cuentasDoctor: await Usuario.countDocuments({ rol: "doctor" }),
    adminPreservado: adminFinal.mailusu
  }
  console.log(JSON.stringify(resumen, null, 2))
  console.log("Contraseña de todas las cuentas de paciente y doctor: abc123")
  console.log("Pacientes: DNI o correo electrónico como usuario.")
  pacientes.forEach((paciente) => console.log(`${paciente.nomepac} ${paciente.apelpac}: ${paciente.dnipac} | ${paciente.mailpac}`))
  console.log("Doctores: correo electrónico como usuario.")
  doctores.forEach((doctor) => console.log(`${doctor.nomedoc} ${doctor.apeldoc}: ${doctor.maildoc}`))
}

try {
  await seed()
} catch (error) {
  console.error(`No se pudo completar el seed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}