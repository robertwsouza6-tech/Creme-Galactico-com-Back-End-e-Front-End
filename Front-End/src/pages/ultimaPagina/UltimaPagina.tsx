import { useState, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import pedidoService from '../../services/pedidoService';
import './UltimaPagina.css';
import Estrela from '../../assets/Code_Generated_Image - Editado.png';
import Seta from '../../assets/circle-arrow-right-solid-full.svg';

const STORAGE_PILOTO_KEY = 'avaliacoes_piloto_creme_galactico';

interface DadosAvaliacaoPiloto {
  somaNotas: number;
  quantidade: number;
}

export function obterMediaPiloto(): { media: string; quantidade: number } {
  const salvo = localStorage.getItem(STORAGE_PILOTO_KEY);
  let quantidade = 5;

  if (salvo) {
    try {
      const dados: DadosAvaliacaoPiloto = JSON.parse(salvo);
      if (dados.quantidade > 0) {
        quantidade = dados.quantidade;
      }
    } catch {
      // ignora erro de parse
    }
  }

  return {
    media: '5,0',
    quantidade,
  };
}

interface Depoimento {
  id: number;
  nota: number;
  notaEntregador?: number;
  texto: string;
  autor: string;
  detalhe: string;
}

const DEPOIMENTOS_INICIAIS: Depoimento[] = [
  {
    id: 1,
    nota: 5,
    notaEntregador: 5,
    texto:
      '"O Órbita de Pistache mudou tudo o que eu conhecia sobre sorvete artesanal. Textura impecável e sabor marcante!"',
    autor: 'Mariana Costa',
    detalhe: 'Pediu: Pistache de Andrômeda',
  },
  {
    id: 2,
    nota: 5,
    notaEntregador: 5,
    texto:
      '"O site parece uma pequena nave espacial e a forma de como dá para fazer os pedidos é fora de série. O Sundae Buraco Negro virou vício."',
    autor: 'Lucas Andrade',
    detalhe: 'Pediu: Sundae Buraco Negro',
  },
  {
    id: 3,
    nota: 5,
    notaEntregador: 5,
    texto:
      '"Ingredientes de verdade e combinações que você não encontra em nenhum outro lugar de São Paulo."',
    autor: 'Beatriz Oliveira',
    detalhe: 'Pediu: Milk-shake Via Láctea',
  },
];

const SABORES_OPCOES = [
  'Baunilha Estelar',
  'Chocolate Buraco Negro',
  'Morango Supernova',
  'Pistache de Andrômeda',
  'Sundae Buraco Negro',
  'Sundae Supernova',
  'Sundae Órbita Dourada',
  'Sundae Pistache Lunar',
  'Milk-shake Via Láctea',
  'Milk-shake Astronauta',
  'Açaí Galáxia',
  'Picolé Aurora',
];

function UltimaPagina() {
  const { usuarioLogado, isAdmin } = useAuth();
  const { notificar, confirmar } = useNotificacao();

  const [depoimentos, setDepoimentos] = useState<Depoimento[]>(() => {
    const salvos = localStorage.getItem('depoimentos_creme_galactico');
    return salvos ? JSON.parse(salvos) : DEPOIMENTOS_INICIAIS;
  });

  // Estados de criação de nova avaliação
  const [sabor, setSabor] = useState(SABORES_OPCOES[0]);
  const [texto, setTexto] = useState('');
  const [nota, setNota] = useState(5);
  const [notaHover, setNotaHover] = useState(0);
  const [notaEntregador, setNotaEntregador] = useState(5);
  const [notaEntregadorHover, setNotaEntregadorHover] = useState(0);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Estados de edição de avaliação existente
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editTexto, setEditTexto] = useState('');
  const [editSabor, setEditSabor] = useState(SABORES_OPCOES[0]);
  const [editNota, setEditNota] = useState(5);
  const [editNotaEntregador, setEditNotaEntregador] = useState(5);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarAvaliacoesAPI() {
      try {
        const avaliacoesAPI = await pedidoService.listarAvaliacoes();
        if (!ativo || !Array.isArray(avaliacoesAPI) || avaliacoesAPI.length === 0) {
          return;
        }

        const formatadas: Depoimento[] = avaliacoesAPI
          .map((item: Depoimento) => ({
            id: item.id,
            nota: Number(item.nota) || 5,
            notaEntregador: item.notaEntregador
              ? Number(item.notaEntregador)
              : undefined,
            texto: item.texto.startsWith('"') ? item.texto : `"${item.texto}"`,
            autor: item.autor,
            detalhe: item.detalhe,
          }))
          .reverse();

        setDepoimentos([...formatadas, ...DEPOIMENTOS_INICIAIS]);
      } catch {
        // mantém avaliações locais caso a API esteja offline
      }
    }

    carregarAvaliacoesAPI();

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'depoimentos_creme_galactico',
      JSON.stringify(depoimentos)
    );
  }, [depoimentos]);

  const mediaNotas =
    depoimentos.length > 0
      ? (
          depoimentos.reduce((soma, item) => soma + item.nota, 0) /
          depoimentos.length
        )
          .toFixed(1)
          .replace('.', ',')
      : '0,0';

  function ehAutorDoComentario(item: Depoimento): boolean {
    if (!usuarioLogado) return false;

    const mesmoNome =
      item.autor.trim().toLowerCase() === usuarioLogado.trim().toLowerCase();
    const ehDepoimentoPadrao = DEPOIMENTOS_INICIAIS.some(
      (inicial) => inicial.id === item.id
    );

    return mesmoNome && !ehDepoimentoPadrao;
  }

  function podeExcluirComentario(item: Depoimento): boolean {
    if (isAdmin) return true;
    return ehAutorDoComentario(item);
  }

  function iniciarEdicao(item: Depoimento) {
    if (!ehAutorDoComentario(item)) return;

    const textoSemAspas = item.texto.replace(/^"+|"+$/g, '');
    const saborExtraido = item.detalhe.replace(/^Pediu:\s*/i, '').trim();

    setEditandoId(item.id);
    setEditTexto(textoSemAspas);
    setEditSabor(
      SABORES_OPCOES.includes(saborExtraido) ? saborExtraido : SABORES_OPCOES[0]
    );
    setEditNota(item.nota);
    setEditNotaEntregador(item.notaEntregador || 5);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setEditTexto('');
  }

  async function salvarEdicao(item: Depoimento) {
    if (!editTexto.trim() || salvandoEdicao) return;

    setSalvandoEdicao(true);

    const dadosAtualizados: Depoimento = {
      ...item,
      nota: editNota,
      notaEntregador: editNotaEntregador,
      texto: `"${editTexto.trim()}"`,
      detalhe: `Pediu: ${editSabor}`,
    };

    try {
      await fetch(`http://localhost:3000/api/avaliacoes/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosAtualizados),
      });
    } catch {
      // continua atualizando localmente mesmo se a API estiver offline
    }

    setDepoimentos((anteriores) =>
      anteriores.map((dep) => (dep.id === item.id ? dadosAtualizados : dep))
    );

    setSalvandoEdicao(false);
    setEditandoId(null);
    notificar('Sua avaliação foi atualizada!', 'sucesso');
  }

  async function handleEnviarAvaliacao(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!usuarioLogado || !texto.trim() || enviando) return;

    setEnviando(true);

    const nomeConta = usuarioLogado.trim();

    const payload = {
      nota,
      notaEntregador,
      texto: `"${texto.trim()}"`,
      autor: nomeConta,
      detalhe: `Pediu: ${sabor}`,
    };

    try {
      const criadaNaAPI = await pedidoService.enviarAvaliacao(payload);

      const salvoPiloto = localStorage.getItem(STORAGE_PILOTO_KEY);
      let dadosPiloto: DadosAvaliacaoPiloto = { somaNotas: 25.0, quantidade: 5 };

      if (salvoPiloto) {
        try {
          dadosPiloto = JSON.parse(salvoPiloto);
        } catch {
          dadosPiloto = { somaNotas: 25.0, quantidade: 5 };
        }
      }

      const novaQuantidade = dadosPiloto.quantidade + 1;

      localStorage.setItem(
        STORAGE_PILOTO_KEY,
        JSON.stringify({
          somaNotas: novaQuantidade * 5,
          quantidade: novaQuantidade,
        })
      );

      const novoDepoimento: Depoimento = {
        id: criadaNaAPI?.id || Date.now(),
        ...payload,
      };

      setDepoimentos([novoDepoimento, ...depoimentos]);
      setTexto('');
      setNota(5);
      setNotaEntregador(5);
      setEnviado(true);
      notificar('Relato publicado no Diário de Bordo!', 'sucesso');

      setTimeout(() => setEnviado(false), 4000);
    } catch {
      notificar(
        'Não foi possível publicar sua avaliação. Verifique se o servidor da API está rodando.',
        'erro'
      );
    } finally {
      setEnviando(false);
    }
  }

  async function handleExcluirComentario(item: Depoimento) {
    if (!podeExcluirComentario(item)) return;

    const ehProprioAutor = ehAutorDoComentario(item);

    const mensagemConfirmacao = ehProprioAutor
      ? 'Deseja realmente excluir a sua avaliação?'
      : `Deseja realmente excluir o comentário de ${item.autor}?`;

    const aceitou = await confirmar(mensagemConfirmacao, {
      titulo: 'EXCLUIR RELATO',
      textoConfirmar: 'Sim, excluir',
      textoCancelar: 'Cancelar',
    });

    if (aceitou) {
      try {
        await fetch(`http://localhost:3000/api/avaliacoes/${item.id}`, {
          method: 'DELETE',
        });
      } catch {
        // continua removendo localmente mesmo se a API estiver offline
      }

      if (editandoId === item.id) {
        cancelarEdicao();
      }

      setDepoimentos((anteriores) =>
        anteriores.filter((dep) => dep.id !== item.id)
      );
      notificar(
        ehProprioAutor
          ? 'Sua avaliação foi removida.'
          : `Comentário de ${item.autor} removido.`,
        'sucesso'
      );
    }
  }

  function renderizarEstrelas(quantidade: number) {
    return '★'.repeat(quantidade) + '☆'.repeat(5 - quantidade);
  }

  const { media: mediaPilotoAtual } = obterMediaPiloto();

  return (
    <main>
      <section className="box_text4">
        <div className="text4">
          <p className="cs_span">- DIÁRIO DE BORDO</p>
          <h2>
            Relatos de quem <br />
            já saiu da <span className="h2_span">órbita.</span>
          </h2>
        </div>
      </section>

      <section className="box_comentarios">
        <div className="box_text">
          <div className="number4">
            <b>{mediaNotas}</b>
            <div>
              <span>De 5 estrelas</span>
              <small>
                {depoimentos.length}{' '}
                {depoimentos.length === 1
                  ? 'avaliação registrada'
                  : 'avaliações registradas'}
              </small>
            </div>
          </div>
        </div>

        <div className="depoimentos_grid">
          {depoimentos.map((item) => {
            const estaEditando = editandoId === item.id;

            return (
              <div className="card_depoimento" key={item.id}>
                <div className="card_depoimento_topo">
                  <p className="estrelas">
                    {renderizarEstrelas(estaEditando ? editNota : item.nota)}
                  </p>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {ehAutorDoComentario(item) && !estaEditando && (
                      <button
                        type="button"
                        className="btn_excluir_comentario"
                        style={{
                          background: 'rgba(215, 255, 98, 0.14)',
                          borderColor: 'rgba(215, 255, 98, 0.45)',
                          color: '#D7FF62',
                        }}
                        onClick={() => iniciarEdicao(item)}
                        title="Editar minha avaliação"
                      >
                        Editar
                      </button>
                    )}

                    {podeExcluirComentario(item) && (
                      <button
                        type="button"
                        className="btn_excluir_comentario"
                        onClick={() => handleExcluirComentario(item)}
                        title="Excluir avaliação"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </div>

                {estaEditando ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      margin: '8px 0',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <small style={{ color: '#FFFFFFB3' }}>Nota sorvete:</small>
                      <div>
                        {[1, 2, 3, 4, 5].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setEditNota(v)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '18px',
                              color: v <= editNota ? '#D7FF62' : '#555',
                            }}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <small style={{ color: '#FFFFFFB3' }}>Nota piloto:</small>
                      <div>
                        {[1, 2, 3, 4, 5].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setEditNotaEntregador(v)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '18px',
                              color:
                                v <= editNotaEntregador ? '#D7FF62' : '#555',
                            }}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <select
                      value={editSabor}
                      onChange={(e) => setEditSabor(e.target.value)}
                      style={{
                        background: 'rgba(10, 7, 24, 0.75)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        color: '#fff',
                        fontSize: '13px',
                      }}
                    >
                      {SABORES_OPCOES.map((itemSabor) => (
                        <option key={itemSabor} value={itemSabor}>
                          {itemSabor}
                        </option>
                      ))}
                    </select>

                    <textarea
                      rows={3}
                      value={editTexto}
                      onChange={(e) => setEditTexto(e.target.value)}
                      style={{
                        background: 'rgba(10, 7, 24, 0.75)',
                        border: '1px solid rgba(215, 255, 98, 0.45)',
                        borderRadius: '10px',
                        padding: '10px',
                        color: '#fff',
                        fontSize: '13px',
                        resize: 'vertical',
                      }}
                    />

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => salvarEdicao(item)}
                        disabled={salvandoEdicao}
                        style={{
                          flex: 1,
                          background: '#D7FF62',
                          color: '#15102F',
                          border: 'none',
                          borderRadius: '999px',
                          padding: '8px 14px',
                          fontWeight: 700,
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        {salvandoEdicao ? 'Salvando...' : 'Salvar'}
                      </button>
                      <button
                        type="button"
                        onClick={cancelarEdicao}
                        style={{
                          background: 'transparent',
                          color: '#FFFFFFB3',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: '999px',
                          padding: '8px 14px',
                          fontWeight: 600,
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="depoimento_texto">{item.texto}</p>
                )}

                <div className="autor">
                  <strong>{item.autor}</strong>
                  <span>{item.detalhe}</span>
                  {item.notaEntregador && (
                    <small className="autor_piloto_nota">
                      Piloto Lucas M.: ★ {item.notaEntregador},0
                    </small>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="avaliar_container">
          {usuarioLogado ? (
            <>
              <div className="avaliar_header">
                <span className="cs_span">- DEIXE SEU REGISTRO</span>
                <h3>
                  Olá, {usuarioLogado}! Conte como foi sua viagem
                </h3>
              </div>

              <form className="avaliar_form" onSubmit={handleEnviarAvaliacao}>
                <div className="avaliar_estrelas_dupla">
                  <div className="avaliar_estrelas_box">
                    <label>Nota do sorvete:</label>
                    <div className="estrelas_interativas">
                      {[1, 2, 3, 4, 5].map((estrelaValor) => (
                        <button
                          key={estrelaValor}
                          type="button"
                          className={`estrela_btn ${
                            estrelaValor <= (notaHover || nota) ? 'ativa' : ''
                          }`}
                          onClick={() => setNota(estrelaValor)}
                          onMouseEnter={() => setNotaHover(estrelaValor)}
                          onMouseLeave={() => setNotaHover(0)}
                          aria-label={`Avaliar pedido com ${estrelaValor} estrelas`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="avaliar_entregador_box">
                    <div className="entregador_mini_info">
                      <span className="entregador_mini_avatar">LM</span>
                      <div>
                        <label>Nota do entregador (Lucas Martins):</label>
                        <small>Média atual no radar: ★ {mediaPilotoAtual}</small>
                      </div>
                    </div>
                    <div className="estrelas_interativas">
                      {[1, 2, 3, 4, 5].map((estrelaValor) => (
                        <button
                          key={estrelaValor}
                          type="button"
                          className={`estrela_btn ${
                            estrelaValor <=
                            (notaEntregadorHover || notaEntregador)
                              ? 'ativa'
                              : ''
                          }`}
                          onClick={() => setNotaEntregador(estrelaValor)}
                          onMouseEnter={() =>
                            setNotaEntregadorHover(estrelaValor)
                          }
                          onMouseLeave={() => setNotaEntregadorHover(0)}
                          aria-label={`Avaliar entregador com ${estrelaValor} estrelas`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="avaliar_inputs_linha">
                  <div className="avaliar_campo">
                    <label htmlFor="nome_avaliador">Nome da conta</label>
                    <input
                      id="nome_avaliador"
                      type="text"
                      value={usuarioLogado}
                      readOnly
                      disabled
                      title="O nome exibido é o mesmo da sua conta cadastrada"
                    />
                  </div>

                  <div className="avaliar_campo">
                    <label htmlFor="sabor_avaliado">O que você pediu?</label>
                    <select
                      id="sabor_avaliado"
                      value={sabor}
                      onChange={(e) => setSabor(e.target.value)}
                    >
                      {SABORES_OPCOES.map((itemSabor) => (
                        <option key={itemSabor} value={itemSabor}>
                          {itemSabor}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="avaliar_campo">
                  <label htmlFor="comentario_avaliador">Seu relato</label>
                  <textarea
                    id="comentario_avaliador"
                    rows={3}
                    placeholder="Conte o que achou do sabor, textura ou entrega..."
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    required
                  />
                </div>

                <div className="avaliar_rodape">
                  <button
                    type="submit"
                    className="btn_publicar"
                    disabled={enviando}
                  >
                    {enviando ? 'Publicando...' : 'Publicar avaliação'}
                  </button>
                  {enviado && (
                    <span className="msg_sucesso">
                      ✨ Avaliação enviada! Média do entregador atualizada para ★{' '}
                      {mediaPilotoAtual}{' '}
                      <Link to="/acompanharPedido" className="link_ver_radar">
                        (Ver no radar)
                      </Link>
                    </span>
                  )}
                </div>
              </form>
            </>
          ) : (
            <div className="avaliar_bloqueado">
              <span className="cs_span">- ACESSO EXCLUSIVO PARA TRIPULANTES</span>
              <h3>Quer deixar sua avaliação no diário de bordo?</h3>
              <p>
                Faça login ou crie sua conta gratuitamente para registrar sua
                experiência com nossos sabores.
              </p>
              <Link
                to="/cadastro"
                className="btn_publicar"
                style={{
                  display: 'inline-block',
                  textDecoration: 'none',
                  marginTop: '12px',
                }}
              >
                Entrar ou Criar Conta
              </Link>
            </div>
          )}
        </div>

        <hr />

        <div className="final">
          <div className="final_info">
            <img src={Estrela} alt="Estrela galáctica" className="final_estrela" />
            <p>Histórias reais, sabores de outro mundo</p>
          </div>

          <Link to="/menu" className="btn_descobrir">
            <span>Descobrir meu sabor</span>
            <img src={Seta} alt="" width={18} height={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default UltimaPagina;