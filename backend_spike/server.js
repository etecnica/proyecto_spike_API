const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 conexión a MySQL
const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "1234",
  database: "db_spike",
  port: 3307
});

// probar conexión
db.connect((error) => {
  if (error) {
    console.error("❌ Error de conexión:", error);
  } else {
    console.log("✅ Conectado a MySQL");
  }
});

// ruta de prueba
app.get("/", (req, res) => {
  res.send("🚀 Servidor funcionando correctamente");
});
// 🔹 Obtener productos
app.get("/productos", (req, res) => {
  const sql = "SELECT * FROM producto";

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Error al consultar productos:", error);
      res.status(500).json({ error: "Error al consultar productos" });
    } else {
      res.json(results);
    }
  });
});


// 🔹 Registrar cliente (nuevo)
app.post("/clientes", (req, res) => {
  const { nombre, correo, direccionEntrega, password } = req.body;

  const sql = `
    INSERT INTO cliente (nombre, correo, direccionEntrega, password, rol)
    VALUES (?, ?, ?, ?, 'cliente')
  `;

  db.query(sql, [nombre, correo, direccionEntrega, password], (error, result) => {
    if (error) {
      console.error("Error al registrar cliente:", error);
      res.status(500).json({ error: "Error al registrar cliente" });
    } else {
      res.json({
        mensaje: "Cliente registrado correctamente",
        id: result.insertId
      });
    }
  });
});
// SELECT clientes
app.get("/clientes", (req, res) => {
  const sql = "SELECT id, nombre, correo, direccionEntrega, rol FROM cliente";

  db.query(sql, (error, results) => {
    if (error) {
      res.status(500).json({ error: "Error al consultar clientes" });
    } else {
      res.json(results);
    }
  });
});

// UPDATE cliente
app.put("/clientes/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, correo, direccionEntrega } = req.body;

  const sql = `
    UPDATE cliente
    SET nombre = ?, correo = ?, direccionEntrega = ?
    WHERE id = ?
  `;

  db.query(sql, [nombre, correo, direccionEntrega, id], (error) => {
    if (error) {
      res.status(500).json({ error: "Error al actualizar cliente" });
    } else {
      res.json({ mensaje: "Cliente actualizado correctamente" });
    }
  });
});

// DELETE cliente
app.delete("/clientes/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM cliente WHERE id = ?";

  db.query(sql, [id], (error) => {
    if (error) {
      res.status(500).json({ error: "Error al eliminar cliente" });
    } else {
      res.json({ mensaje: "Cliente eliminado correctamente" });
    }
  });
});

// login
app.post("/login", (req, res) => {
  const { correo, password } = req.body;

  const sql = `
    SELECT id, nombre, correo, rol
    FROM cliente
    WHERE correo = ? AND password = ?
  `;

  db.query(sql, [correo, password], (error, results) => {
    if (error) {
      res.status(500).json({ error: "Error al iniciar sesión" });
    } else {
      if (results.length === 0) {
        res.status(401).json({ error: "Correo o contraseña incorrectos" });
      } else {
        res.json(results[0]);
      }
    }
  });
});



// iniciar servidor
app.listen(3000, () => {
  console.log("🔥 Servidor corriendo en http://localhost:3000");
});