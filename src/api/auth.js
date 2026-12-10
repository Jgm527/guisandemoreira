import axios from "axios";

const API_URL = "http://localhost:3000/api/auth/";

export async function registroUsuario(dniusu, mailusu, passusu, lopdpac) {
    try {
        const response = await axios.post(`${API_URL}registro`, {
            dniusu,
            mailusu,
            passusu,
            lopdpac
        });
        return response.data;
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        throw error;
    }
}

export async function loginUsuario({usuario, password}) {
    try {
    const response = await axios.post(`${API_URL}login`, {
            usuario,
            password
        })
        return response.data
    } catch (error) {
        console.error("Error al iniciar sesion", error)
        throw error
    }
}

export async function registroMedico(movildoc, maildoc, password) {
    const response = await axios.post(`${API_URL}registro-medico`, {
        movildoc,
        maildoc,
        password
    })
    return response.data
}