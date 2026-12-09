import { useAuthStore } from "../store/authStore"

// Añade el token a las peticiones privadas; la API vuelve a validar los permisos.
export function configAutenticacion() {
  const token = useAuthStore().token
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {}
}
