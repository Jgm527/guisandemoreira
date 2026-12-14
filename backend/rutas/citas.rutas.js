import express from "express"
import Cita from "../modelos/Cita.js"
import Doctor from "../modelos/Doctor.js"
import Paciente from "../modelos/Paciente.js"
import { autenticar, permitirRoles } from "../middleware/autenticacion.js"

// Router independiente: server.js lo monta bajo /api/citas.
const router = express.Router()
router.use(autenticar)

// Lista blanca de propiedades que se aceptan al crear o editar una cita.
const camposCita = [
    "pacienteDNI",
    "doctorId",
    "fecha",
    "hora",
    "motivo",
    "diagnostico",
    "tratamento",
    "tarifa",
    "estado"
]

// Descarta campos no admitidos para evitar guardar propiedades arbitrarias del cliente.
function datosPermitidos(body) {
    // Si la peticion llega sin cuerpo, se procesa como un objeto vacio.
    const datosRecibidos = body ?? {}
    return Object.fromEntries(
        camposCita
            .filter((campo) => datosRecibidos[campo] !== undefined)
            .map((campo) => [campo, datosRecibidos[campo]])
    )
}

// Comprueba que el DNI y el identificador de doctor correspondan a registros existentes.
async function validarRelaciones(datos) {
    if (datos.pacienteDNI) {
        datos.pacienteDNI = String(datos.pacienteDNI).trim().toUpperCase()
        if (!(await Paciente.exists({ dnipac: datos.pacienteDNI }))) {
            return "El paciente seleccionado no existe"
        }
    }

    if (datos.doctorId && !(await Doctor.exists({ _id: datos.doctorId }))) {
        return "El doctor seleccionado no existe"
    }

    return ""
}

// Convierte el precio a numero, lo redondea a dos decimales y rechaza importes invalidos.
//Revisar luego .tarifa o precio

function validarPrecio(datos) {
    // Sin precio en el cuerpo (por ejemplo en una edicion parcial) no hay nada que validar.
    if (datos.tarifa === undefined) {
        return ""
    }

    const precio = Number(datos.tarifa)

    if (!Number.isFinite(precio) || precio < 0) {
        return "El precio debe ser un número mayor o igual que cero"
    }

    datos.tarifa = Math.round(precio * 100) / 100
    return ""
}

// Agrupa las comprobaciones previas a guardar para que POST y PUT compartan las mismas reglas.
async function validarDatos(datos) {
    const errorRelacion = await validarRelaciones(datos)

    if (errorRelacion) {
        return errorRelacion
    }

    return validarPrecio(datos)
}

// GET /api/citas: filtra por DNI de paciente y doctor, y ordena cronologicamente.
router.get("/", async (req, res) => {
    try {
        // Los filtros simultaneos se combinan con AND para devolver la interseccion.
        const filtros = {}
        if (req.usuario.rol === "paciente") {
            if (!req.usuario.dniusu) {
                return res.status(403).json({ mensaje: "La cuenta no tiene un DNI de paciente asociado" })
            }
            filtros.pacienteDNI = String(req.usuario.dniusu).trim().toUpperCase()
        } else if (["admin", "doctor"].includes(req.usuario.rol)) {
            if (req.query.pacienteDNI) {
            filtros.pacienteDNI = String(req.query.pacienteDNI).trim().toUpperCase()
            }
            if (req.query.doctorId) {
                filtros.doctorId = req.query.doctorId
            }
        } else {
            return res.status(403).json({ mensaje: "No tienes permisos para consultar citas" })
        }

        // lean() devuelve objetos simples y ordena de la cita mas reciente a la mas antigua.
        const citas = await Cita.find(filtros)
            .populate("doctorId", "nomedoc apeldoc espedoc")
            .sort({ fecha: -1, hora: -1 })
            .lean()
        res.json(citas)
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ mensaje: "El ID del doctor no es válido" })
        }

        console.error("Error al listar las citas:", error)
        res.status(500).json({ mensaje: "Error al listar las citas" })
    }
})

// POST /api/citas: valida las relaciones y guarda una cita nueva.
router.post("/", permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // Normaliza los campos antes de validar referencias o crear el documento.
        const datos = datosPermitidos(req.body)
        // Mensaje vacio indica que los datos son validos y las relaciones existen.
        const errorDatos = await validarDatos(datos)

        if (errorDatos) {
            return res.status(400).json({ mensaje: errorDatos })
        }

        // Documento que Mongoose valida y persiste antes de devolverlo en la respuesta.
        const cita = await Cita.create(datos)
        res.status(201).json(cita)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ mensaje: error.message })
        }

        console.error("Error al crear la cita:", error)
        res.status(500).json({ mensaje: "Error al crear la cita" })
    }
})

// PUT /api/citas/:id: actualiza los campos permitidos de una cita existente.
router.put("/:id", permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // Conserva solamente las propiedades de cita admitidas por la lista blanca.
        const datos = datosPermitidos(req.body)
        // Impide que la edicion asigne referencias inexistentes o precios invalidos.
        const errorDatos = await validarDatos(datos)

        if (errorDatos) {
            return res.status(400).json({ mensaje: errorDatos })
        }

        // Retorna la version actualizada y vuelve a comprobar las reglas del esquema.
        const cita = await Cita.findByIdAndUpdate(
            req.params.id,
            datos,
            { returnDocument: "after", runValidators: true }
        )

        if (!cita) {
            return res.status(404).json({ mensaje: "Cita no encontrada" })
        }

        res.json(cita)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ mensaje: error.message })
        }

        console.error("Error al modificar la cita:", error)
        res.status(500).json({ mensaje: "Error al modificar la cita" })
    }
})

// DELETE /api/citas/:id: elimina una cita usando el identificador de MongoDB.
router.delete("/:id", permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // El resultado permite responder 404 cuando el identificador no existia.
        const cita = await Cita.findByIdAndDelete(req.params.id)

        if (!cita) {
            return res.status(404).json({ mensaje: "Cita no encontrada" })
        }

        res.json({ mensaje: "Cita eliminada" })
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ mensaje: "El ID de la cita no es válido" })
        }

        console.error("Error al eliminar la cita:", error)
        res.status(500).json({ mensaje: "Error al eliminar la cita" })
    }
})

export default router
