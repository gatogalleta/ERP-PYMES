
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const {
    verificarToken,
    permitirRoles
} = require("../src/middlewares/authMiddleware");

// Clave exclusiva para las pruebas.
// No se utiliza la clave real del proyecto.
process.env.JWT_SECRET = "clave_exclusiva_para_pruebas";

function crearRespuesta() {
    return {
        codigo: null,
        datos: null,
        status(codigo) {
            this.codigo = codigo;
            return this;
        },
        json(datos) {
            this.datos = datos;
            return this;
        }
    };
}

test("Rechaza una solicitud sin token", () => {
    const req = { headers: {} };
    const res = crearRespuesta();
    let continuo = false;

    verificarToken(req, res, () => {
        continuo = true;
    });

    assert.equal(res.codigo, 401);
    assert.equal(continuo, false);
});

test("Rechaza un token inválido", () => {
    const req = {
        headers: {
            authorization: "Bearer token_invalido"
        }
    };

    const res = crearRespuesta();

    verificarToken(req, res, () => {
        assert.fail("No debe continuar con un token inválido");
    });

    assert.equal(res.codigo, 401);
});

test("Permite continuar con un token válido", () => {
    const token = jwt.sign(
        {
            id_usuario: 1,
            email: "admin@prueba.com",
            rol: "Administrador"
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    const req = {
        headers: {
            authorization: `Bearer ${token}`
        }
    };

    const res = crearRespuesta();
    let continuo = false;

    verificarToken(req, res, () => {
        continuo = true;
    });

    assert.equal(continuo, true);
    assert.equal(req.usuario.id_usuario, 1);
    assert.equal(req.usuario.rol, "Administrador");
});

test("Permite el acceso al rol autorizado", () => {
    const req = {
        usuario: {
            rol: "Administrador"
        }
    };

    const res = crearRespuesta();
    let continuo = false;

    permitirRoles("Administrador")(req, res, () => {
        continuo = true;
    });

    assert.equal(continuo, true);
});

test("Rechaza el acceso a un rol no autorizado", () => {
    const req = {
        usuario: {
            rol: "Usuario"
        }
    };

    const res = crearRespuesta();

    permitirRoles("Administrador")(req, res, () => {
        assert.fail("No debe permitir el acceso");
    });

    assert.equal(res.codigo, 403);
});

test("Rechaza el acceso cuando no existe usuario autenticado", () => {
    const req = {};
    const res = crearRespuesta();

    permitirRoles("Administrador")(req, res, () => {
        assert.fail("No debe permitir el acceso");
    });

    assert.equal(res.codigo, 403);
});
