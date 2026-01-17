"use client";
import React, { useState } from 'react';
import { Home, PlusCircle, History, BarChart3, Search } from 'lucide-react';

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
      preco: parseFloat(valor),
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
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans">
      
      {/* HEADER DINÂMICO */}
      <header className="p-4 bg-white border-b sticky top-0 z-10">
        <h1 className="text-xl font-bold text-emerald-600">Comprei+</h1>
        <p className="text-xs text-gray-500">Logado como: Família Silva</p>
      </header>

      {/* CONTEÚDO PRINCIPAL (Muda conforme a Tab) */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {activeTab === 'home' && (
          <div className="space-y-4">
            <div className="bg-emerald-500 p-4 rounded-2xl text-white shadow-lg">
              <p className="opacity-80 text-sm">Gasto do mês (Casal)</p>
              <h2 className="text-3xl font-bold">R$ 450,20</h2>
            </div>
            
            {compras.map((compra) => (
              <div key={compra.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                <div>
                  <p className="font-medium">{compra.item}</p>
                  <p className="text-xs text-gray-400 font-normal">{compra.mercado} • {compra.data}</p>
                </div>
                <p className="font-bold text-emerald-600">R$ {compra.preco.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'novo' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Novo Preço</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">O que você comprou?</label>
                <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Feijão Preto" className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Preço (R$)</label>
                  <input type="text" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mercado</label>
                  <input type="text" value={mercado} onChange={(e) => setMercado(e.target.value)} placeholder="Ex: Extra" className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
              <button onClick={salvarCompra} className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-md active:scale-95 transition-transform">
                Salvar no Histórico
              </button>
            </div>
          </div>
        )}
      </main>

      {/* BARRA DE NAVEGAÇÃO INFERIOR */}
      <nav className="fixed bottom-0 w-full bg-white border-t px-6 py-3 flex justify-between items-center shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center ${activeTab === 'home' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <Home size={24} />
          <span className="text-[10px] mt-1 font-medium">Início</span>
        </button>
        <button onClick={() => setActiveTab('historial')} className={`flex flex-col items-center ${activeTab === 'historial' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <History size={24} />
          <span className="text-[10px] mt-1 font-medium">Histórico</span>
        </button>
        <button onClick={() => setActiveTab('novo')} className="bg-emerald-600 text-white p-3 rounded-full -mt-12 shadow-lg border-4 border-gray-50 active:scale-90 transition-transform">
          <PlusCircle size={28} />
        </button>
        <button onClick={() => setActiveTab('stats')} className={`flex flex-col items-center ${activeTab === 'stats' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <BarChart3 size={24} />
          <span className="text-[10px] mt-1 font-medium">Análise</span>
        </button>
        <button onClick={() => setActiveTab('search')} className={`flex flex-col items-center ${activeTab === 'search' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <Search size={24} />
          <span className="text-[10px] mt-1 font-medium">Buscar</span>
        </button>
      </nav>
    </div>
  );
}