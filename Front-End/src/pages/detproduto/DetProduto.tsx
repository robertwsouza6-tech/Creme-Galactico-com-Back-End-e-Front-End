import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useProdutos, type Produto } from '../../context/ProdutosContext';

export type ProdutoDetalhe = Produto & {
  categoria: string;
  precoNumero: number;
};

const parsePreco = (precoStr: string): number => {
  const limpo = precoStr.replace(/[^\d,.-]/g, '').replace(',', '.');
  const valor = Number(limpo);
  return Number.isNaN(valor) ? 0 : valor;
};

const formatarPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export type DetProdutoProps = {
  produtoIdInicial?: number;
  descricaoInicial?: string;
  aoAdicionarCarrinho?: (produto: ProdutoDetalhe, quantidade: number) => void;
  aoVoltar?: () => void;
};

export default function DetProduto({
  produtoIdInicial,
  descricaoInicial,
  aoAdicionarCarrinho,
  aoVoltar,
}: DetProdutoProps) {
  const { categorias } = useProdutos();

  const produtos = useMemo<ProdutoDetalhe[]>(
    () =>
      categorias.flatMap((cat) =>
        cat.itens.map((item) => ({
          ...item,
          categoria: cat.titulo,
          precoNumero: parsePreco(item.preco),
        })),
      ),
    [categorias],
  );

  const [produtoId, setProdutoId] = useState<number>(
    produtoIdInicial ?? produtos[0]?.id ?? 0,
  );
  const [quantidade, setQuantidade] = useState(1);
  const [adicionado, setAdicionado] = useState(false);

  const produto = useMemo(
    () => produtos.find((item) => item.id === produtoId) ?? produtos[0],
    [produtos, produtoId],
  );

  if (!produto) {
    return (
      <main style={{ minHeight: '100vh', padding: 42, color: '#fff', background: '#050509' }}>
        <button
          type="button"
          onClick={aoVoltar}
          style={{ background: 'transparent', border: 0, color: '#c7ff58', cursor: 'pointer' }}
        >
          ← Voltar ao catálogo
        </button>
        <p style={{ marginTop: 24 }}>Nenhum produto disponível no momento.</p>
      </main>
    );
  }

  const descricaoExibida =
    produto.id === produtoIdInicial && descricaoInicial
      ? descricaoInicial
      : produto.descricao;

  const selecionarProduto = (id: number) => {
    setProdutoId(id);
    setQuantidade(1);
    setAdicionado(false);
  };

  const adicionar = () => {
    aoAdicionarCarrinho?.(produto, quantidade);
    setAdicionado(true);
  };

  const pagina: CSSProperties = {
    minHeight: '100vh',
    padding: '42px clamp(18px, 6vw, 88px)',
    color: '#fff',
    background:
      'radial-gradient(ellipse at 18% 12%, rgba(37,42,115,.32), transparent 34%), radial-gradient(ellipse at 85% 80%, rgba(92,25,112,.2), transparent 38%), #050509',
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  };
  const painel: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.1fr) minmax(300px, .9fr)',
    gap: 30,
    maxWidth: 1120,
    margin: '0 auto 46px',
    padding: 18,
    border: '1px solid rgba(185,255,75,.22)',
    borderRadius: 24,
    background: 'linear-gradient(145deg, rgba(24,20,43,.96), rgba(9,9,17,.96))',
    boxShadow: '0 24px 80px rgba(0,0,0,.4)',
  };
  const imagemGrande: CSSProperties = {
    width: '100%',
    height: '100%',
    minHeight: 350,
    maxHeight: 490,
    objectFit: 'cover',
    display: 'block',
    borderRadius: 17,
    border: '1px solid rgba(255,255,255,.1)',
  };
  const botaoPrincipal: CSSProperties = {
    border: 0,
    borderRadius: 999,
    padding: '15px 22px',
    background: '#c7ff58',
    color: '#17151e',
    fontWeight: 800,
    fontSize: 15,
    cursor: 'pointer',
    width: '100%',
  };

  return (
    <main style={pagina}>
      <div style={{ maxWidth: 1120, margin: '0 auto 22px' }}>
        <button
          type="button"
          onClick={aoVoltar}
          style={{
            background: 'transparent',
            border: 0,
            padding: 0,
            color: '#c7ff58',
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          ← Voltar ao catálogo
        </button>
        <p style={{ color: '#a9a5b7', fontSize: 12, letterSpacing: 2, margin: '24px 0 8px', textTransform: 'uppercase' }}>
          Universo dos sabores
        </p>
        <h1 style={{ margin: 0, fontSize: 'clamp(27px, 4vw, 38px)' }}>Detalhes do produto</h1>
      </div>

      <section style={painel}>
        <div>
          <img src={produto.imagem} alt={produto.alt || produto.nome} style={imagemGrande} />
        </div>
        <div style={{ padding: 'clamp(8px, 2vw, 24px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span style={{ color: '#c7ff58', fontSize: 12, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>
            {produto.categoria}
          </span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', lineHeight: 1.08, margin: '12px 0' }}>{produto.nome}</h2>
          <p style={{ color: '#c3c0cd', lineHeight: 1.7, margin: '0 0 26px' }}>{descricaoExibida}</p>
          <strong style={{ fontSize: 30, marginBottom: 24 }}>{produto.preco}</strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <span style={{ color: '#c3c0cd', fontSize: 14 }}>Quantidade</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, border: '1px solid #454052', borderRadius: 999, padding: '7px 12px' }}>
              <button type="button" aria-label="Diminuir quantidade" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} style={controle}>−</button>
              <strong>{quantidade}</strong>
              <button type="button" aria-label="Aumentar quantidade" onClick={() => setQuantidade((q) => q + 1)} style={controle}>+</button>
            </div>
          </div>
          <button type="button" onClick={adicionar} style={botaoPrincipal}>
            {adicionado ? 'Adicionado ao carrinho ✓' : `Adicionar • ${formatarPreco(produto.precoNumero * quantidade)}`}
          </button>
          <p style={{ color: '#777384', fontSize: 12, marginTop: 12 }}>O valor é calculado conforme a quantidade selecionada.</p>
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 19 }}>Explore outros sabores</h3>
          <span style={{ color: '#a9a5b7', fontSize: 12 }}>{produtos.length} produtos</span>
        </div>
        <div className="detproduto-grade" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
          {produtos.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selecionarProduto(item.id)}
              style={{
                textAlign: 'left',
                padding: 8,
                borderRadius: 15,
                cursor: 'pointer',
                color: '#fff',
                background: item.id === produto.id ? 'rgba(199,255,88,.12)' : 'rgba(255,255,255,.045)',
                border: item.id === produto.id ? '1px solid #c7ff58' : '1px solid rgba(255,255,255,.1)',
              }}
            >
              <img src={item.imagem} alt={item.alt || item.nome} style={{ width: '100%', height: 112, objectFit: 'cover', borderRadius: 10, display: 'block' }} />
              <span style={{ display: 'block', fontWeight: 750, fontSize: 13, margin: '10px 2px 5px' }}>{item.nome}</span>
              <span style={{ display: 'block', color: '#c7ff58', fontSize: 12, margin: '0 2px 5px' }}>{item.preco}</span>
            </button>
          ))}
        </div>
      </section>
      <style>{`
        @media (max-width: 760px) {
          .detproduto-grade { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 620px) {
          main > section:first-of-type { grid-template-columns: 1fr !important; }
          main > section:first-of-type img { min-height: 240px !important; }
        }
      `}</style>
    </main>
  );
}

const controle: CSSProperties = {
  border: 0,
  background: 'transparent',
  color: '#c7ff58',
  fontSize: 22,
  lineHeight: 1,
  cursor: 'pointer',
  padding: '0 4px',
};