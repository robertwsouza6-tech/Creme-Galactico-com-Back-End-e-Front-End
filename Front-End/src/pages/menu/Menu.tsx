import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProdutos } from '../../context/ProdutosContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import {
  useCarrinho,
  parsePreco,
  formatarMoeda,
} from '../../context/CarrinhoContext';
import DetProduto, { type ProdutoDetalhe } from '../detproduto/DetProduto';
import './Menu.css';

interface ProdutoSelecionado {
  id: number;
  nome: string;
  descricao: string;
  preco: string;
  imagem: string;
}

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

function Menu() {
  const navigate = useNavigate();
  const { isAdmin, usuarioLogado } = useAuth();
  const { categorias, removerProduto } = useProdutos();
  const { notificar, confirmar } = useNotificacao();
  const {
    itens,
    totalItens,
    valorTotal,
    adicionarItem,
    alterarQuantidade,
    removerItem,
  } = useCarrinho();

  const [produtoModal, setProdutoModal] = useState<ProdutoSelecionado | null>(
    null
  );
  const [produtoDetalhe, setProdutoDetalhe] = useState<{
    id: number;
    descricao: string;
  } | null>(null);
  const [toppingsSelecionados, setToppingsSelecionados] = useState<string[]>(
    []
  );
  const [sacolaAberta, setSacolaAberta] = useState(false);

  const totalProdutos = categorias.reduce(
    (acc, categoria) => acc + categoria.itens.length,
    0
  );

  function handleAbrirDetalhes(produto: ProdutoSelecionado) {
    setProdutoDetalhe({
      id: produto.id,
      descricao: produto.descricao,
    });
  }

  function handleAdicionarDoDetalhe(
    produto: ProdutoDetalhe,
    quantidade: number
  ) {
    if (!usuarioLogado) {
      notificar(
        'Faça login ou crie sua conta para montar seu pedido galáctico!',
        'aviso'
      );
      navigate('/cadastro');
      return;
    }

    for (let i = 0; i < quantidade; i++) {
      adicionarItem({
        produtoId: produto.id,
        nome: produto.nome,
        precoUnitario: produto.precoNumero,
        precoFormatado: produto.preco,
        imagem: produto.imagem,
        toppings: [],
      });
    }

    notificar(
      `${quantidade}x ${produto.nome} adicionado à sua nave!`,
      'sucesso'
    );
  }

  async function handleRemoverProdutoAdmin(
    categoriaId: string,
    produtoId: number,
    nomeProduto: string
  ) {
    const aceitou = await confirmar(
      `Deseja realmente remover "${nomeProduto}" do cardápio?`,
      {
        titulo: 'REMOVER SABOR',
        textoConfirmar: 'Sim, excluir',
        textoCancelar: 'Cancelar',
      }
    );

    if (aceitou) {
      try {
        await removerProduto(categoriaId, produtoId);
        notificar(`"${nomeProduto}" removido do cardápio!`, 'sucesso');
      } catch {
        notificar(
          'Não foi possível remover o produto. Verifique se a API está rodando.',
          'erro'
        );
      }
    }
  }

  function handleClicarAdicionar(produto: ProdutoSelecionado) {
    if (!usuarioLogado) {
      notificar(
        'Faça login ou crie sua conta para montar seu pedido galáctico!',
        'aviso'
      );
      navigate('/cadastro');
      return;
    }

    setToppingsSelecionados([]);
    setProdutoModal(produto);
  }

  function toggleTopping(topping: string) {
    if (toppingsSelecionados.includes(topping)) {
      setToppingsSelecionados((anteriores) =>
        anteriores.filter((t) => t !== topping)
      );
      return;
    }

    if (toppingsSelecionados.length >= 3) {
      notificar('Você pode escolher no máximo 3 toppings por item.', 'aviso');
      return;
    }

    setToppingsSelecionados((anteriores) => [...anteriores, topping]);
  }

  function handleConfirmarAdicao() {
    if (!produtoModal) return;

    adicionarItem({
      produtoId: produtoModal.id,
      nome: produtoModal.nome,
      precoUnitario: parsePreco(produtoModal.preco),
      precoFormatado: produtoModal.preco,
      imagem: produtoModal.imagem,
      toppings: toppingsSelecionados,
    });

    notificar(`${produtoModal.nome} adicionado à sua nave!`, 'sucesso');
    setProdutoModal(null);
    setToppingsSelecionados([]);
  }

  function handleFinalizarPedido() {
    if (itens.length === 0) return;
    setSacolaAberta(false);
    navigate('/checkout');
  }

  if (produtoDetalhe) {
    return (
      <DetProduto
        produtoIdInicial={produtoDetalhe.id}
        descricaoInicial={produtoDetalhe.descricao}
        aoAdicionarCarrinho={handleAdicionarDoDetalhe}
        aoVoltar={() => setProdutoDetalhe(null)}
      />
    );
  }

  return (
    <main className="menu_section">
      <div className="menu_container">
        <div className="menu_hero">
          <span className="cs_span">- CONSTELAÇÃO DE SABORES</span>
          <h2>
            ESCOLHA O SEU <br /> <span className="h2_span">destino</span>
          </h2>
          <p>
            Receitas autorais criadas para surpreender até os paladares mais
            aventureiros. <br /> Cada colherada é uma nova descoberta.
          </p>

          {isAdmin && (
            <div className="admin_menu_bar">
              <span>
                Modo Admin ({usuarioLogado || 'Administrador'}) •{' '}
                <strong>{totalProdutos}</strong> produtos ativos
              </span>
              <Link to="/cadastroProdutos" className="btn_admin_novo">
                + Cadastrar novo sabor
              </Link>
            </div>
          )}
        </div>

        <div className="card_container">
          {categorias.map((categoria) => (
            <div className="category" key={categoria.id}>
              <div className="card_category">
                <h2>{categoria.titulo}</h2>
                <span>{categoria.subtitulo}</span>
              </div>

              <div className="cards">
                {categoria.itens.map((produto) => (
                  <div
                    className="card"
                    key={produto.id}
                    onClick={() => handleAbrirDetalhes(produto)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isAdmin && (
                      <button
                        type="button"
                        className="btn_remover_produto"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoverProdutoAdmin(
                            categoria.id,
                            produto.id,
                            produto.nome
                          );
                        }}
                        title={`Remover ${produto.nome}`}
                      >
                        Excluir
                      </button>
                    )}

                    <img
                      src={produto.imagem}
                      alt={produto.alt}
                      className="card_bg_img"
                    />
                    <div className="card_content">
                      <h3>{produto.nome}</h3>
                      <p>{produto.descricao}</p>
                      <div className="card_price">
                        <strong>{produto.preco}</strong>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClicarAdicionar(produto);
                          }}
                          title="Adicionar ao pedido"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {produtoModal && (
        <div
          className="modal_overlay"
          onClick={() => setProdutoModal(null)}
        >
          <div
            className="modal_toppings"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal_toppings_header">
              <img
                src={produtoModal.imagem}
                alt={produtoModal.nome}
                className="modal_produto_img"
              />
              <div>
                <span className="cs_span">- PERSONALIZE SUA ÓRBITA</span>
                <h3>{produtoModal.nome}</h3>
                <p>{produtoModal.descricao}</p>
                <strong className="modal_preco">{produtoModal.preco}</strong>
              </div>
            </div>

            <div className="modal_toppings_lista">
              <div className="toppings_titulo_row">
                <h4>Escolha até 3 toppings (grátis)</h4>
                <span>{toppingsSelecionados.length}/3</span>
              </div>

              <div className="toppings_opcoes">
                {TOPPINGS_DISPONIVEIS.map((topping) => {
                  const selecionado = toppingsSelecionados.includes(topping);
                  return (
                    <button
                      key={topping}
                      type="button"
                      className={`topping_chip ${selecionado ? 'selecionado' : ''}`}
                      onClick={() => toggleTopping(topping)}
                    >
                      <span>{selecionado ? '✓' : '+'}</span>
                      {topping}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="modal_toppings_acoes">
              <button
                type="button"
                className="btn_modal_cancelar"
                onClick={() => setProdutoModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn_modal_confirmar"
                onClick={handleConfirmarAdicao}
              >
                Adicionar à Sacola • {produtoModal.preco}
              </button>
            </div>
          </div>
        </div>
      )}

      {totalItens > 0 && (
        <div className="sacola_flutuante_bar">
          <div className="sacola_resumo">
            <span className="sacola_badge">{totalItens}</span>
            <div>
              <small>Sua Nave ({usuarioLogado})</small>
              <strong>{formatarMoeda(valorTotal)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn_abrir_sacola"
            onClick={() => setSacolaAberta(true)}
          >
            Ver Pedido
          </button>
        </div>
      )}

      {sacolaAberta && (
        <div
          className="modal_overlay"
          onClick={() => setSacolaAberta(false)}
        >
          <div
            className="sacola_drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sacola_drawer_header">
              <div>
                <span className="cs_span">- RESUMO DO PEDIDO</span>
                <h3>Sua Nave</h3>
              </div>
              <button
                type="button"
                className="btn_fechar_sacola"
                onClick={() => setSacolaAberta(false)}
              >
                ✕
              </button>
            </div>

            <div className="sacola_itens_lista">
              {itens.map((item) => (
                <div className="sacola_item" key={item.chave}>
                  <img src={item.imagem} alt={item.nome} />
                  <div className="sacola_item_info">
                    <h4>{item.nome}</h4>
                    {item.toppings.length > 0 && (
                      <p className="sacola_toppings_txt">
                        + {item.toppings.join(', ')}
                      </p>
                    )}
                    <strong>
                      {formatarMoeda(item.precoUnitario * item.quantidade)}
                    </strong>
                  </div>

                  <div className="sacola_qtd_controles">
                    <button
                      type="button"
                      onClick={() => alterarQuantidade(item.chave, -1)}
                    >
                      -
                    </button>
                    <span>{item.quantidade}</span>
                    <button
                      type="button"
                      onClick={() => alterarQuantidade(item.chave, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="btn_lixeira_item"
                      onClick={() => removerItem(item.chave)}
                      title="Remover item"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="sacola_drawer_footer">
              <div className="sacola_total_linha">
                <span>Total da viagem</span>
                <strong>{formatarMoeda(valorTotal)}</strong>
              </div>
              <button
                type="button"
                className="btn_finalizar_pedido"
                onClick={handleFinalizarPedido}
              >
                Finalizar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Menu;