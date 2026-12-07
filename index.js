const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
// Cambia esta clave por una tuya (solo quien la tenga puede guardar datos)
const CLAVE = process.env.CLAVE_APP || 'CAMBIA-ESTA-CLAVE';
const ARCHIVO = path.join(__dirname, 'datos.json');

app.use(express.json({ limit: '1mb' }));

// Permite que la app (APK) se conecte desde otro origen
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-clave');
  res.set('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

function leer() {
  try { return JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); }
  catch (e) { return { completed: {}, notes: {}, updatedAt: null }; }
}

app.get('/', (req, res) => res.send('Servidor de mantenimiento activo'));

// Cualquiera con la app puede VER el avance
app.get('/api/estado', (req, res) => res.json(leer()));

// Solo con la clave correcta se puede GUARDAR
app.put('/api/estado', (req, res) => {
  if (req.get('x-clave') !== CLAVE) return res.status(401).json({ error: 'Clave incorrecta' });
  const body = req.body || {};
  const data = { completed: body.completed || {}, notes: body.notes || {}, updatedAt: new Date().toISOString() };
  fs.writeFileSync(ARCHIVO, JSON.stringify(data));
  res.json(data);
});

const PORT = process.env.SERVER_PORT || 8080;
app.listen(PORT, '0.0.0.0', () => console.log('Listening on port ' + PORT));
