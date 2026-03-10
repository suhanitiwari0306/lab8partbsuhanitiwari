import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Sequelize, DataTypes } from 'sequelize';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'mysql',
  logging: false,
});

const Employee = sequelize.define('employees', {
  employee_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  birthdate: { type: DataTypes.DATEONLY, allowNull: true },
  salary: { type: DataTypes.DECIMAL(12, 2), allowNull: true }
}, {
  tableName: 'employees',
  timestamps: false,
  underscored: true
});

// READ all
app.get('/api/employees', async (_req, res) => {
  try {
    const rows = await Employee.findAll({ order: [['employee_id', 'ASC']] });
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// READ one
app.get('/api/employees/:id', async (req, res) => {
  try {
    const row = await Employee.findByPk(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// CREATE
app.post('/api/employees', async (req, res) => {
  try {
    const { first_name, last_name, email, birthdate, salary } = req.body;

    const row = await Employee.create({
      first_name,
      last_name,
      email,
      birthdate: birthdate || null,
      salary: salary === '' || salary === undefined ? null : Number(salary)
    });

    res.status(201).json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// UPDATE
app.put('/api/employees/:id', async (req, res) => {
  try {
    const { first_name, last_name, email, birthdate, salary } = req.body;

    const row = await Employee.findByPk(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    await row.update({
      first_name,
      last_name,
      email,
      birthdate: birthdate || null,
      salary: salary === '' || salary === undefined ? null : Number(salary)
    });

    res.json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// DELETE
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const row = await Employee.findByPk(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    await row.destroy();
    res.json({ message: 'Employee deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

const port = process.env.PORT || 5001;

try {
  await sequelize.authenticate();
  console.log('Database connected');
  app.listen(port, () => console.log(`API listening on :${port}`));
} catch (err) {
  console.error('DB connection failed', err);
  process.exit(1);
}