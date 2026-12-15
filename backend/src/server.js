const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const authRoutes = require('./routes/authRoutes');
const calculoRoutes = require('./routes/calculoRoutes');
const parametroRoutes = require('./routes/parametroRoutes');
const simulacaoRoutes = require('./routes/simulacaoRoutes');

const globalErrorHandler = require('./utils/handler/globalErrorHandler');

const app = express();
const PORT = process.env.BACKEND_PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/auth', authRoutes);
app.use('/calculos', calculoRoutes);
app.use('/api', parametroRoutes);
app.use('/api/simulacoes', simulacaoRoutes);

app.get('/', (req, res) => {
    res.json({
        status: "Sucesso",
        message: "Backend da Calculadora NAF rodando com Express no Docker!"
    });
});

app.use(globalErrorHandler);

app.listen(PORT, () => {
    console.log(`Servidor Express rodando na porta ${PORT}`);
});
