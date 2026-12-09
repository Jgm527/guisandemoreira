import mongoose from "mongoose"

// Solicitud de empleo recibida desde el formulario público.
const CandidatoSchema = new mongoose.Schema(
    {
        nombre: { type: String, required: true, trim: true },
        apellidos: { type: String, required: true, trim: true },
        email: { type: String, default: "", trim: true },
        telefono: { type: String, default: "", trim: true },
        puesto: { type: String, default: "", trim: true },
        observaciones: { type: String, default: "", trim: true },
        archivo: { type: String, required: true },
        fecha: { type: Date, default: Date.now }
    },
    {
        collection: "candidatos"
    }
)

export default mongoose.model("Candidato", CandidatoSchema)
