// Corre antes de qualquer import do backend: os testes nunca usam a base de dados do .env
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI ?? "mongodb://localhost:27017/unisync_test";
process.env.NODE_ENV = "test";
