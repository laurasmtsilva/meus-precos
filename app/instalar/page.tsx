export const dynamic = 'force-dynamic';

import { createClient } from '@vercel/postgres';

export default async function Instalar() {
  // Usamos o createClient porque ele lida melhor com links do Prisma/Neon
  const client = createClient({
    connectionString: process.env.POSTGRES_URL
  });

  try {
    await client.connect();
    
    // Comando para criar a tabela
    await client.sql`
      CREATE TABLE IF NOT EXISTS compras (
        id SERIAL PRIMARY KEY,
        item TEXT NOT NULL,
        preco DECIMAL(10,2) NOT NULL,
        mercado TEXT,
        data TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
        <div className="bg-slate-900 border-2 border-fuchsia-500 p-8 rounded-3xl shadow-[0_0_20px_rgba(192,38,211,0.3)]">
          <h1 className="text-3xl font-black text-fuchsia-500 mb-2">VITÓRIA! 🚀</h1>
          <p className="text-slate-300 font-medium">O banco de dados foi configurado com sucesso.</p>
          <div className="mt-6 py-2 px-4 bg-fuchsia-500/10 rounded-full border border-fuchsia-500/20 text-fuchsia-400 text-sm">
            Tabela "compras" pronta para uso
          </div>
        </div>
      </div>
    );
  } catch (error: any) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-red-400 font-mono">
        <div className="bg-slate-900 border border-red-500 p-8 rounded-3xl max-w-lg overflow-hidden">
          <h1 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span>❌</span> Erro de Conexão
          </h1>
          <p className="text-sm text-slate-400 mb-4">{error.message}</p>
        </div>
      </div>
    );
  } finally {
    // Tenta fechar a conexão se ela foi aberta
    try { await client.end(); } catch (e) {}
  }
}