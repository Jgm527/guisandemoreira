import mongoose from 'mongoose'

const UsuarioSchema = new mongoose.Schema(
    {
        dniusu: {type: String, required: true},
        mailusu: {type: String, required: true},
        passusu: {type: String, required: true, default: ""},
        rol: {type: String, required: true, enum: ["admin", "doctor", "paciente"], default: "paciente"}
    },
    {
        collection: "usuarios"
    }
)

export default mongoose.model("Usuario", UsuarioSchema)