
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
    const { autenticado, cargando } = useAuth();

    // Esperar a que se compruebe la sesión.
    if (cargando) {
        return null;
    }

    // Si no hay una sesión válida, regresar al login.
    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    // Permitir el acceso a las rutas protegidas.
    return <Outlet />;
}

export default ProtectedRoute;
