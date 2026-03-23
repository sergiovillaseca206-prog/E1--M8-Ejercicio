require('dotenv').config();

const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


// Middleware

app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    console.log(
      `${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start}ms)`
    );
  });

  next();
});

// Conexión DB

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: process.env.DB_DIALECT
  }
);


// Modelo

const Tarea = sequelize.define('Tarea', {
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT
  },
  completada: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
  }, {
  timestamps: false
});

// CRUD

// GET 

app.get('/tareas', async (req, res) => {
  try {
    const tareas = await Tarea.findAll();

    console.log('📥 GET /tareas → 200 OK');
    console.table(tareas.map(t => t.toJSON()));

    res.status(200).json(tareas);
  } catch (error) {
    console.error('❌ GET /tareas → 500 ERROR');
    res.status(500).json({ error: 'Error al obtener tareas' });
  }
});


// GET ID

app.get('/tareas/:id', async (req, res) => {
  try {
    const tarea = await Tarea.findByPk(req.params.id);

    if (!tarea) {
      console.warn('🧨 GET /tareas/:id → 404 NOT FOUND');
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    console.log('📥 GET /tareas/:id → 200 OK');
    console.table([tarea.toJSON()]);

    res.json(tarea);
  } catch (error) {
    console.error('❌ GET /tareas/:id → 500 ERROR');
    res.status(500).json({ error: 'Error al buscar la tarea' });
  }
});


// POST

app.post('/tareas', async (req, res) => {
  try {
    const nueva = await Tarea.create(req.body);

    console.log('✅ POST /tareas → 201 CREATED');
    console.table([nueva.toJSON()]);

    res.status(201).json(nueva);
  } catch (error) {
    console.error('❌ POST /tareas → 500 ERROR');
    res.status(500).json({ error: 'Error al crear la tarea' });
  }
});


// PUT

app.put('/tareas/:id', async (req, res) => {
  try {
    const [filas] = await Tarea.update(req.body, {
      where: { id: req.params.id }
    });

    if (filas === 0) {
      console.warn('⚠️ PUT /tareas/:id → 404 NOT FOUND');
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const tareaActualizada = await Tarea.findByPk(req.params.id);

    console.log('✏️ PUT /tareas/:id → 200 OK');
    console.table([tareaActualizada.toJSON()]);

    res.json(tareaActualizada);

  } catch (error) {
    console.error('❌ PUT /tareas/:id → 500 ERROR');
    res.status(500).json({ error: 'Error al actualizar la tarea' });
  }
});


// DELETE

app.delete('/tareas/:id', async (req, res) => {
  try {
    const filas = await Tarea.destroy({
      where: { id: req.params.id }
    });

    if (filas === 0) {
      console.warn('⚠️ DELETE /tareas/:id → 404 NOT FOUND');
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    console.log('🗑️ DELETE /tareas/:id → 204 NO CONTENT');

    res.status(204).send();

  } catch (error) {
    console.error('❌ DELETE /tareas/:id → 500 ERROR');
    res.status(500).json({ error: 'Error al eliminar la tarea' });
  }
});

// SERVIDOR

async function start() {
  try {
   await sequelize.authenticate();
    console.log('✅ BD conectada');

    await sequelize.sync();
    console.log('✅ Tablas listas');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('❌ Error al iniciar:', error);
  }
}

start();