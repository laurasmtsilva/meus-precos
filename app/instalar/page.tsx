export const dynamic = 'force-dynamic'; // 1. Evita erro de Build

import { createClient } from '@vercel/postgres';

export default async function Instalar() {
  // 2. Cria o cliente manual conforme o erro pediu
  const client = createClient({
    connectionString: process.env.POSTGRES_URL,
  });

  try {
    // Abre a conexão
    await client.connect();

    // Cria a tabela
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
        <div className="bg-slate-900 border-2 border-green-500 p-10 rounded-3xl shadow-[0_0_30px_rgba(34,197,94,0.3)]">
          <h1 className="text-4xl mb-4">🏆</h1>
          <h1 className="text-3xl font-black text-white mb-2">VITÓRIA!</h1>
          <p className="text-slate-400">A tabela foi criada e a conexão foi fechada corretamente.</p>
        </div>
      </div>
    );

  } catch (error: any) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-red-400">
        <div className="bg-slate-900 border border-red-500 p-8 rounded-3xl max-w-lg">
          <h1 className="text-xl font-bold mb-2">❌ Erro</h1>
          <pre className="text-xs whitespace-pre-wrap break-words">
            {error.message}
          </pre>
        </div>
      </div>
    );
  } finally {
    // 3. O SEGREDO: Fecha a conexão custe o que custar!
    // Isso impede que a página fique em "Waiting..."
    await client.end();
  }
}