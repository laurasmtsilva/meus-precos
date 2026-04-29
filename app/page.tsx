"use client";
import React, { useState, useEffect } from 'react';
// 1. Adicionamos o ícone de lixeira (Trash2)
import { Home, PlusCircle, Search, TrendingUp, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase'; 
// 2. Adicionamos o 'doc' e 'deleteDoc' nas importações do firestore
import { collection, addDoc, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';

export default function MercadoApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [compras, setCompras] = useState<any[]>([]);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [mercado, setMercado] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "compras"), orderBy("data", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const itens: any[] = [];
      querySnapshot.forEach((doc) => {
        itens.push({ id: doc.id, ...doc.data() });
      });
      setCompras(itens);
      setCarregando(false);
    });
    return () => unsubscribe();
  }, []);

  const salvarCompra = async () => {
    const valorFormatado = valor.replace(',', '.');
    if (!nome || !valorFormatado || isNaN(parseFloat(valorFormatado))) {
      return alert("Preencha o nome e um preço válido!");
    }

    try {
      await addDoc(collection(db, "compras"), {
        item: nome,
        preco: parseFloat(valorFormatado),
        mercado: mercado || 'Não informado',
        data: new Date().toISOString()
      });
      setNome(''); setValor(''); setMercado('');
      setActiveTab('home');
    } catch (e) {
      console.error("Erro ao salvar: ", e);
      alert("Erro ao salvar no banco de dados.");
    }
  };

  // 3. FUNÇÃO PARA EXCLUIR UM ITEM
  const excluirCompra = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este preço?")) {
      try {
        await deleteDoc(doc(db, "compras", id));
        // Não precisamos atualizar o estado manualmente, o onSnapshot faz isso sozinho!
      } catch (e) {
        console.error("Erro ao excluir: ", e);
        alert("Erro ao excluir o item.");
      }
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-24 font-sans">
      <div className="max-w-md mx-auto">
        
        <header className="flex justify-between items-center mb-8 pt-4">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Meus <span className="text-fuchsia-500">Preços</span>
          </h1>
          <div className="bg-slate-900 p-2 rounded-full border border-slate-800">
            <TrendingUp className="text-fuchsia-500" size={24} />
          </div>
        </header>

        {activeTab === 'home' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-400">Últimas adições</h2>
            
            <div className="grid gap-3">
              {carregando ? (
                <p className="text-slate-500 text-center py-10 animate-pulse">Carregando preços...</p>
              ) : compras.length === 0 ? (
                <p className="text-slate-500 text-center py-10 italic">Nenhum preço salvo ainda...</p>
              ) : (
                compras.map((compra) => (
                  <div key={compra.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex justify-between items-center shadow-xl group">
                    <div className="flex-1">
                      <p className="font-bold text-slate-100 text-lg">{compra.item}</p>
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                        {compra.mercado} • {new Date(compra.data).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-black text-fuchsia-400 text-xl">
                          R$ {compra.preco.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                      
                      {/* 4. BOTÃO DE EXCLUIR */}
                      <button 
                        onClick={() => excluirCompra(compra.id)}
                        className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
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
                  className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600 text-white" 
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
                    className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600 text-white" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-2">Mercado</label>
                  <input 
                    type="text" 
                    value={mercado} 
                    onChange={(e) => setMercado(e.target.value)} 
                    placeholder="Ex: Carrefour" 
                    className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600 text-white" 
                  />
                </div>
              </div>

              <button 
                onClick={salvarCompra} 
                className="w-full bg-fuchsia-600 hover:bg-fuchsia-700 text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-fuchsia-900/20 active:scale-95 transition-all mt-4"
              >
                SALVAR NO FIREBASE
              </button>
            </div>
          </div>
        )}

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