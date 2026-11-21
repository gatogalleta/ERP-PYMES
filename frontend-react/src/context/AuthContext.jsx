
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import apiFetch from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(
        () => sessionStorage.getItem("erp_token")
    );
    const [cargando, setCargando] = useState(true);

    // Recuperar y validar la sesión existente.
    useEffect(() => {
        let activo = true;

        async function recuperarSesion() {
            if (!token) {
                setUsuario(null);
                setCargando(false);
                return;
            }

            try {
                const respuesta = await apiFetch("/auth/me");

                if (activo) {
                    setUsuario(respuesta.usuario);
                }
            } catch (error) {
                console.error(
                    "No fue posible recuperar la sesión:",
                    error.message
                );

                sessionStorage.removeItem("erp_token");
                sessionStorage.removeItem("erp_usuario");

                if (activo) {
                    setToken(null);
                    setUsuario(null);
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        recuperarSesion();

        return () => {
            activo = false;
        };
    }, [token]);

    // Guardar los datos después de iniciar sesión.
    function login(datos) {
        sessionStorage.setItem(
            "erp_token",
            datos.token
        );

        sessionStorage.setItem(
            "erp_usuario",
            JSON.stringify(datos.usuario)
        );

        setToken(datos.token);
        setUsuario(datos.usuario);
    }

    // Cerrar sesión y limpiar los datos almacenados.
    function logout() {
        sessionStorage.removeItem("erp_token");
        sessionStorage.removeItem("erp_usuario");

        setToken(null);
        setUsuario(null);
    }

    const value = {
        usuario,
        token,
        autenticado: Boolean(token && usuario),
        cargando,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider."
        );
    }

    return contexto;
}
