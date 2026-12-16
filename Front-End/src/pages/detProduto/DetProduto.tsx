import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProdutos, type Produto } from '../../context/ProdutosContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import {
  useCarrinho,
  parsePreco,
  formatarMoeda,
} from '../../context/CarrinhoContext';
import './DetProduto.css';

const TOPPINGS_DISPONIVEIS = [
  'Calda de Galáxia (Chocolate Belga)',
  'Poeira Estelar (Leite Ninho)',
  'Fragmentos de Meteoro (Brownie)',
  'Anéis de Caramelo Salgado',
  'Granola Cósmica Crocante',
  'Chantilly Lunar',
  'Morango Fresco',
  'Paçoca Triturada',
];

function DetProduto() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuarioLogado } = useAuth();
  const { categorias } = useProdutos();
  const { notificar } = useNotificacao();
  const { adicionarItem } = useCarrinho();

  const [toppingsSelecionados, setToppingsSelecionados] = useState<string[]>([]);
  const [quantidade, setQuantidade] = useState(1);

  const categoriaEncontrada = categorias.find((cat) =>
    cat.itens.some((p) => String(p.id) === String(id))
  );

  const produtoEncontrado: Produto | undefined =
    categoriaEncontrada?.itens.find((p) => String(p.id) === String(id));

  const categoriaTitulo = categoriaEncontrada?.titulo || '';

  function toggleTopping(topping: string) {
    if (toppingsSelecionados.includes(topping)) {
      setToppingsSelecionados((prev) => prev.filter((t) => t !== topping));
      return;
    }
    if (toppingsSelecionados.length >= 3) {
      notificar('Você pode escolher no máximo 3 toppings por item.', 'aviso');
      return;
    }
    setToppingsSelecionados((prev) => [...prev, topping]);
  }

  function handleAdicionarAoPedido() {
    if (!produtoEncontrado) return;

    if (!usuarioLogado) {
      notificar(
        'Faça login ou crie sua conta para montar seu pedido galáctico!',
        'aviso'
      );
      navigate('/cadastro');
      return;
    }

    const precoUnitario = parsePreco(produtoEncontrado.preco);

    for (let i = 0; i < quantidade; i++) {
      adicionarItem({
        produtoId: produtoEncontrado.id,
        nome: produtoEncontrado.nome,
        precoUnitario,
        precoFormatado: produtoEncontrado.preco,
        imagem: produtoEncontrado.imagem,
        toppings: toppingsSelecionados,
      });
    }

    notificar(
      `${quantidade}x ${produtoEncontrado.nome} adicionado à sua nave!`,
      'sucesso'
    );
    navigate('/menu');
  }

  if (!produtoEncontrado) {
    return (
      <main className="detalhe_section">
        <div className="detalhe_container">
          <div className="detalhe_nao_encontrado">
            <span className="cs_span">- COORDENADAS PERDIDAS</span>
            <h2>
              SABOR NÃO <span className="h2_span">encontrado.</span>
            </h2>
            <p>
              Este destino pode ter saído de órbita ou o link está incorreto.
            </p>
            <Link to="/menu" className="btn_voltar_menu_primario">
              ← Voltar ao Menu
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const precoUnitario = parsePreco(produtoEncontrado.preco);
  const subtotal = precoUnitario * quantidade;

  const descricaoCompleta =
    produtoEncontrado.descricaoLonga ||
    `${produtoEncontrado.descricao} Preparado artesanalmente na cozinha criogênica da Creme Galáctico com ingredientes selecionados, batido lentamente para atingir cremosidade estelar e equilíbrio perfeito entre doçura e frescor. Ideal para personalizar com até 3 toppings cósmicos sem custo adicional.`;

  return (
    <main className="detalhe_section">
      <div className="detalhe_container">
        <div className="detalhe_topbar">
          <Link to="/menu" className="btn_voltar_menu">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={19} y1={12} x2={5} y2={12} />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Voltar ao Menu
          </Link>
        </div>

        <div className="detalhe_grid">
          <div className="detalhe_imagem_card">
            <span className="detalhe_categoria_badge">
              {categoriaTitulo || 'Constelação'}
            </span>
            <img
              src={produtoEncontrado.imagem}
              alt={produtoEncontrado.alt || produtoEncontrado.nome}
            />
          </div>

          <div className="detalhe_info_card">
            <span className="cs_span">- ESPECIFICAÇÕES DO SABOR</span>
            <h1>{produtoEncontrado.nome}</h1>

            <p className="detalhe_descricao_curta">
              {produtoEncontrado.descricao}
            </p>

            <div className="detalhe_descricao_longa_box">
              <h3>Sobre esta criação cósmica</h3>
              <p>{descricaoCompleta}</p>
            </div>

            <div className="detalhe_toppings_box">
              <div className="detalhe_toppings_header">
                <h4>Personalize com até 3 toppings (grátis)</h4>
                <span>{toppingsSelecionados.length}/3</span>
              </div>

              <div className="detalhe_toppings_grid">
                {TOPPINGS_DISPONIVEIS.map((topping) => {
                  const ativo = toppingsSelecionados.includes(topping);
                  return (
                    <button
                      key={topping}
                      type="button"
                      className={`detalhe_topping_chip ${ativo ? 'ativo' : ''}`}
                      onClick={() => toggleTopping(topping)}
                    >
                      <span>{ativo ? '✓' : '+'}</span>
                      {topping}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="detalhe_compra_bar">
              <div className="detalhe_qtd_box">
                <button
                  type="button"
                  onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                >
                  -
                </button>
                <span>{quantidade}</span>
                <button
                  type="button"
                  onClick={() => setQuantidade((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                >
                  +
                </button>
              </div>

              <a target="_blank" className='btn_adicionar_detalhe' href="https://wa.me/5511999999999?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Creme%20Gal%C3%A1ctico">
                Contactar à Nave
              </a>
              {/* <button
                type="button"
                className="btn_adicionar_detalhe"
                onClick={handleAdicionarAoPedido}
              >
                Adicionar à Nave • {formatarMoeda(subtotal)}
              </button> */}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default DetProduto;