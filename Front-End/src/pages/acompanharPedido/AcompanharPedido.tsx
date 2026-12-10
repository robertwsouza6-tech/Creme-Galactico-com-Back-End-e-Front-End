import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatarMoeda } from '../../context/CarrinhoContext';
import { obterMediaPiloto } from '../ultimaPagina/UltimaPagina';
import pedidoService from '../../services/pedidoService';
import './AcompanharPedido.css';

export interface DadosUltimoPedido {
  codigo: string;
  cliente: string;
  total: number;
  pagamento: string;
  itensResumo: string[];
  criadoEm: string;
  etapaSalva?: number;
}

interface EtapaEntrega {
  id: number;
  titulo: string;
  descricao: string;
  tempoEstimado: string;
  progressoRota: number;
}

const STORAGE_PEDIDO_KEY = 'ultimo_pedido_creme_galactico';

const ETAPAS: EtapaEntrega[] = [
  {
    id: 0,
    titulo: 'Pedido recebido pela central',
    descricao: 'Confirmamos seu pagamento e enviamos a ordem para a cozinha.',
    tempoEstimado: '25 - 35 min',
    progressoRota: 12,
  },
  {
    id: 1,
    titulo: 'Preparando seus sabores na cozinha cósmica',
    descricao: 'Nossos mestres sorveteiros estão montando seu pedido com toppings frescos.',
    tempoEstimado: '18 - 25 min',
    progressoRota: 40,
  },
  {
    id: 2,
    titulo: 'Pedido pronto! Aguardando piloto',
    descricao: 'Tudo embalado em caixa térmica criogênica para não derreter.',
    tempoEstimado: '12 - 15 min',
    progressoRota: 62,
  },
  {
    id: 3,
    titulo: 'Nave em órbita a caminho de você',
    descricao: 'O piloto Lucas M. (Nave #07) decolou da base e está indo até o seu endereço.',
    tempoEstimado: '5 - 8 min',
    progressoRota: 85,
  },
  {
    id: 4,
    titulo: 'Pouso concluído! Pedido entregue',
    descricao: 'Sua entrega chegou ao destino. Bom apetite e boa viagem!',
    tempoEstimado: 'Entregue',
    progressoRota: 100,
  },
];

function lerPedidoLocal(usuarioLogado: string | null): DadosUltimoPedido | null {
  const salvo = localStorage.getItem(STORAGE_PEDIDO_KEY);
  if (!salvo) return null;

  try {
    const dados: DadosUltimoPedido = JSON.parse(salvo);
    if (usuarioLogado && dados.cliente !== usuarioLogado) {
      return null;
    }
    return dados;
  } catch {
    return null;
  }
}

