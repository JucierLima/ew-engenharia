require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { generateOCPDF } = require('./services/pdfService');
const ocRoutes = require('./routes/ocRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', ocRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'EW Engenharia OC Backend Running', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`Servidor OC rodando na porta ${PORT}`);
});
