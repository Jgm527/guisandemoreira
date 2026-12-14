import express from "express"
import Paciente from "../modelos/Paciente.js"
import { autenticar, permitirRoles } from "../middleware/autenticacion.js"

// Agrupa las operaciones HTTP disponibles para pacientes.
const router = express.Router()

// Letras de control del DNI/NIE, iguales que las que usa el formulario.
const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE"

// Acepta DNI (8 numeros + letra) y NIE (X/Y/Z + 7 numeros + letra) con letra correcta.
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

// El correo es opcional: vacio es valido; si hay texto, debe tener formato de correo.
function validarMail(valor) {
    const correo = String(valor ?? "").trim()
    return correo === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)
}

// GET /api/pacientes: lista pacientes y mantiene compatibilidad con el campo antiguo nompac.
router.get("/", autenticar, permitirRoles("admin", "doctor"), async (req, res) => {
    try {
        // Lista simple que luego se adapta para mantener compatibilidad con registros antiguos.
        const pacientes = await Paciente.find().lean()
        // La respuesta usa nomepac; nompac solo se consulta para registros antiguos.
        res.json(pacientes.map(({ nompac, ...paciente }) => ({
            ...paciente,
            nomepac: paciente.nomepac ?? nompac
        })))
    } catch (error) {
        res.status(500).json({ mensaje: ("Error al listar los pacientes", error)})
    }
})

// POST /api/pacientes: normaliza DNI y movil, comprueba duplicados y crea el paciente.
router.post("/", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        console.log("Datos recibidos:", req.body);
        // Canoniza el DNI para que mayusculas y espacios no creen duplicados distintos.
        const dnipac = String(req.body.dnipac ?? "").trim().toUpperCase();
        // Quita espacios del numero antes de validar el formato nacional admitido.
        const movilpac = String(req.body.movilpac ?? "").replace(/\s+/g, "");

        if (!validarDniNie(dnipac)) {
            return res.status(400).json({
                mensaje: "El DNI/NIE no es válido"
            })
        }

        if (!validarMail(req.body.mailpac)) {
            return res.status(400).json({
                mensaje: "El correo electrónico no es válido"
            })
        }

        if (!/^[67]\d{8}$/.test(movilpac)) {
            return res.status(400).json({
                mensaje: "El móvil debe empezar por 6 o 7 y tener 9 dígitos"
            });
        }

        // Evita altas con un DNI que ya pertenece a otro documento.
        const pacienteDuplicado = await Paciente.findOne({ dnipac });

        if (pacienteDuplicado) {
            return res.status(409).json({
                mensaje: "Ya existe un paciente con ese DNI"
            });
        }

        const pacienteConMovil = await Paciente.findOne({ movilpac }).select("_id");
        if (pacienteConMovil) {
            return res.status(409).json({
                mensaje: "Ya existe un paciente con ese móvil"
            });
        }

        // Conserva el resto de datos del formulario y sustituye los campos normalizados.
        const paciente = new Paciente({ ...req.body, dnipac, movilpac })

        // Documento confirmado por MongoDB que se devuelve a quien hizo el alta.
        const nuevoPaciente = await paciente.save()

        res.status(201).json(nuevoPaciente)
        
    } catch (error) {
        console.error("ERROR AL CREAR PACIENTE:", error)
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: "Ya existe un paciente con ese DNI o móvil"
            });
        }
        res.status(500).json({
            mensaje: "Error al crear el paciente"
        })
    }
})

// DELETE /api/pacientes/:dni: elimina el paciente usando su DNI como identificador publico.
router.delete("/:dni", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        // Documento eliminado o null si ningun paciente coincide con el DNI recibido.
        const paciente = await Paciente.findOneAndDelete({ dnipac: req.params.dni });
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        res.json({ mensaje: "Paciente eliminado" });
    } catch (error) {
        res.status(500).json({ mensaje: "Error al eliminar el paciente", error });
    }
});

// PUT /api/pacientes/:dni: actualiza los campos de un paciente identificado por DNI.
router.put("/:dni", autenticar, permitirRoles("admin"), async (req, res) => {
    try {
        const datosPaciente = { ...req.body };
        // El _id lo asigna MongoDB y no se puede modificar en una actualizacion.
        delete datosPaciente._id;
        delete datosPaciente.__v;

        if (datosPaciente.dnipac !== undefined) {
            datosPaciente.dnipac = String(datosPaciente.dnipac).trim().toUpperCase();
            if (!validarDniNie(datosPaciente.dnipac)) {
                return res.status(400).json({
                    mensaje: "El DNI/NIE no es válido"
                })
            }
        }

        if (datosPaciente.mailpac !== undefined && !validarMail(datosPaciente.mailpac)) {
            return res.status(400).json({
                mensaje: "El correo electrónico no es válido"
            })
        }
        if (datosPaciente.movilpac !== undefined) {
            datosPaciente.movilpac = String(datosPaciente.movilpac).replace(/\s+/g, "");
            if (!/^[67]\d{8}$/.test(datosPaciente.movilpac)) {
                return res.status(400).json({
                    mensaje: "El móvil debe empezar por 6 o 7 y tener 9 dígitos"
                });
            }

            const pacienteConMovil = await Paciente.findOne({
                movilpac: datosPaciente.movilpac,
                dnipac: { $ne: req.params.dni }
            }).select("_id");
            if (pacienteConMovil) {
                return res.status(409).json({
                    mensaje: "Ya existe un paciente con ese móvil"
                });
            }
        }

        // Devuelve el paciente con los campos nuevos tras localizarlo por su DNI actual.
        const paciente = await Paciente.findOneAndUpdate(
            { dnipac: req.params.dni },
            datosPaciente,
            { returnDocument: "after", runValidators: true }
        );

        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }

        res.json(paciente);
        
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: "Ya existe un paciente con ese DNI o móvil"
            });
        }
        res.status(500).json({ mensaje: "Error al modificar el paciente" });
    }
});

// GET /api/pacientes/:dni: devuelve un paciente o un 404 si no existe.
router.get("/:dni", autenticar, async (req, res) => {
    try {
        const dniSolicitado = String(req.params.dni).trim().toUpperCase()
        if (req.usuario.rol === "paciente") {
            if (dniSolicitado !== String(req.usuario.dniusu ?? "").trim().toUpperCase()) {
                return res.status(403).json({ mensaje: "Solo puedes consultar tus propios datos" })
            }
        } else if (!["admin", "doctor"].includes(req.usuario.rol)) {
            return res.status(403).json({ mensaje: "No tienes permisos para consultar pacientes" })
        }

        // Consulta individual convertida a objeto simple para formar la respuesta JSON.
        const paciente = await Paciente.findOne({ dnipac: dniSolicitado }).lean();
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        res.json(paciente);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al buscar el paciente", error });
    }
});

export default router;