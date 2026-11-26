
const test = require("node:test");
const assert = require("node:assert/strict");

const db = require("../src/config/database");

const {
    crearProducto,
    eliminarProducto,
    actualizarProducto,
    listarProductos
} = require("../src/controllers/productosController");

// Guardar la consulta original para restaurarla después de cada prueba.
const consultaOriginal = db.query;

function crearRespuesta() {
    return {
        codigo: 200,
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

const productoValido = {
    nombre: "Producto de prueba",
    descripcion: "Producto utilizado en pruebas automatizadas",
    precio_compra: 10000,
    precio_venta: 15000,
    id_categoria: 1,
    id_proveedor: 1
};

test("Rechaza el registro de un producto con datos inválidos", async () => {
    let consultaEjecutada = false;

    db.query = async () => {
        consultaEjecutada = true;
    };

    const req = {
        body: {
            ...productoValido,
            nombre: " "
        }
    };

    const res = crearRespuesta();

    await crearProducto(req, res);

    assert.equal(res.codigo, 400);
    assert.equal(consultaEjecutada, false);

    db.query = consultaOriginal;
});

test("Registra correctamente un producto válido", async () => {
    db.query = async () => [
        { insertId: 25 },
        []
    ];

    const req = {
        body: productoValido
    };

    const res = crearRespuesta();

    await crearProducto(req, res);

    assert.equal(res.codigo, 201);
    assert.equal(res.datos.id_producto, 25);
    assert.equal(
        res.datos.mensaje,
        "Producto registrado correctamente."
    );

    db.query = consultaOriginal;
});

test("Rechaza la eliminación con un identificador inválido", async () => {
    let consultaEjecutada = false;

    db.query = async () => {
        consultaEjecutada = true;
    };

    const req = {
        params: {
            id: "abc"
        }
    };

    const res = crearRespuesta();

    await eliminarProducto(req, res);

    assert.equal(res.codigo, 400);
    assert.equal(consultaEjecutada, false);

    db.query = consultaOriginal;
});

test("Responde cuando el producto que se intenta eliminar no existe", async () => {
    db.query = async () => [
        { affectedRows: 0 },
        []
    ];

    const req = {
        params: {
            id: "25"
        }
    };

    const res = crearRespuesta();

    await eliminarProducto(req, res);

    assert.equal(res.codigo, 404);
    assert.equal(
        res.datos.mensaje,
        "No se encontró el producto."
    );

    db.query = consultaOriginal;
});

test("Elimina correctamente un producto existente", async () => {
    db.query = async () => [
        { affectedRows: 1 },
        []
    ];

    const req = {
        params: {
            id: "25"
        }
    };

    const res = crearRespuesta();

    await eliminarProducto(req, res);

    assert.equal(res.codigo, 200);
    assert.equal(
        res.datos.mensaje,
        "Producto eliminado correctamente."
    );

    db.query = consultaOriginal;
});

test("Responde cuando se intenta actualizar un producto inexistente", async () => {
    db.query = async () => [
        [],
        []
    ];

    const req = {
        params: {
            id: "25"
        },
        body: productoValido
    };

    const res = crearRespuesta();

    await actualizarProducto(req, res);

    assert.equal(res.codigo, 404);
    assert.equal(
        res.datos.mensaje,
        "No se encontró el producto."
    );

    db.query = consultaOriginal;
});

test("Actualiza correctamente un producto existente", async () => {
    let numeroConsultas = 0;

    db.query = async () => {
        numeroConsultas++;

        if (numeroConsultas === 1) {
            return [[{ id_producto: 25 }], []];
        }

        return [{ affectedRows: 1 }, []];
    };

    const req = {
        params: {
            id: "25"
        },
        body: productoValido
    };

    const res = crearRespuesta();

    await actualizarProducto(req, res);

    assert.equal(numeroConsultas, 2);
    assert.equal(res.codigo, 200);
    assert.equal(
        res.datos.mensaje,
        "Producto actualizado correctamente."
    );

    db.query = consultaOriginal;
});

test("Consulta correctamente el listado de productos", async () => {
    const productosSimulados = [
        {
            id_producto: 1,
            nombre: "Teclado",
            categoria: "Accesorios",
            proveedor: "Proveedor de prueba"
        }
    ];

    db.query = async () => [
        productosSimulados,
        []
    ];

    const req = {};
    const res = crearRespuesta();

    await listarProductos(req, res);

    assert.equal(res.codigo, 200);
    assert.deepEqual(res.datos, productosSimulados);

    db.query = consultaOriginal;
});
