import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCarrinho, formatarMoeda } from '../../context/CarrinhoContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import pedidoService from '../../services/pedidoService';
import './Checkout.css';

type FormaPagamento = 'pix' | 'cartao' | 'entrega';

function Checkout() {
  const { usuarioLogado } = useAuth();
  const { notificar } = useNotificacao();
  const {
    itens,
    valorTotal,
    alterarQuantidade,
    removerItem,
    limparCarrinho,
  } = useCarrinho();

  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('pix');
  const [nomeCartao, setNomeCartao] = useState('');
  const [numeroCartao, setNumeroCartao] = useState('');
  const [validadeCartao, setValidadeCartao] = useState('');
  const [cvvCartao, setCvvCartao] = useState('');
  const [trocoPara, setTrocoPara] = useState('');
  const [pixCopiado, setPixCopiado] = useState(false);
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  const [pedidoConfirmado, setPedidoConfirmado] = useState<{
    codigo: string;
    total: number;
    pagamento: string;
  } | null>(null);

  if (!usuarioLogado) {
    return <Navigate to="/cadastro" replace />;
  }

  const taxaEntrega = valorTotal >= 45 || valorTotal === 0 ? 0 : 6.9;
  const totalFinal = valorTotal + taxaEntrega;
  const codigoPix =
    '00020126580014BR.GOV.BCB.PIX0136cremegalactico@orbita.com.br5204000053039865802BR5915CREME GALACTICO6009SAO PAULO62070503***6304E2CA';

  function handleCopiarPix() {
    navigator.clipboard?.writeText(codigoPix);
    setPixCopiado(true);
    setTimeout(() => setPixCopiado(false), 3000);
  }

  async function handleConfirmarPedido(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (itens.length === 0 || enviandoPedido) return;

    setEnviandoPedido(true);

    const rotuloPagamento =
      formaPagamento === 'pix'
        ? 'Pix Instantâneo'
        : formaPagamento === 'cartao'
          ? `Cartão de Crédito (final ${numeroCartao.slice(-4) || '****'})`
          : trocoPara
            ? `Pagamento na Entrega (troco para ${trocoPara})`
            : 'Pagamento na Entrega';

    const itensResumo = itens.map((item) =>
      item.toppings.length > 0
        ? `${item.quantidade}x ${item.nome} (${item.toppings.join(', ')})`
        : `${item.quantidade}x ${item.nome}`
    );

    try {
      const pedidoCriado = await pedidoService.criarPedido({
        cliente: usuarioLogado || 'Visitante',
        total: totalFinal,
        pagamento: rotuloPagamento,
        itensResumo,
      });

      const codigoFormatado = pedidoCriado.codigo.startsWith('#')
        ? pedidoCriado.codigo
        : `#${pedidoCriado.codigo}`;

      localStorage.setItem(
        'ultimo_pedido_creme_galactico',
        JSON.stringify({
          codigo: codigoFormatado,
          cliente: pedidoCriado.cliente,
          total: pedidoCriado.total,
          pagamento: pedidoCriado.pagamento,
          itensResumo: pedidoCriado.itensResumo,
          criadoEm: new Date(pedidoCriado.criadoEm).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        })
      );

      setPedidoConfirmado({
        codigo: codigoFormatado,
        total: pedidoCriado.total,
        pagamento: pedidoCriado.pagamento,
      });

      limparCarrinho();
    } catch {
      notificar(
        'Não foi possível enviar o pedido. Verifique se o servidor da API está rodando.',
        'erro'
      );
    } finally {
      setEnviandoPedido(false);
    }
  }

  if (pedidoConfirmado) {
    return (
      <main className="checkout_section">
        <div className="checkout_container">
          <div className="checkout_sucesso_card">
            <span className="cs_span">- MISSÃO CONFIRMADA</span>
            <h2>
              PEDIDO EM <span className="h2_span">órbita!</span>
            </h2>
            <p className="sucesso_subtitulo">
              Obrigado, <strong>{usuarioLogado}</strong>! Sua nave já iniciou o
              preparo e enviará tudo para o endereço cadastrado na sua conta.
            </p>

            <div className="sucesso_detalhes">
              <div className="sucesso_linha">
                <span>Código do pedido</span>
                <strong>{pedidoConfirmado.codigo}</strong>
              </div>
              <div className="sucesso_linha">
                <span>Tripulante</span>
                <strong>{usuarioLogado}</strong>
              </div>
              <div className="sucesso_linha">
                <span>Forma de pagamento</span>
                <strong>{pedidoConfirmado.pagamento}</strong>
              </div>
              <div className="sucesso_linha total">
                <span>Valor total</span>
                <strong>{formatarMoeda(pedidoConfirmado.total)}</strong>
              </div>
            </div>

            <div className="sucesso_acoes">
              <Link to="/acompanharPedido" className="btn_checkout_primario">
                Acompanhar Trajetória
              </Link>
              <Link to="/" className="btn_checkout_secundario">
                Voltar para a Página Inicial
              </Link>
              <Link to="/ultimaPagina" className="btn_checkout_secundario">
                Avaliar Experiência
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout_section">
      <div className="checkout_container">
        <div className="checkout_header">
          <Link to="/menu" className="back_button" title="Voltar para o menu">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={19} y1={12} x2={5} y2={12} />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </Link>

          <div>
            <span className="cs_span">- FINALIZAR VIAGEM</span>
            <h2>
              CHECKOUT <span className="h2_span">galáctico.</span>
            </h2>
            <p>
              Escolha a forma de pagamento para enviarmos o pedido ao endereço
              cadastrado de <strong>{usuarioLogado}</strong>.
            </p>
          </div>
        </div>

        {itens.length === 0 ? (
          <div className="checkout_vazio">
            <h3>Sua nave está vazia no momento</h3>
            <p>
              Escolha seus sorvetes, açaís ou milk-shakes no cardápio antes de
              fechar o pedido.
            </p>
            <Link to="/menu" className="btn_checkout_primario">
              Explorar Sabores
            </Link>
          </div>
        ) : (
          <form className="checkout_grid" onSubmit={handleConfirmarPedido}>
            {/* Coluna Esquerda: Forma de Pagamento */}
            <div className="checkout_coluna_principal">
              <div className="checkout_card">
                <div className="checkout_card_titulo">
                  <span className="passo_badge">1</span>
                  <h3>Forma de Pagamento</h3>
                </div>

                <div className="pagamento_opcoes">
                  <button
                    type="button"
                    className={`pagamento_opcao_btn ${
                      formaPagamento === 'pix' ? 'ativo' : ''
                    }`}
                    onClick={() => setFormaPagamento('pix')}
                  >
                    <strong>Pix</strong>
                    <span>Aprovação imediata</span>
                  </button>

                  <button
                    type="button"
                    className={`pagamento_opcao_btn ${
                      formaPagamento === 'cartao' ? 'ativo' : ''
                    }`}
                    onClick={() => setFormaPagamento('cartao')}
                  >
                    <strong>Cartão de Crédito</strong>
                    <span>Até 3x sem juros</span>
                  </button>

                  <button
                    type="button"
                    className={`pagamento_opcao_btn ${
                      formaPagamento === 'entrega' ? 'ativo' : ''
                    }`}
                    onClick={() => setFormaPagamento('entrega')}
                  >
                    <strong>Na Entrega</strong>
                    <span>Maquininha ou dinheiro</span>
                  </button>
                </div>

                {formaPagamento === 'pix' && (
                  <div className="pagamento_detalhe_box">
                    <p>
                      Copie o código <strong>Pix Copia e Cola</strong> abaixo
                      para realizar o pagamento no aplicativo do seu banco:
                    </p>
                    <div className="pix_copia_box">
                      <code>{codigoPix}</code>
                      <button
                        type="button"
                        className="btn_copiar_pix"
                        onClick={handleCopiarPix}
                      >
                        {pixCopiado ? '✓ Copiado!' : 'Copiar Código'}
                      </button>
                    </div>
                  </div>
                )}

                {formaPagamento === 'cartao' && (
                  <div className="pagamento_detalhe_box">
                    <div className="form_group">
                      <label htmlFor="card_nome">Nome impresso no cartão</label>
                      <input
                        id="card_nome"
                        type="text"
                        placeholder="Como aparece no cartão"
                        value={nomeCartao}
                        onChange={(e) => setNomeCartao(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form_group">
                      <label htmlFor="card_numero">Número do cartão</label>
                      <input
                        id="card_numero"
                        type="text"
                        placeholder="0000 0000 0000 0000"
                        maxLength={19}
                        value={numeroCartao}
                        onChange={(e) => setNumeroCartao(e.target.value)}
                        required
                      />
                    </div>

                    <div className="checkout_row_cartao">
                      <div className="form_group">
                        <label htmlFor="card_validade">Validade</label>
                        <input
                          id="card_validade"
                          type="text"
                          placeholder="MM/AA"
                          maxLength={5}
                          value={validadeCartao}
                          onChange={(e) => setValidadeCartao(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form_group">
                        <label htmlFor="card_cvv">CVV</label>
                        <input
                          id="card_cvv"
                          type="text"
                          placeholder="123"
                          maxLength={4}
                          value={cvvCartao}
                          onChange={(e) => setCvvCartao(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formaPagamento === 'entrega' && (
                  <div className="pagamento_detalhe_box">
                    <p>
                      O entregador levará a maquininha (Crédito, Débito ou
                      Vale-Refeição). Se for pagar em dinheiro, informe abaixo:
                    </p>
                    <div className="form_group">
                      <label htmlFor="troco_para">
                        Precisa de troco para quanto? (opcional)
                      </label>
                      <input
                        id="troco_para"
                        type="text"
                        placeholder="Ex: R$ 50,00 (deixe em branco se não precisar)"
                        value={trocoPara}
                        onChange={(e) => setTrocoPara(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="checkout_resumo_coluna">
              <div className="checkout_card checkout_resumo_sticky">
                <div className="checkout_card_titulo">
                  <span className="passo_badge">2</span>
                  <h3>Resumo da Nave</h3>
                </div>

                <div className="checkout_itens_lista">
                  {itens.map((item) => (
                    <div className="checkout_item" key={item.chave}>
                      <img src={item.imagem} alt={item.nome} />
                      <div className="checkout_item_info">
                        <h4>{item.nome}</h4>
                        {item.toppings.length > 0 && (
                          <p>+ {item.toppings.join(', ')}</p>
                        )}
                        <strong>
                          {formatarMoeda(item.precoUnitario * item.quantidade)}
                        </strong>
                      </div>

                      <div className="checkout_qtd">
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
                          className="btn_remover_item"
                          onClick={() => removerItem(item.chave)}
                          title="Remover item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout_totais">
                  <div className="total_row">
                    <span>Subtotal</span>
                    <span>{formatarMoeda(valorTotal)}</span>
                  </div>
                  <div className="total_row">
                    <span>Taxa de entrega</span>
                    <span className={taxaEntrega === 0 ? 'frete_gratis' : ''}>
                      {taxaEntrega === 0 ? 'GRÁTIS' : formatarMoeda(taxaEntrega)}
                    </span>
                  </div>
                  {taxaEntrega > 0 && (
                    <small className="frete_aviso">
                      Faltam {formatarMoeda(45 - valorTotal)} para entrega
                      grátis
                    </small>
                  )}
                  <div className="total_row destaque">
                    <span>Total a pagar</span>
                    <strong>{formatarMoeda(totalFinal)}</strong>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn_checkout_primario"
                  disabled={enviandoPedido}
                >
                  {enviandoPedido
                    ? 'Enviando Pedido...'
                    : `Confirmar Pedido • ${formatarMoeda(totalFinal)}`}
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}

export default Checkout;