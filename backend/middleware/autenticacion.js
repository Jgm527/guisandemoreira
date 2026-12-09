import jwt from "jsonwebtoken"

// La clave debe existir al arrancar: nunca se aceptan tokens sin verificar.
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está definido en las variables de entorno.")
}

export function autenticar(req, res, next) {
    const autorizacion = req.headers.authorization
    const coincidencia = typeof autorizacion === "string"
        ? autorizacion.match(/^Bearer\s+(.+)$/i)
        : null

    if (!coincidencia) {
        return res.status(401).json({ mensaje: "Token de sesión ausente o mal formado" })
    }

    try {
        const payload = jwt.verify(coincidencia[1].trim(), JWT_SECRET)
        req.usuario = {
            id: payload.id,
            dniusu: payload.dniusu ?? null,
            mailusu: payload.mailusu ?? null,
            rol: payload.rol ?? ""
        }
        return next()
    } catch {
        return res.status(401).json({ mensaje: "Token inválido o caducado" })
    }
}

export function permitirRoles(...roles) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ mensaje: "Token de sesión ausente o mal formado" })
        }
        if (roles.length === 0 || roles.includes(req.usuario.rol)) {
            return next()
        }
        return res.status(403).json({ mensaje: "No tienes permisos para esta operación" })
    }
}
