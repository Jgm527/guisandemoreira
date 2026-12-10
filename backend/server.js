import express from "express";
import fs from "fs";
import cors from "cors";
import "dotenv/config";
import mongoose from 'mongoose' //Importa modulo de conexión a mongoDB
import bcrypt from 'bcrypt' //Importa modulo de encriptación de contraseñas

import Usuario from './modelos/Usuario.js' //Importa modelo de usuario para crear un usuario administrador
import pacientesRutas from './rutas/pacientes.rutas.js'
import doctoresRutas from './rutas/doctores.rutas.js'
import citasRutas from './rutas/citas.rutas.js'
import authRutas from './rutas/usuarios.rutas.js'
import empleoRutas from './rutas/empleo.rutas.js'

// Puerto HTTP en el que escucha Express; si no se define, se usa el valor habitual 3000.
const PORT = process.env.PORT || 3000;
// URI de MongoDB leida del entorno para no guardar credenciales de conexion en el codigo.
const MONGO_URI = process.env.MONGO_URI;
// Aplicacion Express compartida por todas las rutas del backend.
const app = express();
// Permite peticiones desde el cliente Vite y convierte cuerpos JSON en req.body.
app.use(cors());
app.use(express.json());

// Impide que las rutas de datos accedan a Mongoose mientras MongoDB no este conectado.
function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ mensaje: "La base de datos no está disponible." });
  }

  next();
}

// Las rutas que consultan modelos requieren una conexion activa a la base de datos.
app.use("/api/pacientes", requireDatabase, pacientesRutas);
app.use("/api/doctores", requireDatabase, doctoresRutas);
app.use("/api/citas", requireDatabase, citasRutas);
app.use("/api/auth", authRutas);
app.use("/api/empleo", requireDatabase, empleoRutas);

// Los catalogos JSON son estaticos y pueden servirse aunque MongoDB no este disponible.
app.get("/api/municipios", (req, res) => {
  // La ruta se resuelve respecto a este archivo, no al directorio desde donde se lance Node.
  // datos conserva el texto JSON que se analiza y envia como respuesta HTTP.
  const datos = fs.readFileSync(new URL("./data/municipios.json", import.meta.url), "utf-8");
  res.json(JSON.parse(datos));
});

app.get("/api/especialidades", (req, res) => {
  // datos contiene el catalogo estatico que se devuelve en formato JSON.
  const datos = fs.readFileSync(new URL("./data/especialidades.json", import.meta.url), "utf-8");
  res.json(JSON.parse(datos));
});

async function crearAdmin() {
  const existeAdmin = await Usuario.findOne({ rol: "admin" });
  if (!existeAdmin) {
    const passHash = await bcrypt.hash("admin123", 10);
    await Usuario.create({
      dniusu: "99999999R",
      mailusu: "admin@sanidadteis.es",
      passusu: passHash,
      rol: "admin",
      lopdpac: false
    });
    console.log("Usuario administrador creado.");
  }
}

async function iniciaServer() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log("Conectado a mongoDB")
    await crearAdmin()
  } catch (error) {
    console.warn("Error al conectar a MongoDB:", error);
    error.message
  }

  app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
  });
}

iniciaServer()