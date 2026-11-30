import express from 'express'
import bcrypt from 'bcrypt'
import userModel from '../modelos/Usuario.js'

const router = express.Router()

// Resgistro de un usuario con Post
router.post('/registro', async (req, res) => {
    const { dniusu, mailusu, passusu } = req.body
    if (!dniusu || !mailusu || !passusu) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' })
    }
    try {
        const existeUser = await userModel.findOne({ dniusu })
        if (existeUser) {
            return res.status(400).json({ error: 'El usuario ya existe' })
        } else {
            const hasheadaPassword = await bcrypt.hash(passusu, 10)
            const nuevoUsuario = new userModel({
                dniusu,
                mailusu,
                passusu: hasheadaPassword
            })
            await nuevoUsuario.save()
            res.status(201).json({ message: 'Usuario registrado exitosamente' })
        }
    } catch (error) {
        console.error("error al registrar el usuario:", error)
        res.status(500).json({ error: 'Error al registrar el usuario' })
    }
})


