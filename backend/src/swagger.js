const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Calculadora Tributária NAF - API REST',
      version: '1.0.0',
      description: 'API para simulação e comparação tributária entre Pessoa Física e Pessoa Jurídica',
      contact: {
        name: 'NAF - Universidade Christus',
        email: 'naf@unichristus.edu.br'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Servidor de desenvolvimento'
      }
    ],
    tags: [
      { name: 'Health', description: 'Verificação de saúde da API' },
      { name: 'Autenticação', description: 'Login e cadastro de usuários' },
      { name: 'Cálculos', description: 'Cálculos tributários PF e PJ' },
      { name: 'Profissões', description: 'Lista de profissões disponíveis' },
      { name: 'Parâmetros', description: 'Parâmetros tributários vigentes' },
      { name: 'Simulações', description: 'CRUD de simulações tributárias' }
    ]
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
