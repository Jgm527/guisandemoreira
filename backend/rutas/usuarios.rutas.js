import express from "express"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import Usuario from "../modelos/Usuario.js"
import Doctor from "../modelos/Doctor.js"
import Paciente from "../modelos/Paciente.js"

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está definido en las variables de entorno.")
}

const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE"

function validarDniNie(valor) {
    const limpio = String(valor ?? "").trim().toUpperCase()
    if (/^\d{8}[A-Z]$/.test(limpio)) {
        return limpio.charAt(8) === LETRAS_DNI[Number(limpio.slice(0, 8)) % 23]
    }
    if (/^[XYZ]\d{7}[A-Z]$/.test(limpio)) {
        const numero = Number(limpio.replace(/^X/, "0").replace(/^Y/, "1").replace(/^Z/, "2").slice(0, 8))
        return limpio.charAt(8) === LETRAS_DNI[numero % 23]
    }
    return false
}

function validarMail(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor ?? "").trim())
}

function escaparRegex(texto) {
    return String(texto).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

async function existeDoctorConCorreo(correo) {
    if (!correo) return false
    return Boolean(await Doctor.exists({ maildoc: new RegExp(`^${escaparRegex(correo)}$`, "i") }))
}

async function existePacienteConDni(dni) {
    if (!dni) return false
    return Boolean(await Paciente.exists({ dnipac: String(dni).trim().toUpperCase() }))
}

async function calcularRol({ dniusu, mailusu }) {
    if (await existeDoctorConCorreo(mailusu)) return "doctor"
    if (await existePacienteConDni(dniusu)) return "paciente"
    return ""
}

router.post("/registro", async (req, res) => {
    const dniusu = req.body.dniusu?.trim().toUpperCase()
    const mailusu = req.body.mailusu?.trim().toLowerCase()
    const passusu = req.body.passusu
    const lopdpac = req.body.lopdpac

    if (!dniusu || !mailusu || !passusu) {
        return res.status(400).json({ mensaje: "Todos los campos son obligatorios" })
    }
    if (lopdpac !== true) {
        return res.status(400).json({ mensaje: "Debes aceptar la Política de Privacidad y Confidencialidad" })
    }
    if (!validarDniNie(dniusu)) {
        return res.status(400).json({ mensaje: "El DNI/NIE no es válido" })
    }
    if (!validarMail(mailusu)) {
        return res.status(400).json({ mensaje: "El correo electrónico no es válido" })
    }
    if (passusu.length < 6) {
        return res.status(400).json({ mensaje: "La contraseña debe tener al menos 6 caracteres" })
    }

    try {
        if (await Usuario.findOne({ dniusu })) {
            return res.status(409).json({ mensaje: "El DNI/NIE ya está asociado a una cuenta" })
        }
        if (await Usuario.findOne({ mailusu })) {
            return res.status(409).json({ mensaje: "El correo ya está asociado a una cuenta" })
        }

        const rol = await calcularRol({ dniusu, mailusu })
        const passusuHash = await bcrypt.hash(passusu, 10)
        await Usuario.create({ dniusu, mailusu, passusu: passusuHash, rol, lopdpac: true })
        return res.status(201).json({ mensaje: "Usuario registrado exitosamente", rol })
    } catch (error) {
        console.error("Error al registrar el usuario:", error)
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: "El DNI/NIE o el correo ya están asociados a una cuenta" })
        }
        return res.status(500).json({ mensaje: "Error al registrar el usuario" })
    }
})

