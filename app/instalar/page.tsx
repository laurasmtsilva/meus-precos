export const dynamic = 'force-dynamic'; 

import { sql } from '@vercel/postgres';

export default async function Instalar() {
  try {
    // O 'sql' gerencia a conexão automaticamente, evitando que o site fique esperando eternamente
    await sql`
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
        <div className="bg-slate-900 border-2 border-green-500 p-10 rounded-3xl shadow-2xl">
          <h1 className="text-4xl mb-4">✅</h1>
          <h1 className="text-2xl font-bold text-green-500 mb-2">Tabela Criada!</h1>
          <p className="text-slate-300">O banco acordou e funcionou.</p>
        </div>
      </div>
    );
  } catch (error: any) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-red-400">
        <div className="bg-slate-900 border border-red-500 p-8 rounded-3xl max-w-lg overflow-auto">
          <h1 className="text-xl font-bold mb-2">Erro no Banco</h1>
          <pre className="text-xs">{error.message}</pre>
          <pre className="text-xs mt-2 text-slate-500">{JSON.stringify(error)}</pre>
        </div>
      </div>
    );
  }
}