import { sql } from '@vercel/postgres';

export default async function Instalar() {
  try {
    // Esse comando cria a tabela usando a conexão interna da Vercel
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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="bg-slate-900 border border-fuchsia-500/50 p-8 rounded-3xl text-center shadow-2xl shadow-fuchsia-500/20">
          <h1 className="text-2xl font-bold text-fuchsia-500 mb-4">✨ Banco de Dados Pronto!</h1>
          <p className="text-slate-300">A tabela <code className="text-fuchsia-300 bg-fuchsia-500/10 px-2 py-1 rounded">compras</code> foi criada com sucesso.</p>
          <p className="mt-6 text-sm text-slate-500 italic">Você já pode fechar esta página e voltar para o app.</p>
        </div>
      </div>
    );
  } catch (error: any) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-red-400">
        <div className="bg-slate-900 border border-red-500/50 p-8 rounded-3xl">
          <h1 className="text-xl font-bold mb-2">❌ Erro na Instalação</h1>
          <pre className="text-xs bg-black/50 p-4 rounded-xl overflow-auto max-w-md">
            {JSON.stringify(error, null, 2)}
          </pre>
        </div>
      </div>
    );
  }
}