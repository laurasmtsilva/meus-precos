require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@vercel/postgres');

async function criarTabela() {
  // Aqui usamos o POSTGRES_URL que está no seu arquivo .env.local
  const client = createClient({
    connectionString: process.env.POSTGRES_URL
  });
  
  try {
    await client.connect();
    
    await client.sql`
      CREATE TABLE IF NOT EXISTS compras (
        id SERIAL PRIMARY KEY,
        item TEXT NOT NULL,
        preco DECIMAL(10,2) NOT NULL,
        mercado TEXT,
        data TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log("✅ Tabela 'compras' criada com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao criar tabela:", error);
  } finally {
    await client.end();
  }
}

criarTabela();