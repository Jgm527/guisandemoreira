import express from "express"
import Doctor from "../modelos/Doctor.js"
import { autenticar, permitirRoles } from "../middleware/autenticacion.js"

// Agrupa las operaciones HTTP disponibles para doctores.
const router = express.Router()

function escaparRegex(texto) {
    return String(texto).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// El doctor autenticado solo obtiene su propia ficha, localizada por el correo del token.
router.get("/me", autenticar, permitirRoles("doctor"), async (req, res) => {
    try {
        const correo = req.usuario.mailusu
        if (!correo) {
            return res.status(404).json({ mensaje: "Ficha de doctor no encontrada" })
        }
        const patron = new RegExp(`^${escaparRegex(correo)}$`, "i")
        const doctor = await Doctor.findOne({ maildoc: patron }).select("-password")
        if (!doctor) {
            return res.status(404).json({ mensaje: "Ficha de doctor no encontrada" })
        }
        return res.json(doctor)
    } catch (error) {
        console.error("Error al obtener la ficha del doctor:", error)
        return res.status(500).json({ mensaje: "Error al obtener la ficha del doctor" })
    }
})

// GET /api/doctores: devuelve todos los doctores como objetos JavaScript simples.
router.get("/", autenticar, permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // Lista de documentos simplificados para enviarlos en la respuesta JSON.
        const doctores = await Doctor.find().select("-password").lean()
        res.json(doctores)
    } catch (error) {
        res.status(500).json({ mensaje: ("Error al listar los doctores", error)})
    }
})

// POST /api/doctores: normaliza el movil y crea un documento validado por Mongoose.
router.post("/", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        // Copia el cuerpo para no mutar req.body y quita espacios del numero de contacto.
        const datosDoctor = {
            ...req.body,
            movildoc: String(req.body.movildoc ?? "").replace(/\s+/g, "")
        };

        if (!/^[67]\d{8}$/.test(datosDoctor.movildoc)) {
            return res.status(400).json({
                mensaje: "El móvil debe empezar por 6 o 7 y tener 9 dígitos"
            });
        }

        const doctorExistente = await Doctor.findOne({ movildoc: datosDoctor.movildoc }).select("_id");
        if (doctorExistente) {
            return res.status(409).json({ mensaje: "Ya existe un doctor con ese móvil" });
        }

        // Instancia del modelo: Mongoose comprueba los campos obligatorios al guardar.
        const doctor = new Doctor(datosDoctor)

        // Documento persistido que se devuelve al cliente con estado HTTP 201.
        const nuevoDoctor = await doctor.save()

        const { password: _, ...datos } = nuevoDoctor.toObject()
        res.status(201).json(datos)
        
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: "Ya existe un doctor con ese ID" });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({ mensaje: error.message });
        }

        res.status(500).json({
            mensaje: "Error al crear el doctor"
        })
    }
})

// DELETE /api/doctores/:id: busca por el identificador MongoDB del doctor.
router.delete("/:id", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        // Resultado de la busqueda y eliminacion por el _id del documento.
        const doctor = await Doctor.findByIdAndDelete(req.params.id);
        if (!doctor) {
            return res.status(404).json({ mensaje: "Doctor no encontrado" });
        }
        res.json({ mensaje: "Doctor eliminado" });
    } catch (error) {
        res.status(500).json({ mensaje: "Error al eliminar el doctor", error });
    }
});

// PUT /api/doctores/:id: actualiza los campos enviados del doctor.
router.put("/:id", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        // Se trabaja sobre una copia para normalizar el movil sin alterar la peticion.
        const datosDoctor = { ...req.body };
        if (datosDoctor.movildoc !== undefined) {
            datosDoctor.movildoc = String(datosDoctor.movildoc).replace(/\s+/g, "");
            if (!/^[67]\d{8}$/.test(datosDoctor.movildoc)) {
                return res.status(400).json({
                    mensaje: "El móvil debe empezar por 6 o 7 y tener 9 dígitos"
                });
            }

            const doctorExistente = await Doctor.findOne({
                movildoc: datosDoctor.movildoc,
                _id: { $ne: req.params.id }
            }).select("_id");
            if (doctorExistente) {
                return res.status(409).json({ mensaje: "Ya existe un doctor con ese móvil" });
            }
        }

        // Documento actualizado por _id; runValidators aplica las reglas del esquema.
        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            datosDoctor,
            { returnDocument: "after", runValidators: true }
        );

        if (!doctor) {
            return res.status(404).json({ mensaje: "Doctor no encontrado" });
        }

        const { password: _, ...datos } = doctor.toObject()
        res.json(datos);
        
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: "Ya existe un doctor con ese ID" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ mensaje: error.message });
        }
        res.status(500).json({ mensaje: "Error al modificar el doctor" });
    }
});

// GET /api/doctores/:especialidad: filtra doctores por el nombre de especialidad.
router.get("/:especialidad", autenticar, permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // Lista de doctores cuya especialidad coincide con el segmento de la URL.
        const doctores = await Doctor.find({ espedoc: req.params.especialidad }).select("-password");
        res.json(doctores);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al obtener los doctores", error });
    }
});

export default router;