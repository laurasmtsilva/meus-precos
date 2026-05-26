"use client";
import React, { useState, useEffect } from 'react';
import { Home, PlusCircle, Search, TrendingUp, Trash2, X, LogOut, Lock, Mail, Check } from 'lucide-react';
import { db, auth } from '../lib/firebase'; 
import { collection, addDoc, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

export default function MercadoApp() {
  // ESTADOS DE AUTENTICAÇÃO
  const [usuario, setUsuario] = useState<any>(null);
  const [emailAuth, setEmailAuth] = useState('');
  const [senhaAuth, setSenhaAuth] = useState('');
  const [modoRegistro, setModoRegistro] = useState(false);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  // ESTADOS DO APLICATIVO
  const [activeTab, setActiveTab] = useState('home');
  const [compras, setCompras] = useState<any[]>([]);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [mercado, setMercado] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [busca, setBusca] = useState('');

  // ESTADOS PARA SUGESTÃO DE PRODUTOS
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [sugestoesFiltradas, setSugestoesFiltradas] = useState<string[]>([]);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);

  // ESTADOS PARA SUGESTÃO DE MERCADOS
  const [sugestoesMercado, setSugestoesMercado] = useState<string[]>([]);
  const [sugestoesMercadoFiltradas, setSugestoesMercadoFiltradas] = useState<string[]>([]);
  const [mostrarSugestoesMercado, setMostrarSugestoesMercado] = useState(false);

  // MONITORIZAR O ESTADO DO UTILIZADOR
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setCarregandoAuth(false);
    });
    return () => unsubscribeAuth();
  }, []);

  // BUSCAR DADOS
  useEffect(() => {
    if (!usuario) return;

    setCarregandoDados(true);
    const q = query(collection(db, "compras"), orderBy("data", "desc"));
    const unsubscribeDados = onSnapshot(q, (querySnapshot) => {
      const itens: any[] = [];
      const nomesUnicos = new Set<string>();
      const mercadosUnicos = new Set<string>();

      querySnapshot.forEach((doc) => {
        const dados = doc.data();
        itens.push({ id: doc.id, ...dados });
        
        if (dados.item) {
          nomesUnicos.add(dados.item.trim());
        }

        if (dados.mercado && dados.mercado.trim() !== 'Não informado') {
          mercadosUnicos.add(dados.mercado.trim());
        }
      });

      setCompras(itens);
      setSugestoes(Array.from(nomesUnicos).sort());
      setSugestoesMercado(Array.from(mercadosUnicos).sort());
      setCarregandoDados(false);
    });

    return () => unsubscribeDados();
  }, [usuario]);

  // GERENCIAR FILTRO DE SUGESTÕES DE PRODUTOS (CORRIGIDO)
  useEffect(() => {
    if (nome.trim() === '') {
      setSugestoesFiltradas([]);
      return;
    }
    // Aqui estava "congestoes", arrumei para "sugestoes" e adicionei a tipagem (produto: string)
    const filtradas = sugestoes.filter((produto: string) =>
      produto.toLowerCase().includes(nome.toLowerCase()) &&
      produto.toLowerCase() !== nome.toLowerCase()
    );
    setSugestoesFiltradas(filtradas);
  }, [nome, sugestoes]);

  // GERENCIAR FILTRO DE SUGESTÕES DE MERCADOS (CORRIGIDO)
  useEffect(() => {
    if (mercado.trim() === '') {
      setSugestoesMercadoFiltradas([]);
      return;
    }
    const filtradas = sugestoesMercado.filter((m: string) =>
      m.toLowerCase().includes(mercado.toLowerCase()) &&
      m.toLowerCase() !== mercado.toLowerCase() 
    );
    setSugestoesMercadoFiltradas(filtradas);
  }, [mercado, sugestoesMercado]);

  // LÓGICA DE FILTRO DA BUSCA
  const comprasFiltradas = compras.filter((compra: any) => 
    compra.item?.toLowerCase().includes(busca.toLowerCase()) ||
    compra.mercado?.toLowerCase().includes(busca.toLowerCase())
  );

  // FUNÇÕES DE AUTENTICAÇÃO
  const lidarComLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAuth || !senhaAuth) return alert("Preencha todos os campos!");
    try {
      await signInWithEmailAndPassword(auth, emailAuth, senhaAuth);
    } catch (error: any) {
      console.error(error);
      alert("Erro ao entrar: Verifique o e-mail e a senha.");
    }
  };

  const lidarComRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAuth || !senhaAuth) return alert("Preencha todos os campos!");
    if (senhaAuth.length < 6) return alert("A senha deve ter pelo menos 6 caracteres!");
    try {
      await createUserWithEmailAndPassword(auth, emailAuth, senhaAuth);
      alert("Conta criada com sucesso!");
    } catch (error: any) {
      console.error(error);
      alert("Erro ao criar conta. Verifique se o e-mail é válido.");
    }
  };

  const fazerLogout = () => {
    if (confirm("Deseja mesmo sair da sua conta?")) {
      signOut(auth);
    }
  };

  // FUNÇÕES DO BANCO DE DADOS
  const salvarCompra = async () => {
    const nomeFormatado = nome.trim(); 
    const mercadoFormatado = mercado.trim();
    const valorFormatado = valor.replace(',', '.');

    if (!nomeFormatado || !valorFormatado || isNaN(parseFloat(valorFormatado))) {
      return alert("Preencha o nome e um preço válido!");
    }

    try {
      await addDoc(collection(db, "compras"), {
        item: nomeFormatado,
        preco: parseFloat(valorFormatado),
        mercado: mercadoFormatado || 'Não informado',
        data: new Date().toISOString(),
        criadoPor: usuario.email
      });
      setNome(''); setValor(''); setMercado('');
      setActiveTab('home');
    } catch (e) {
      console.error("Erro ao salvar: ", e);
      alert("Erro ao salvar no banco de dados.");
    }
  };

  const excluirCompra = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este preço?")) {
      try {
        await deleteDoc(doc(db, "compras", id));
      } catch (e) {
        console.error("Erro ao excluir: ", e);
        alert("Erro ao excluir o item.");
      }
    }
  };

  // TELA DE CARREGAMENTO INICIAL
  if (carregandoAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <p className="animate-pulse font-bold">A inicializar segurança...</p>
      </div>
    );
  }

  // TELA DE LOGIN / REGISTRO
  if (!usuario) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-6">
          <div className="text-center">
            <div className="inline-block bg-fuchsia-500/10 p-4 rounded-full border border-fuchsia-500/20 mb-3">
              <TrendingUp className="text-fuchsia-500" size={32} />
            </div>
            <h1 className="text-3xl font-black">Meus <span className="text-fuchsia-500">Preços</span></h1>
            <p className="text-sm text-slate-400 mt-1">
              {modoRegistro ? "Crie a sua conta de acesso" : "Faça login para gerir os seus preços"}
            </p>
          </div>

          <form onSubmit={modoRegistro ? lidarComRegistro : lidarComLogin} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input 
                type="email" 
                placeholder="Seu e-mail"
                value={emailAuth}
                onChange={(e) => setEmailAuth(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-fuchsia-500 transition-all text-white"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input 
                type="password" 
                placeholder="Sua senha"
                value={senhaAuth}
                onChange={(e) => setSenhaAuth(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-fuchsia-500 transition-all text-white"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-fuchsia-600 hover:bg-fuchsia-700 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-lg shadow-fuchsia-900/20 active:scale-95"
            >
              {modoRegistro ? "CRIAR CONTA" : "ENTRAR NO APP"}
            </button>
          </form>

          <div className="text-center pt-2">
            <button 
              onClick={() => setModoRegistro(!modoRegistro)}
              className="text-xs font-semibold text-fuchsia-400 hover:underline"
            >
              {modoRegistro ? "Já tem uma conta? Entre aqui" : "Não tem conta? Registe-se com o seu e-mail"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-24 font-sans">
      <div className="max-w-md mx-auto">
        
        {/* HEADER */}
        <header className="flex justify-between items-center mb-8 pt-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Meus <span className="text-fuchsia-500">Preços</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-medium truncate max-w-[180px]">
              Olá, {usuario.email}
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={fazerLogout}
              className="bg-slate-900 p-2 rounded-full border border-slate-800 text-slate-400 hover:text-red-400 transition-colors"
              title="Sair da conta"
            >
              <LogOut size={20} />
            </button>
            <div className="bg-slate-900 p-2 rounded-full border border-slate-800">
              <TrendingUp className="text-fuchsia-500" size={20} />
            </div>
          </div>
        </header>

        {/* CONTEÚDO: HOME */}
        {activeTab === 'home' && (
          <>
            <div className="relative mb-6 animate-in fade-in duration-500">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input 
                type="text"
                placeholder="Buscar item ou mercado..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-12 outline-none focus:border-fuchsia-500 transition-all text-white"
              />
              {busca && (
                <button 
                  onClick={() => setBusca('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-400">
                {busca ? `Resultados para "${busca}"` : "Últimas adições"}
              </h2>
              
              <div className="grid gap-3">
                {carregandoDados ? (
                  <p className="text-slate-500 text-center py-10 animate-pulse">Carregando preços...</p>
                ) : comprasFiltradas.length === 0 ? (
                  <p className="text-slate-500 text-center py-10 italic">
                    {busca ? "Nenhum resultado encontrado..." : "Nenhum preço salvo ainda..."}
                  </p>
                ) : (
                  comprasFiltradas.map((compra: any) => (
                    <div key={compra.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex justify-between items-center shadow-xl">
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
          </>
        )}

        {/* CONTEÚDO: NOVO PREÇO */}
        {activeTab === 'novo' && (
           <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <h2 className="text-2xl font-bold text-fuchsia-500">Novo Preço</h2>
           <div className="space-y-4 relative">
             
             {/* CAMPO DO PRODUTO */}
             <div className="relative">
               <label className="block text-sm font-semibold text-slate-400 mb-2">O que você comprou?</label>
               <input 
                 type="text" 
                 value={nome} 
                 onChange={(e) => setNome(e.target.value)} 
                 onFocus={() => setMostrarSugestoes(true)}
                 onBlur={() => setTimeout(() => setMostrarSugestoes(false), 200)}
                 placeholder="Ex: Pasta de Amendoim" 
                 className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600 text-white" 
               />

               {mostrarSugestoes && sugestoesFiltradas.length > 0 && (
                 <div className="absolute left-0 right-0 top-[88px] bg-slate-900 border-2 border-slate-800 rounded-xl shadow-2xl max-h-48 overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-150">
                   {sugestoesFiltradas.map((sugestao, index) => (
                     <button
                       key={index}
                       type="button"
                       onClick={() => {
                         setNome(sugestao);
                         setMostrarSugestoes(false);
                       }}
                       className="w-full text-left p-4 hover:bg-fuchsia-600/10 hover:text-fuchsia-400 border-b border-slate-800/50 last:border-0 flex justify-between items-center font-medium transition-colors"
                     >
                       <span>{sugestao}</span>
                       <Check size={16} className="text-fuchsia-500 opacity-60" />
                     </button>
                   ))}
                 </div>
               )}
             </div>
             
             {/* GRID: PREÇO E MERCADO */}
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

               {/* CAMPO DO MERCADO */}
               <div className="relative">
                 <label className="block text-sm font-semibold text-slate-400 mb-2">Mercado</label>
                 <input 
                   type="text" 
                   value={mercado} 
                   onChange={(e) => setMercado(e.target.value)} 
                   onFocus={() => setMostrarSugestoesMercado(true)}
                   onBlur={() => setTimeout(() => setMostrarSugestoesMercado(false), 200)}
                   placeholder="Ex: Carrefour" 
                   className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all placeholder:text-slate-600 text-white" 
                 />

                 {mostrarSugestoesMercado && sugestoesMercadoFiltradas.length > 0 && (
                   <div className="absolute left-0 right-0 top-[88px] bg-slate-900 border-2 border-slate-800 rounded-xl shadow-2xl max-h-48 overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-150">
                     {sugestoesMercadoFiltradas.map((sugestao, index) => (
                       <button
                         key={index}
                         type="button"
                         onClick={() => {
                           setMercado(sugestao);
                           setMostrarSugestoesMercado(false);
                         }}
                         className="w-full text-left p-4 hover:bg-fuchsia-600/10 hover:text-fuchsia-400 border-b border-slate-800/50 last:border-0 flex justify-between items-center font-medium transition-colors"
                       >
                         <span className="truncate">{sugestao}</span>
                         <Check size={14} className="text-fuchsia-500 opacity-60 flex-shrink-0 ml-1" />
                       </button>
                     ))}
                   </div>
                 )}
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

        {/* MENU INFERIOR FIXO */}
        <nav className="fixed bottom-6 left-4 right-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-2 flex justify-around items-center shadow-2xl z-50">
          <button 
            onClick={() => {setActiveTab('home'); setBusca('');}}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'home' && !busca ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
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

          <button 
            onClick={() => {setActiveTab('home'); setTimeout(() => document.querySelector('input')?.focus(), 100);}}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'home' && busca ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
          >
            <Search size={24} />
            <span className="text-[10px] font-bold mt-1 uppercase">Buscar</span>
          </button>
        </nav>

      </div>
    </main>
  );
}