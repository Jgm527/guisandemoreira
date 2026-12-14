import { createRouter, createWebHistory } from "vue-router";

// Importa las pantallas que se muestran en el espacio <router-view> de App.vue.
import Inicio from '../components/Inicio.vue'
import Servicios from '../components/Servicios.vue'
import XestionPacientes from '../components/XestionPacientes.vue'
import XestionDoctores from '../components/XestionDoctores.vue'
import Citas from '../components/Citas.vue'
import SobreNos from '../components/SobreNos.vue'
import AvisoLegal from '../components/AvisoLegal.vue'
import PoliticaPrivacidad from '../components/PoliticaPrivacidad.vue'
import VistaAcceso from '../components/VistaAcceso.vue'
import VistaRegistro from '../components/VistaRegistro.vue'
import NotFound from '../components/NotFound.vue'
import VistaActivacionMedico from '../components/VistaActivacionMedico.vue'
import EmPleo from '../components/EmPleo.vue'
import { useAuthStore } from '../store/authStore'

// Cada ruta relaciona una URL con un nombre estable y un componente de pantalla.
const routes = [
    { path: '/', name: 'Inicio', component: Inicio },
    { path: '/servicios', name: 'Servicios', component: Servicios },
    { path: '/XestionPacientes', name: 'XestionPacientes', component: XestionPacientes, meta: { requiresAuth: true, roles: ["admin", "doctor"] } },
    { path: '/XestionDoctores', name: 'XestionDoctores', component: XestionDoctores, meta: { requiresAuth: true, roles: ["admin", "doctor"] } },
    { path: '/citas', name: 'Citas', component: Citas, meta: { requiresAuth: true, roles: ["admin", "doctor", "paciente"] } },
    { path: '/SobreNos', name: 'SobreNos', component: SobreNos },
    { path: '/avisoLegal', name: 'AvisoLegal', component: AvisoLegal},
    { path: '/politica-privacidad', name: 'PoliticaPrivacidad', component: PoliticaPrivacidad },
    { path: '/vista-acceso', name: 'VistaAcceso', component: VistaAcceso },
    { path: '/vista-registro', name: 'VistaRegistro', component: VistaRegistro },
    { path: '/vista-activacion-medico', name: 'VistaActivacionMedico', component: VistaActivacionMedico },
    { path: '/empleo', name: 'EmPleo', component: EmPleo },
    { path: '/:pathMatch(.*)', name: 'NotFound', component: NotFound }
]

// createWebHistory utiliza rutas limpias; el servidor debe servir index.html para ellas.
const router = createRouter ({
    history: createWebHistory(),
    routes
})

router.beforeEach((to) => {
    const authStore = useAuthStore()
    if (to.meta.requiresAuth && !authStore.estaAutenticado) {
        return { name: "VistaAcceso", query: { redirect: to.fullPath } }
    }
    if (to.meta.roles?.length && !to.meta.roles.includes(authStore.rol)) {
        return { name: "Inicio" }
    }
    if ((to.name === "VistaAcceso" || to.name === "VistaRegistro") && authStore.estaAutenticado) {
        return { name: "Inicio" }
    }
    return true
})

// main.js instala este router en la aplicacion Vue.
export default router