function AcompanharPedido() {
  const { usuarioLogado } = useAuth();
  const { media: mediaPiloto, quantidade: totalAvaliacoes } = obterMediaPiloto();

  const [pedido, setPedido] = useState<DadosUltimoPedido | null>(() =>
    lerPedidoLocal(usuarioLogado)
  );
  const [carregandoPedido, setCarregandoPedido] = useState<boolean>(
    () => !lerPedidoLocal(usuarioLogado)
  );
  const [etapaAtual, setEtapaAtual] = useState<number>(() => {
    return lerPedidoLocal(usuarioLogado)?.etapaSalva ?? 0;
  });

  useEffect(() => {
    if (!usuarioLogado) return;

    let ativo = true;

    async function sincronizarPedidoAPI() {
      try {
        const pedidoAPI = await pedidoService.buscarUltimoPedido();
        if (!ativo) return;

        if (pedidoAPI && pedidoAPI.cliente === usuarioLogado) {
          const codigoFormatado = pedidoAPI.codigo.startsWith('#')
            ? pedidoAPI.codigo
            : `#${pedidoAPI.codigo}`;

          const localAtual = lerPedidoLocal(usuarioLogado);

          if (localAtual && localAtual.codigo === codigoFormatado) {
            setCarregandoPedido(false);
            return;
          }

          const jaEntregue =
            sessionStorage.getItem(`pedido_entregue_${codigoFormatado}`) ===
            'true';

          if (!jaEntregue) {
            const horarioFormatado = pedidoAPI.criadoEm.includes('T')
              ? new Date(pedidoAPI.criadoEm).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : pedidoAPI.criadoEm;

            const pedidoFormatado: DadosUltimoPedido = {
              codigo: codigoFormatado,
              cliente: pedidoAPI.cliente,
              total: pedidoAPI.total,
              pagamento: pedidoAPI.pagamento,
              itensResumo: pedidoAPI.itensResumo,
              criadoEm: horarioFormatado,
              etapaSalva: 0,
            };

            setPedido(pedidoFormatado);
            setEtapaAtual(0);
          }
        }
      } catch {
      } finally {
        if (ativo) {
          setCarregandoPedido(false);
        }
      }
    }

    sincronizarPedidoAPI();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado]);

  useEffect(() => {
    if (!pedido) return;

    if (etapaAtual >= ETAPAS.length - 1) {
      localStorage.removeItem(STORAGE_PEDIDO_KEY);
      sessionStorage.setItem(`pedido_entregue_${pedido.codigo}`, 'true');
      return;
    }

    localStorage.setItem(
      STORAGE_PEDIDO_KEY,
      JSON.stringify({ ...pedido, etapaSalva: etapaAtual })
    );

    const timer = setTimeout(() => {
      setEtapaAtual((anterior) => Math.min(anterior + 1, ETAPAS.length - 1));
    }, 6000);

    return () => clearTimeout(timer);
  }, [pedido, etapaAtual]);

  if (!usuarioLogado) {
    return <Navigate to="/cadastro" replace />;
  }

  if (carregandoPedido) {
    return (
      <main className="tracking_section">
        <div className="tracking_container">
          <div className="tracking_vazio_card">
            <span className="cs_span">- SINTONIZANDO RADAR</span>
            <h2>
              LOCALIZANDO <span className="h2_span">sua nave...</span>
            </h2>
            <p>Conectando com a estação espacial para verificar seus pedidos.</p>
          </div>
        </div>
      </main>
    );
  }

  if (!pedido) {
    return (
      <main className="tracking_section">
        <div className="tracking_container">
          <div className="tracking_vazio_card">
            <span className="cs_span">- RADAR SEM SINAL</span>
            <h2>
              NENHUM PEDIDO <span className="h2_span">em órbita.</span>
            </h2>
            <p>
              Você ainda não realizou nenhum pedido, <strong>{usuarioLogado}</strong>.
              Escolha seus sabores no cardápio e finalize a compra para acompanhar
              a entrega ao vivo por aqui.
            </p>
            <div className="tracking_vazio_acoes">
              <Link to="/menu" className="btn_ir_cardapio">
                Explorar Cardápio
              </Link>
              <Link to="/" className="btn_voltar_inicio">
                Voltar para a Página Inicial
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const infoAtual = ETAPAS[etapaAtual];
  const pedidoFinalizado = etapaAtual === ETAPAS.length - 1;

  return (
    <main className="tracking_section">
      <div className="tracking_container">
        <div className="tracking_header">
          <Link to="/menu" className="back_button" title="Voltar para o cardápio">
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

          <div className="tracking_title_box">
            <span className="cs_span">- RADAR DE ENTREGA AO VIVO</span>
            <h2>
              RASTREAR <span className="h2_span">nave.</span>
            </h2>
            <p>
              Pedido <strong>{pedido.codigo}</strong> • Realizado às{' '}
              {pedido.criadoEm}
            </p>
          </div>
        </div>

        <div className="radar_card">
          <div className="radar_topo">
            <div>
              <span className="status_pill">
                <span className="status_dot" />
                {pedidoFinalizado ? 'ENTREGUE' : 'EM ANDAMENTO'}
              </span>
              <h3>{infoAtual.titulo}</h3>
              <p>{infoAtual.descricao}</p>
            </div>

            <div className="tempo_box">
              <small>Previsão de pouso</small>
              <strong>{infoAtual.tempoEstimado}</strong>
            </div>
          </div>

          <div className="rota_visual">
            <div className="rota_pontos_labels">
              <span>🛸 Base Creme Galáctico</span>
              <span>🏠 Seu Endereço</span>
            </div>

            <div className="rota_trilho">
              <div
                className="rota_progresso"
                style={{ width: `${infoAtual.progressoRota}%` }}
              />
              <div
                className="rota_veiculo"
                style={{ left: `${infoAtual.progressoRota}%` }}
                title="Nave em deslocamento"
              >
                🚀
              </div>
            </div>
          </div>

          {etapaAtual >= 2 && (
            <div className="entregador_box">
              <div className="entregador_avatar">LM</div>
              <div className="entregador_info">
                <strong>Lucas Martins • Piloto Galáctico</strong>
                <span>
                  {etapaAtual === 2
                    ? 'Embarcando seu pedido na base...'
                    : etapaAtual === 3
                      ? 'Em órbita • Nave Cargueira Órbita-X'
                      : 'Pouso concluído com sucesso'}
                </span>
              </div>
              <span
                className="entregador_nota"
                title={`Média baseada em ${totalAvaliacoes} avaliações`}
              >
                ★ {mediaPiloto} ({totalAvaliacoes})
              </span>
            </div>
          )}
        </div>

        <div className="tracking_grid">
          <div className="tracking_card">
            <div className="tracking_card_header">
              <h4>Linha do Tempo</h4>
            </div>

            <div className="timeline_lista">
              {ETAPAS.map((etapa, index) => {
                const concluida = index < etapaAtual;
                const atual = index === etapaAtual;
                return (
                  <div
                    key={etapa.id}
                    className={`timeline_item ${
                      atual ? 'atual' : concluida ? 'concluida' : ''
                    }`}
                  >
                    <div className="timeline_marcador">
                      {concluida ? '✓' : index + 1}
                    </div>
                    <div className="timeline_texto">
                      <strong>{etapa.titulo}</strong>
                      <p>{etapa.descricao}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tracking_card">
            <div className="tracking_card_header">
              <h4>Resumo do Pedido</h4>
              <span className="codigo_tag">{pedido.codigo}</span>
            </div>

            <ul className="resumo_itens_ul">
              {pedido.itensResumo.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>

            <div className="resumo_rodape">
              <div className="resumo_linha">
                <span>Cliente</span>
                <strong>{pedido.cliente}</strong>
              </div>
              <div className="resumo_linha">
                <span>Pagamento</span>
                <strong>{pedido.pagamento}</strong>
              </div>
              <div className="resumo_linha total">
                <span>Total pago</span>
                <strong>{formatarMoeda(pedido.total)}</strong>
              </div>
            </div>

            {pedidoFinalizado && (
              <Link to="/ultimaPagina" className="btn_avaliar_entrega">
                Avaliar Pedido no Diário de Bordo
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default AcompanharPedido;