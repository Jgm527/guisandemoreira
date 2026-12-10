import mongoose from 'mongoose'

const UsuarioSchema = new mongoose.Schema(
    {
        // Cada cuenta tiene un DNI/NIE y un correo propios: los índices únicos
        // impiden reutilizar cualquiera de los dos identificadores (REQ-009).
        dniusu: { type: String, required: false, unique: true, sparse: true },
        mailusu: {type: String, required: true, unique: true},
        passusu: {type: String, required: true, default: ""},
        // El rol puede quedar vacío cuando la cuenta no coincide con un doctor
        // ni con un paciente (REQ-010).
        rol: {type: String, enum: ["admin", "doctor", "paciente", ""], default: ""},
        // Solo queda en true cuando el usuario acepta la politica en el registro.
        lopdpac: { type: Boolean, required: true, default: false }
    },
    {
        collection: "usuarios"
    }
)

export default mongoose.model("Usuario", UsuarioSchema)
