import express from 'express'
import bcrypt from 'bcrypt'
import Usuario from '../modelos/Usuario.js'
import Doctor from '../modelos/Doctor.js'
import Paciente from '../modelos/Paciente.js'
import jwt from 'jsonwebtoken'

const router = express.Router()

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está definido en las variables de entorno.")
}

// Letras de control del DNI/NIE, en el mismo orden que usa la administración.
const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE"

// Comprueba DNI (8 números + letra) y NIE (X/Y/Z + 7 números + letra) con su letra de control.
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

// Formato básico de correo, igual que el que valida el formulario del cliente.
function validarMail(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor ?? "").trim())
}

// Escapa los caracteres especiales antes de usar el texto en una expresión regular.
function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// Un doctor se identifica por su correo y no se distingue mayúscula de minúscula.
async function existeDoctorConCorreo(correo) {
    if (!correo) {
        return false
    }

    return Boolean(
        await Doctor.exists({
            maildoc: { $regex: new RegExp(`^${escaparRegex(correo)}$`, "i") },
        })
    )
}

// Un paciente se identifica por su DNI/NIE.
async function existePacienteConDni(dni) {
    if (!dni) {
        return false
    }

    return Boolean(await Paciente.exists({ dnipac: String(dni).trim().toUpperCase() }))
}

// Aplica la prioridad de REQ-010: correo de doctor, si no DNI/NIE de paciente, si no vacío.
async function calcularRol({ dniusu, mailusu }) {
    if (await existeDoctorConCorreo(mailusu)) {
        return "doctor"
    }

    if (await existePacienteConDni(dniusu)) {
        return "paciente"
    }

    return ""
}

// Registro de un usuario con POST
router.post('/registro', async (req, res) => {
    const dniusu = req.body.dniusu?.trim().toUpperCase()
    const mailusu = req.body.mailusu?.trim().toLowerCase()
    const passusu = req.body.passusu

    if (!dniusu || !mailusu || !passusu) {
        return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' })
    }

    if (!validarDniNie(dniusu)) {
        return res.status(400).json({ mensaje: 'El DNI/NIE no es válido' })
    }

    if (!validarMail(mailusu)) {
        return res.status(400).json({ mensaje: 'El correo electrónico no es válido' })
    }

    if (passusu.length < 6) {
        return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' })
    }

    try {
        // Cada identificador pertenece a una sola cuenta (REQ-009).
        const usuarioConDni = await Usuario.findOne({ dniusu })
        if (usuarioConDni) {
            return res.status(409).json({ mensaje: 'El DNI/NIE ya está asociado a una cuenta' })
        }

        const usuarioConCorreo = await Usuario.findOne({ mailusu })
        if (usuarioConCorreo) {
            return res.status(409).json({ mensaje: 'El correo ya está asociado a una cuenta' })
        }

        const rol = await calcularRol({ dniusu, mailusu })
        const hasheadaPassword = await bcrypt.hash(passusu, 10)

        await Usuario.create({
            dniusu,
            mailusu,
            passusu: hasheadaPassword,
            rol,
        })

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            rol,
        })
    } catch (error) {
        console.error("error al registrar el usuario:", error)
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El DNI/NIE o el correo ya están asociados a una cuenta',
            })
        }
        res.status(500).json({ mensaje: 'Error al registrar el usuario' })
    }
})


// INICIO DE SESIÓN

// Definimos una ruta POST para permitir que los usuarios inicien sesión.
// Se puede acceder utilizando el DNI o el correo electrónico.
router.post("/login", async (req, res) => {

  // Obtenemos el identificador del usuario. Se aceptan dos posibles nombres de campo:
  // dniusu, mailusu  Si no se recibe ninguno, se utiliza una cadena vacía.
  const identificador = (
  req.body.usuario ||
  req.body.dniusu?.toUpperCase() ||
  req.body.mailusu ||
  ""
).trim();


  // Obtenemos la contraseña. // Se aceptan los campos passusu o password.
  const passusu = req.body.passusu || req.body.password || "";

  // Comprobamos que se hayan introducido tanto el identificador como la contraseña.
  if (!identificador || !passusu) {
    return res.status(400).json({
      message: "Debe indicar usuario (DNI o correo) y contraseña",
    });
  }

  try {

    // Buscamos al usuario en la base de datos. Comparamos el identificador con el DNI en mayúsculas
    // o con el correo electrónico en minúsculas El operador $or permite comprobar ambas posibilidades.
    const usuario = await Usuario.findOne({
      $or: [
        { dniusu: identificador.toUpperCase() },
        { mailusu: identificador.toLowerCase() },
      ],
    });

    // Si no encontramos ningún usuario con ese DNI o correo, error 401 (no autorizado).
    if (!usuario) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // Comparamos la contraseña introducida con el hash  almacenado en la base de datos mediante bcrypt.
    // bcrypt.compare comprueba si ambas contraseñas coinciden sin necesidad de descifrar el hash.
    const passwordValida = await bcrypt.compare(
      passusu,
      usuario.passusu
    );

    // Si la contraseña no es correcta, rechazamos el acceso.
    if (!passwordValida) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // El rol de la sesión depende del identificador usado (REQ-011): el correo
    // registrado como doctor da rol doctor y el DNI/NIE registrado como paciente
    // da rol paciente. En otros casos se conserva el rol guardado en la cuenta.
    const esCorreo = identificador.includes("@")
    let rol = usuario.rol

    if (esCorreo && await existeDoctorConCorreo(identificador)) {
      rol = "doctor"
    } else if (!esCorreo && await existePacienteConDni(identificador)) {
      rol = "paciente"
    }

    // Si las credenciales son correctas, generamos un token JWT.
    // Este token contiene información del usuario:
    // - id: identificador del usuario en MongoDB.
    // - dniusu: DNI del usuario.
    // - mailusu: correo electrónico.
    // - rol: tipo de usuario (doctor, paciente o vacío).
    //
    // El token se firma utilizando la clave secreta JWT_SECRET
    // y tendrá una duración de 8 horas.
    const token = jwt.sign(
      {
        id: usuario._id,
        dniusu: usuario.dniusu,
        mailusu: usuario.mailusu,
        rol,
      },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Si el inicio de sesión es correcto, devolvemos:
    // - Un mensaje de confirmación.
    // - El token JWT generado.
    // - El DNI del usuario.
    // - El correo electrónico.
    // - El rol asignado.
    return res.json({
      message: "Inicio de sesión correcto",
      token,
      dniusu: usuario.dniusu,
      mailusu: usuario.mailusu,
      rol,
    });

  } catch (error) {

    // Capturamos cualquier error producido durante el inicio de sesión
    // y lo mostramos en la consola del servidor.
    console.error("Error al iniciar sesión:", error);

    // Devolvemos un error 500 si se produce un fallo interno.
    return res.status(500).json({
      message: "Error al iniciar sesión"
    });
  }
});

export default router;
