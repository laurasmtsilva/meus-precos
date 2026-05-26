"use client";
import React, { useState, useEffect } from 'react';
import { Home, PlusCircle, Search, TrendingUp, Trash2, X, LogOut, Lock, Mail, Check, List, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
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

  // ESTADOS DO APLICATIVO E NAVEGAÇÃO
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'lista', 'novo'
  const [compras, setCompras] = useState<any[]>([]);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [mercado, setMercado] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [busca, setBusca] = useState('');

  // ESTADOS DE AUTOCOMPLETE (CADASTRO)
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [sugestoesFiltradas, setSugestoesFiltradas] = useState<string[]>([]);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const [sugestoesMercado, setSugestoesMercado] = useState<string[]>([]);
  const [sugestoesMercadoFiltradas, setSugestoesMercadoFiltradas] = useState<string[]>([]);
  const [mostrarSugestoesMercado, setMostrarSugestoesMercado] = useState(false);

  // ESTADOS DE PROCURA DE GRÁFICOS (DASHBOARD)
  const [buscaGrafico, setBuscaGrafico] = useState('');
  const [sugestoesGraficoFiltradas, setSugestoesGraficoFiltradas] = useState<string[]>([]);
  const [mostrarSugestoesGrafico, setMostrarSugestoesGrafico] = useState(false);
  const [produtoSelecionadoGrafico, setProdutoSelecionadoGrafico] = useState<string | null>(null);

  // MONITORIZAR O ESTADO DO UTILIZADOR
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setCarregandoAuth(false);
    });
    return () => unsubscribeAuth();
  }, []);

  // BUSCAR DADOS DO FIREBASE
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

  // FILTROS DE AUTOCOMPLETE (CADASTRO)
  useEffect(() => {
    if (nome.trim() === '') {
      setSugestoesFiltradas([]);
      return;
    }
    const filtradas = sugestoes.filter((produto: string) =>
      produto.toLowerCase().includes(nome.toLowerCase()) && produto.toLowerCase() !== nome.toLowerCase()
    );
    setSugestoesFiltradas(filtradas);
  }, [nome, sugestoes]);

  useEffect(() => {
    if (mercado.trim() === '') {
      setSugestoesMercadoFiltradas([]);
      return;
    }
    const filtradas = sugestoesMercado.filter((m: string) =>
      m.toLowerCase().includes(mercado.toLowerCase()) && m.toLowerCase() !== mercado.toLowerCase()
    );
    setSugestoesMercadoFiltradas(filtradas);
  }, [mercado, sugestoesMercado]);

  // FILTRO DE BUSCA PARA VER GRÁFICO (DASHBOARD)
  useEffect(() => {
    if (buscaGrafico.trim() === '') {
      setSugestoesGraficoFiltradas([]);
      return;
    }
    const filtradas = sugestoes.filter((produto: string) =>
      produto.toLowerCase().includes(buscaGrafico.toLowerCase())
    );
    setSugestoesGraficoFiltradas(filtradas);
  }, [buscaGrafico, sugestoes]);

  // FILTRO DA LISTA GERAL DE PRODUTOS (ABA LISTA)
  const comprasFiltradasGeral = compras.filter((compra: any) => 
    compra.item?.toLowerCase().includes(busca.toLowerCase()) ||
    compra.mercado?.toLowerCase().includes(busca.toLowerCase())
  );

  // LÓGICA DO GRÁFICO: Identificar os últimos 3 produtos distintos adicionados
  const obterUltimos3ProdutosDiferentes = () => {
    const nomes: string[] = [];
    for (const compra of compras) {
      if (compra.item && !nomes.includes(compra.item.trim())) {
        nomes.push(compra.item.trim());
      }
      if (nomes.length === 3) break;
    }
    return nomes;
  };

  // FUNÇÃO QUE REDENZIZA O GRÁFICO EM SVG COMPACTO
  const RenderizarGraficoLinha = ({ nomeProduto }: { nomeProduto: string }) => {
    // Filtra todas as compras daquele produto específico e ordena por data (mais antigo para o mais novo)
    const historico = compras
      .filter((c: any) => c.item?.toLowerCase().trim() === nomeProduto.toLowerCase().trim())
      .sort((a: any, b: any) => new Date(a.data).getTime() - new Date(b.data).getTime());

    if (historico.length === 0) return null;

    const precos = historico.map((h: any) => h.preco);
    const precoMax = Math.max(...precos);
    const precoMin = Math.min(...precos);
    const precoAtual = precos[precos.length - 1];
    const precoAntigo = precos[0];
    
    // Calcula variação percentual entre a primeira e a última compra
    const variacao = precoAntigo > 0 ? ((precoAtual - precoAntigo) / precoAntigo) * 100 : 0;

    // Configurações do desenho SVG
    const larguraSrv = 340;
    const alturaSrv = 120;
    const paddingX = 25;
    const paddingY = 20;

    const diferencaMaxMin = precoMax - precoMin;

    // Calcula as coordenadas (X, Y) para cada ponto do gráfico
    const pontos = historico.map((item: any, index: number) => {
      const x = historico.length > 1 
        ? paddingX + (index / (historico.length - 1)) * (larguraSrv - paddingX * 2)
        : larguraSrv / 2;

      const y = diferencaMaxMin === 0 
        ? alturaSrv / 2 
        : alturaSrv - paddingY - ((item.preco - precoMin) / diferencaMaxMin) * (alturaSrv - paddingY * 2);

      return { x, y, ...item };
    });

    // Cria a linha conectando os pontos
    const stringLinha = pontos.reduce((acc, p, idx) => idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, "");
    // Área sombreada abaixo da linha
    const stringArea = pontos.length > 0 
      ? `${stringLinha} L ${pontos[pontos.length - 1].x} ${alturaSrv - 5} L ${pontos[0].x} ${alturaSrv - 5} Z` 
      : "";

    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-black text-xl text-white tracking-tight">{nomeProduto}</h3>
            <p className="text-xs text-slate-500 font-medium">
              Histórico com {historico.length} {historico.length === 1 ? 'registro' : 'registros'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-fuchsia-400">
              R$ {precoAtual.toFixed(2).replace('.', ',')}
            </p>
            {historico.length > 1 && (
              <span className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full mt-1 ${variacao <= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {variacao <= 0 ? <ArrowDownRight size={12} className="mr-0.5" /> : <ArrowUpRight size={12} className="mr-0.5" />}
                {Math.abs(variacao).toFixed(1)}%
              </span>
            )}
          </div>
        </div>

        {/* ÁREA DO GRÁFICO SVG NATIVO */}
        <div className="relative bg-slate-950/40 rounded-2xl p-2 border border-slate-800/30 overflow-hidden">
          <svg viewBox={`0 0 ${larguraSrv} ${alturaSrv}`} className="w-full h-auto overflow-visible">
            <defs>
              <linearGradient id="gradienteFuchsia" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d946ef" stopOpacity="0.25"/>
                <stop offset="100%" stopColor="#d946ef" stopOpacity="0.0"/>
              </linearGradient>
            </defs>
            
            {/* Linhas de guia horizontais (Mínimo e Máximo) */}
            {historico.length > 1 && (
              <>
                <line x1="10" y1={paddingY} x2={larguraSrv - 10} y2={paddingY} stroke="#334155" strokeWidth="0.5" strokeDasharray="3,3" />
                <line x1="10" y1={alturaSrv - paddingY} x2={larguraSrv - 10} y2={alturaSrv - paddingY} stroke="#334155" strokeWidth="0.5" strokeDasharray="3,3" />
              </>
            )}

            {/* Desenho da área sombreada */}
            {historico.length > 1 && (
              <path d={stringArea} fill="url(#gradienteFuchsia)" />
            )}

            {/* Desenho da linha do gráfico */}
            {historico.length > 1 && (
              <path d={stringLinha} fill="none" stroke="#d946ef" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            )}

            {/* Pontos (Bolinhas) de cada preço */}
            {pontos.map((p: any, idx: number) => (
              <g key={idx}>
                <circle cx={p.x} cy={p.y} r={historico.length === 1 ? "6" : "4"} fill="#d946ef" stroke="#1e1b4b" strokeWidth="2" />
              </g>
            ))}
          </svg>
        </div>

        {/* TIMELINE SIMPLES ABAIXO DO GRÁFICO */}
        <div className="pt-2 border-t border-slate-800/60 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-wider text-slate-500">Linha do Tempo (Evolução)</p>
          <div className="max-h-28 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
            {[...historico].reverse().map((h: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center text-xs text-slate-400 bg-slate-950/30 p-2 rounded-xl border border-slate-800/40">
                <span className="truncate font-medium max-w-[150px]">{h.mercado}</span>
                <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                  <span className="flex items-center"><Calendar size={10} className="mr-1" /> {new Date(h.data).toLocaleDateString('pt-BR')}</span>
                  <span className="font-bold text-fuchsia-400/90 text-xs">R$ {h.preco.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // FUNÇÕES DE AUTENTICAÇÃO
  const lidarComLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAuth || !senhaAuth) return alert("Preencha todos os campos!");
    try {
      await signInWithEmailAndPassword(auth, emailAuth, senhaAuth);
    } catch (error) {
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
    } catch (error) {
      alert("Erro ao criar conta. Verifique se o e-mail é válido.");
    }
  };

  const fazerLogout = () => {
    if (confirm("Deseja mesmo sair da sua conta?")) {
      signOut(auth);
    }
  };

  // SALVAR E EXCLUIR DADOS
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
      setActiveTab('home'); // Volta para o Dashboard de gráficos
    } catch (e) {
      alert("Erro ao salvar no banco de dados.");
    }
  };

  const excluirCompra = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este preço?")) {
      try {
        await deleteDoc(doc(db, "compras", id));
      } catch (e) {
        alert("Erro ao excluir o item.");
      }
    }
  };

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
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-28 font-sans">
      <div className="max-w-md mx-auto">
        
        {/* HEADER PADRÃO */}
        <header className="flex justify-between items-center mb-6 pt-4">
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

        {/* ABA 1: HOME (DASHBOARD COM OS GRÁFICOS) */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* INPUT DE BUSCA PARA FILTRAR UM GRÁFICO ESPECÍFICO */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input 
                type="text"
                placeholder="Ver gráfico de um produto específico..."
                value={buscaGrafico}
                onChange={(e) => setBuscaGrafico(e.target.value)}
                onFocus={() => setMostrarSugestoesGrafico(true)}
                onBlur={() => setTimeout(() => setMostrarSugestoesGrafico(false), 200)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-fuchsia-500 transition-all text-white placeholder:text-slate-500 text-sm"
              />
              {buscaGrafico && (
                <button 
                  onClick={() => { setBuscaGrafico(''); setProdutoSelecionadoGrafico(null); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X size={20} />
                </button>
              )}

              {/* LISTA DE SUGESTÕES DE PRODUTOS PARA GRÁFICO */}
              {mostrarSugestoesGrafico && sugestoesGraficoFiltradas.length > 0 && (
                <div className="absolute left-0 right-0 top-[60px] bg-slate-900 border-2 border-slate-800 rounded-2xl shadow-2xl max-h-48 overflow-y-auto z-50">
                  {sugestoesGraficoFiltradas.map((sugestao, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setProdutoSelecionadoGrafico(sugestao);
                        setBuscaGrafico(sugestao);
                        setMostrarSugestoesGrafico(false);
                      }}
                      className="w-full text-left p-4 hover:bg-fuchsia-600/10 hover:text-fuchsia-400 border-b border-slate-800/50 last:border-0 flex justify-between items-center text-sm font-medium transition-colors"
                    >
                      <span>{sugestao}</span>
                      <TrendingUp size={16} className="text-fuchsia-500 opacity-60" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* CONTEÚDO DINÂMICO DOS GRÁFICOS */}
            {produtoSelecionadoGrafico ? (
              // Mostra apenas o gráfico buscado pelo usuário
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Resultado da busca</h2>
                  <button 
                    onClick={() => { setProdutoSelecionadoGrafico(null); setBuscaGrafico(''); }}
                    className="text-xs text-fuchsia-400 font-semibold hover:underline"
                  >
                    Ver últimos 3 compras
                  </button>
                </div>
                <RenderizarGraficoLinha nomeProduto={produtoSelecionadoGrafico} />
              </div>
            ) : (
              // Mostra os 3 últimos produtos por padrão
              <div className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Últimos 3 produtos atualizados</h2>
                {carregandoDados ? (
                  <p className="text-slate-500 text-center py-10 animate-pulse">Calculando tendências...</p>
                ) : obterUltimos3ProdutosDiferentes().length === 0 ? (
                  <p className="text-slate-500 text-center py-10 italic">Nenhum produto cadastrado para gerar gráficos.</p>
                ) : (
                  obterUltimos3ProdutosDiferentes().map((nomeProd) => (
                    <RenderizarGraficoLinha key={nomeProd} nomeProduto={nomeProd} />
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ABA 2: LISTA (A ANTIGA TELA INICIAL COM TODOS OS ITENS) */}
        {activeTab === 'lista' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input 
                type="text"
                placeholder="Buscar item ou mercado na lista..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-12 outline-none focus:border-fuchsia-500 transition-all text-white text-sm"
              />
              {busca && (
                <button onClick={() => setBusca('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  <X size={20} />
                </button>
              )}
            </div>

            <h2 className="text-xl font-semibold text-slate-400 pt-2">Todos os preços salvos</h2>
            
            <div className="grid gap-3">
              {carregandoDados ? (
                <p className="text-slate-500 text-center py-10 animate-pulse">Carregando lista...</p>
              ) : comprasFiltradasGeral.length === 0 ? (
                <p className="text-slate-500 text-center py-10 italic">Nenhum resultado encontrado...</p>
              ) : (
                comprasFiltradasGeral.map((compra: any) => (
                  <div key={compra.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex justify-between items-center shadow-xl">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-100 text-base truncate">{compra.item}</p>
                      <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">
                        {compra.mercado} • {new Date(compra.data).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-2">
                      <p className="font-black text-fuchsia-400 text-lg whitespace-nowrap">
                        R$ {compra.preco.toFixed(2).replace('.', ',')}
                      </p>
                      <button onClick={() => excluirCompra(compra.id)} className="p-2 text-slate-600 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ABA 3: NOVO PREÇO */}
        {activeTab === 'novo' && (
           <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-400">
             <h2 className="text-2xl font-bold text-fuchsia-500">Novo Preço</h2>
             <div className="space-y-4 relative">
               
               {/* INPUT PRODUTO COM AUTOCOMPLETE */}
               <div className="relative">
                 <label className="block text-sm font-semibold text-slate-400 mb-2">O que você comprou?</label>
                 <input 
                   type="text" 
                   value={nome} 
                   onChange={(e) => setNome(e.target.value)} 
                   onFocus={() => setMostrarSugestoes(true)}
                   onBlur={() => setTimeout(() => setMostrarSugestoes(false), 200)}
                   placeholder="Ex: Pasta de Amendoim" 
                   className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all text-white text-sm" 
                 />
                 {mostrarSugestoes && sugestoesFiltradas.length > 0 && (
                   <div className="absolute left-0 right-0 top-[88px] bg-slate-900 border-2 border-slate-800 rounded-xl shadow-2xl max-h-48 overflow-y-auto z-50">
                     {sugestoesFiltradas.map((sugestao, index) => (
                       <button
                         key={index}
                         type="button"
                         onClick={() => { setNome(sugestao); setMostrarSugestoes(false); }}
                         className="w-full text-left p-4 hover:bg-fuchsia-600/10 hover:text-fuchsia-400 border-b border-slate-800/50 last:border-0 flex justify-between items-center text-sm font-medium transition-colors"
                       >
                         <span>{sugestao}</span>
                         <Check size={16} className="text-fuchsia-500 opacity-60" />
                       </button>
                     ))}
                   </div>
                 )}
               </div>
               
               {/* GRID PREÇO E MERCADO */}
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-semibold text-slate-400 mb-2">Preço (R$)</label>
                   <input 
                     type="text" 
                     inputMode="decimal"
                     value={valor} 
                     onChange={(e) => setValor(e.target.value)} 
                     placeholder="0,00" 
                     className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all text-white text-sm" 
                   />
                 </div>

                 {/* INPUT MERCADO COM AUTOCOMPLETE */}
                 <div className="relative">
                   <label className="block text-sm font-semibold text-slate-400 mb-2">Mercado</label>
                   <input 
                     type="text" 
                     value={mercado} 
                     onChange={(e) => setMercado(e.target.value)} 
                     onFocus={() => setMostrarSugestoesMercado(true)}
                     onBlur={() => setTimeout(() => setMostrarSugestoesMercado(false), 200)}
                     placeholder="Ex: Carrefour" 
                     className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all text-white text-sm" 
                   />
                   {mostrarSugestoesMercado && sugestoesMercadoFiltradas.length > 0 && (
                     <div className="absolute left-0 right-0 top-[88px] bg-slate-900 border-2 border-slate-800 rounded-xl shadow-2xl max-h-48 overflow-y-auto z-50">
                       {sugestoesMercadoFiltradas.map((sugestao, index) => (
                         <button
                           key={index}
                           type="button"
                           onClick={() => { setMercado(sugestao); setMostrarSugestoesMercado(false); }}
                           className="w-full text-left p-4 hover:bg-fuchsia-600/10 hover:text-fuchsia-400 border-b border-slate-800/50 last:border-0 flex justify-between items-center text-sm font-medium transition-colors"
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

        {/* MENU INFERIOR ATUALIZADO (REORGANIZADO COM 3 BOTÕES LÍMPIDOS) */}
        <nav className="fixed bottom-6 left-4 right-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-2 flex justify-around items-center shadow-2xl z-50">
          <button 
            onClick={() => { setActiveTab('home'); setProdutoSelecionadoGrafico(null); setBuscaGrafico(''); }}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'home' ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
          >
            <Home size={22} />
            <span className="text-[10px] font-bold mt-1 uppercase tracking-wide">Início</span>
          </button>
          
          <button 
            onClick={() => { setActiveTab('lista'); setBusca(''); }}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'lista' ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
          >
            <List size={22} />
            <span className="text-[10px] font-bold mt-1 uppercase tracking-wide">Lista</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('novo')}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all ${activeTab === 'novo' ? 'text-fuchsia-500 bg-fuchsia-500/10' : 'text-slate-500'}`}
          >
            <PlusCircle size={22} />
            <span className="text-[10px] font-bold mt-1 uppercase tracking-wide">Novo</span>
          </button>
        </nav>

      </div>
    </main>
  );
}