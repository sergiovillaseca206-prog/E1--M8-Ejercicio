require('dotenv').config();

const express = require('express');
const { Sequelize, DataTypes } = require('sequelize'); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Conexión a la base de datos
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

// Modelo Tarea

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
});

// CRUD
// todas las tareas

app.get('/tareas', async (req, res) => {
    try {
        const tareas = await Tarea.findAll();
        res.json(tareas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener las tareas' });
    } 
});

// tarea por id
app.get('/tareas/:id', async (req, res) => {
  try {
    const tarea = await Tarea.findByPk(req.params.id);

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json(tarea);
  } catch (error) {
    res.status(500).json({ error: 'Error al buscar la tarea' });
  }
});

// crear tarea

app.post('/tareas', async (req, res) => {
  try {
    const nuevaTarea = await Tarea.create(req.body);
    res.status(201).json(nuevaTarea);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la tarea' });
  }
});

// actualizar tarea

app.put('/tareas/:id', async (req, res) => {
  try {
      const [filas] = await Tarea.update(req.body, {
      where: { id: req.params.id }
    });

    if (filas === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const tareaActualizada = await Tarea.findByPk(req.params.id);
    res.json(tareaActualizada);

  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la tarea' });
  } 
});

// eliminar tarea

app.delete('/tareas/:id', async (req, res) => {
  try {
      const filas = await Tarea.destroy({
      where: { id: req.params.id }
    });

    if (filas === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    res.status(204).send();

  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la tarea' });
  }
});

//servidor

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
    console.error('❌ Error:', error);
  }
}

start();