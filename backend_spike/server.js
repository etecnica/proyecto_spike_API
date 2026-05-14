const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ======================================================
// CONEXIÓN A MYSQL
// ======================================================
const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "1234",
  database: "db_spike",
  port: 3307
});

db.connect((error) => {
  if (error) {
    console.error("❌ Error de conexión:", error);
  } else {
    console.log("✅ Conectado a MySQL");
  }
});

// ======================================================
// RUTA DE PRUEBA
// ======================================================
app.get("/", (req, res) => {
  res.send("🚀 Servidor funcionando correctamente");
});

// ======================================================
// CRUD DE PRODUCTOS - API REST SPIKE INVESTMENTS
// ======================================================

// 🔹 Obtener todos los productos
app.get("/productos", (req, res) => {
  const sql = `
    SELECT 
      id,
      nombre,
      descripcion,
      precio,
      stock,
      categoria
    FROM producto
  `;

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Error al consultar productos:", error);
      return res.status(500).json({ error: "Error al consultar productos" });
    }

    res.json(results);
  });
});

// 🔹 Obtener un producto por id
app.get("/productos/:id", (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT 
      id,
      nombre,
      descripcion,
      precio,
      stock,
      categoria
    FROM producto
    WHERE id = ?
  `;

  db.query(sql, [id], (error, results) => {
    if (error) {
      console.error("Error al consultar el producto:", error);
      return res.status(500).json({ error: "Error al consultar el producto" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(results[0]);
  });
});

// 🔹 Registrar producto
app.post("/productos", (req, res) => {
  const { nombre, descripcion, precio, stock, categoria } = req.body;

  const sql = `
    INSERT INTO producto (nombre, descripcion, precio, stock, categoria)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [nombre, descripcion, precio, stock, categoria], (error, result) => {
    if (error) {
      console.error("Error al registrar producto:", error);
      return res.status(500).json({ error: "Error al registrar producto" });
    }

    res.json({
      mensaje: "Producto registrado correctamente",
      id: result.insertId
    });
  });
});

// 🔹 Actualizar producto
app.put("/productos/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, stock, categoria } = req.body;

  const sql = `
    UPDATE producto
    SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ?
    WHERE id = ?
  `;

  db.query(sql, [nombre, descripcion, precio, stock, categoria, id], (error, result) => {
    if (error) {
      console.error("Error al actualizar producto:", error);
      return res.status(500).json({ error: "Error al actualizar producto" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json({ mensaje: "Producto actualizado correctamente" });
  });
});

// 🔹 Eliminar producto
app.delete("/productos/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM producto WHERE id = ?";

  db.query(sql, [id], (error, result) => {
    if (error) {
      console.error("Error al eliminar producto:", error);
      return res.status(500).json({ error: "Error al eliminar producto" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json({ mensaje: "Producto eliminado correctamente" });
  });
});

// ======================================================
// CRUD DE CLIENTES
// ======================================================

// 🔹 Registrar cliente
app.post("/clientes", (req, res) => {
  const { nombre, correo, direccionEntrega, password } = req.body;

  const sql = `
    INSERT INTO cliente (nombre, correo, direccionEntrega, password, rol)
    VALUES (?, ?, ?, ?, 'cliente')
  `;

  db.query(sql, [nombre, correo, direccionEntrega, password], (error, result) => {
    if (error) {
      console.error("Error al registrar cliente:", error);
      return res.status(500).json({ error: "Error al registrar cliente" });
    }

    res.json({
      mensaje: "Cliente registrado correctamente",
      id: result.insertId
    });
  });
});

// 🔹 Obtener clientes
app.get("/clientes", (req, res) => {
  const sql = "SELECT id, nombre, correo, direccionEntrega, rol FROM cliente";

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Error al consultar clientes:", error);
      return res.status(500).json({ error: "Error al consultar clientes" });
    }

    res.json(results);
  });
});

// 🔹 Actualizar cliente
app.put("/clientes/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, correo, direccionEntrega } = req.body;

  const sql = `
    UPDATE cliente
    SET nombre = ?, correo = ?, direccionEntrega = ?
    WHERE id = ?
  `;

  db.query(sql, [nombre, correo, direccionEntrega, id], (error, result) => {
    if (error) {
      console.error("Error al actualizar cliente:", error);
      return res.status(500).json({ error: "Error al actualizar cliente" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    res.json({ mensaje: "Cliente actualizado correctamente" });
  });
});

// 🔹 Eliminar cliente
app.delete("/clientes/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM cliente WHERE id = ?";

  db.query(sql, [id], (error, result) => {
    if (error) {
      console.error("Error al eliminar cliente:", error);
      return res.status(500).json({ error: "Error al eliminar cliente" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    res.json({ mensaje: "Cliente eliminado correctamente" });
  });
});

// ======================================================
// LOGIN
// ======================================================
app.post("/login", (req, res) => {
  const { correo, password } = req.body;

  const sql = `
    SELECT id, nombre, correo, rol
    FROM cliente
    WHERE correo = ? AND password = ?
  `;

  db.query(sql, [correo, password], (error, results) => {
    if (error) {
      console.error("Error al iniciar sesión:", error);
      return res.status(500).json({ error: "Error al iniciar sesión" });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos" });
    }

    res.json(results[0]);
  });
});

// ======================================================
// INICIAR SERVIDOR
// ======================================================
app.listen(3000, () => {
  console.log("🔥 Servidor corriendo en http://localhost:3000");
  
});