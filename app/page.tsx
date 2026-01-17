"use client";
import React, { useState } from 'react';
import { Home, PlusCircle, History, BarChart3, Search, TrendingUp } from 'lucide-react';

export default function MercadoApp() {
  const [activeTab, setActiveTab] = useState('home');
  
  // Lista de compras que começa com dois exemplos
  const [compras, setCompras] = useState([
    { id: 1, item: 'Leite Integral', preco: 4.59, mercado: 'Pão de Açúcar', data: 'Ontem' },
  ]);

  // Estados para os campos do formulário
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [mercado, setMercado] = useState('');

  // Função que é disparada ao clicar no botão Salvar
  const salvarCompra = () => {
    const valorFormatado = valor.replace(',', '.');

    if (!nome || !valorFormatado || isNaN(parseFloat(valorFormatado))) {
      return alert("Preencha o nome e um preço válido!");
    }

    const novaCompra = {
      id: Date.now(),
      item: nome,
      preco: parseFloat(valorFormatado),
      mercado: mercado || 'Não informado',
      data: new Date().toLocaleDateString('pt-BR')
    };

    setCompras([novaCompra, ...compras]); // Adiciona no topo
    setNome(''); setValor(''); setMercado(''); // Limpa o formulário
    setActiveTab('home'); // Volta para a tela inicial
  };

  // Função para adicionar uma nova compra
  const adicionarCompra = (novoItem: any) => {
    setCompras([novoItem, ...compras]); // Adiciona o novo no topo da lista
    setActiveTab('home'); // Volta para a tela inicial para ver o resultado
  };

  return (
  <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-24 font-sans">
    <div className="max-w-md mx-auto">
      
      {/* HEADER */}
      <header className="flex justify-between items-center mb-8 pt-4">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Meus <span className="text-fuchsia-500">Preços</span>
        </h1>
        <div className="bg-slate-900 p-2 rounded-full border border-slate-800">
          <TrendingUp className="text-fuchsia-500" size={24} />
        </div>
      </header>

      {/* CONTEÚDO DAS ABAS */}
      {activeTab === 'home' && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-400">Últimas adições</h2>
          
          <div className="grid gap-3">
            {compras.length === 0 ? (
              <p className="text-slate-500 text-center py-10 italic">Nenhum preço salvo ainda...</p>
            ) : (
              compras.map((compra) => (
                <div key={compra.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex justify-between items-center shadow-xl">
                  <div>
                    <p className="font-bold text-slate-100 text-lg">{compra.item}</p>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                      {compra.mercado} • {compra.data}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-fuchsia-400 text-xl">
                      R$ {compra.preco.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'novo' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-bold text-fuchsia-500">Novo Preço</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2">O que você comprou?</label>
              <input 
                type="text" 
                value={nome} 
                onChange={(e) => setNome(e.target.value)} 
                placeholder="Ex: Pasta de Amendoim" 
                className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600" 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Preço (R$)</label>
                <input 
                  type="text" 
                  inputMode="decimal"
                  value={valor} 
                  onChange={(e) => setValor(e.target.value)} 
                  placeholder="0,00" 
                  className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Mercado</label>
                <input 
                  type="text" 
                  value={mercado} 
                  onChange={(e) => setMercado(e.target.value)} 
                  placeholder="Ex: Carrefour" 
                  className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600" 
                />
              </div>
            </div>

            <button 
              onClick={salvarCompra} 
              className="w-full bg-fuchsia-600 hover:bg-fuchsia-700 text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-fuchsia-900/20 active:scale-95 transition-all mt-4"
            >
              SALVAR NO HISTÓRICO
            </button>
          </div>
        </div>
      )}

      {/* MENU INFERIOR FIXO */}
      <nav className="fixed bottom-6 left-4 right-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-2 flex justify-around items-center shadow-2xl z-50">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'home' ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
        >
          <Home size={24} />
          <span className="text-[10px] font-bold mt-1 uppercase">Início</span>
        </button>
        <button 
          onClick={() => setActiveTab('novo')}
          className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'novo' ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
        >
          <PlusCircle size={24} />
          <span className="text-[10px] font-bold mt-1 uppercase">Novo</span>
        </button>
        <button className="flex flex-col items-center p-3 text-slate-500 opacity-50 cursor-not-allowed">
          <Search size={24} />
          <span className="text-[10px] font-bold mt-1 uppercase">Buscar</span>
        </button>
      </nav>

    </div>
  </main>
);
}