router.post("/registro-medico", async (req, res) => {
    const movildoc = String(req.body.movildoc ?? "").replace(/\s+/g, "")
    const maildoc = String(req.body.maildoc ?? "").trim().toLowerCase()
    const password = req.body.password

    if (!movildoc) return res.status(400).json({ mensaje: "El móvil es obligatorio" })
    if (!maildoc) return res.status(400).json({ mensaje: "El correo electrónico es obligatorio" })
    if (!password) return res.status(400).json({ mensaje: "La contraseña es obligatoria" })
    if (!/^[67]\d{8}$/.test(movildoc)) {
        return res.status(400).json({ mensaje: "El móvil debe empezar por 6 o 7 y tener 9 dígitos" })
    }
    if (!validarMail(maildoc)) {
        return res.status(400).json({ mensaje: "El correo electrónico no es válido" })
    }
    if (password.length < 6) {
        return res.status(400).json({ mensaje: "La contraseña debe tener al menos 6 caracteres" })
    }

    try {
        const doctor = await Doctor.findOne({
            movildoc,
            maildoc: new RegExp(`^${escaparRegex(maildoc)}$`, "i")
        })
        if (!doctor) {
            return res.status(404).json({ mensaje: "No existe ningún médico con ese móvil y correo en la base de datos" })
        }

        const usuarioExistente = await Usuario.findOne({
            mailusu: new RegExp(`^${escaparRegex(maildoc)}$`, "i")
        })
        if (usuarioExistente?.passusu) {
            return res.status(409).json({ mensaje: "Esta cuenta ya tiene contraseña. Usa el acceso o pide ayuda al administrador." })
        }

        const passusu = await bcrypt.hash(password, 10)
        if (usuarioExistente) {
            usuarioExistente.passusu = passusu
            usuarioExistente.rol = "doctor"
            await usuarioExistente.save()
        } else {
            await Usuario.create({ mailusu: maildoc, passusu, rol: "doctor", lopdpac: false })
        }

        return res.status(201).json({ mensaje: "Contraseña registrada correctamente. Ya puedes iniciar sesión." })
    } catch (error) {
        console.error("Error al activar la cuenta del médico:", error)
        return res.status(500).json({ mensaje: "Error al activar la cuenta del médico" })
    }
})

router.post("/login", async (req, res) => {
    const identificador = String(req.body.usuario || req.body.dniusu || req.body.mailusu || "").trim()
    const password = req.body.password || req.body.passusu || ""

    if (!identificador || !password) {
        return res.status(400).json({ message: "Debe indicar usuario (DNI, correo o móvil) y contraseña" })
    }

    try {
        let usuario = null
        if (/^[67]\d{8}$/.test(identificador)) {
            const doctor = await Doctor.findOne({ movildoc: identificador.replace(/\s+/g, "") })
            if (!doctor?.maildoc) {
                return res.status(401).json({ message: "Credenciales incorrectas" })
            }
            usuario = await Usuario.findOne({
                mailusu: new RegExp(`^${escaparRegex(doctor.maildoc)}$`, "i")
            })
        } else {
            usuario = await Usuario.findOne({
                $or: [
                    { dniusu: identificador.toUpperCase() },
                    { mailusu: identificador.toLowerCase() }
                ]
            })
        }

        if (!usuario) {
            return res.status(401).json({ message: "Credenciales incorrectas" })
        }

        const passwordValida = await bcrypt.compare(password, usuario.passusu || "")
        if (!passwordValida) {
            return res.status(401).json({ message: "Credenciales incorrectas" })
        }

        const esCorreo = identificador.includes("@")
        let rol = usuario.rol
        if (esCorreo && await existeDoctorConCorreo(identificador)) {
            rol = "doctor"
        } else if (!esCorreo && await existePacienteConDni(identificador)) {
            rol = "paciente"
        }

        const token = jwt.sign(
            { id: usuario._id, dniusu: usuario.dniusu ?? null, mailusu: usuario.mailusu, rol },
            JWT_SECRET,
            { expiresIn: "8h" }
        )

        const patron = new RegExp(`^${escaparRegex(usuario.mailusu)}$`, "i")
        const doctor = rol === "doctor"
            ? await Doctor.findOne({ maildoc: patron }).select("-password")
            : null

        return res.json({
            message: "Inicio de sesión correcto",
            token,
            dniusu: usuario.dniusu ?? null,
            mailusu: usuario.mailusu,
            rol,
            doctor
        })
    } catch (error) {
        console.error("Error al iniciar sesión:", error)
        return res.status(500).json({ message: "Error al iniciar sesión" })
    }
})

export default router
