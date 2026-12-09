import express from "express"
import multer from "multer"
import fs from "fs"
import path from "path"
import Candidato from "../modelos/Candidato.js"

const router = express.Router()
const directorioEmpleo = path.resolve(process.cwd(), "backend", "empleo")

const subirArchivo = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const esPdf = file.mimetype === "application/pdf" &&
            /\.pdf$/i.test(file.originalname)
        if (!esPdf) {
            return callback(new Error("O arquivo debe estar en formato PDF."))
        }
        callback(null, true)
    }
})

function manejarSubida(req, res, siguiente) {
    subirArchivo.single("curriculum")(req, res, (error) => {
        if (!error) return siguiente()
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ mensaje: "O arquivo supera o tamaño máximo permitido de 5 MB." })
        }
        return res.status(400).json({ mensaje: error.message || "O arquivo debe estar en formato PDF." })
    })
}

function sanitizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 60)
}

router.post("/", manejarSubida, async (req, res) => {
    const nombre = String(req.body.nombre ?? "").trim()
    const apellidos = String(req.body.apellidos ?? "").trim()

    if (!nombre) return res.status(400).json({ mensaje: "El nombre es obligatorio" })
    if (!apellidos) return res.status(400).json({ mensaje: "Los apellidos son obligatorios" })
    if (!req.file) return res.status(400).json({ mensaje: "Debes adjuntar el currículum en PDF." })

    let rutaArchivo = ""
    try {
        await fs.promises.mkdir(directorioEmpleo, { recursive: true })
        const nombreSeguro = sanitizarTexto(nombre) || "candidato"
        const apellidosSeguro = sanitizarTexto(apellidos) || "candidatura"
        const archivo = `${nombreSeguro}_${apellidosSeguro}_${Date.now()}.pdf`
        rutaArchivo = path.join(directorioEmpleo, archivo)

        await fs.promises.writeFile(rutaArchivo, req.file.buffer)
        await Candidato.create({
            nombre,
            apellidos,
            email: String(req.body.email ?? "").trim(),
            telefono: String(req.body.telefono ?? "").trim(),
            puesto: String(req.body.puesto ?? "").trim(),
            observaciones: String(req.body.observaciones ?? "").trim(),
            archivo
        })

        return res.status(201).json({
            mensaje: "Currículum recibido correctamente",
            archivo
        })
    } catch (error) {
        if (rutaArchivo) {
            await fs.promises.unlink(rutaArchivo).catch(() => {})
        }
        console.error("Error al recibir el currículum:", error)
        return res.status(500).json({ mensaje: "Error al guardar el currículum" })
    }
})

export default router
