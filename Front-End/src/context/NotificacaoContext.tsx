import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import './Notificacao.css';

export type TipoNotificacao = 'sucesso' | 'erro' | 'aviso';

interface ItemNotificacao {
  id: number;
  mensagem: string;
  tipo: TipoNotificacao;
}

interface EstadoConfirmacao {
  mensagem: string;
  titulo?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  resolver: (aceito: boolean) => void;
}

interface OpcoesConfirmacao {
  titulo?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
}

interface NotificacaoContextData {
  notificar: (mensagem: string, tipo?: TipoNotificacao) => void;
  confirmar: (mensagem: string, opcoes?: OpcoesConfirmacao) => Promise<boolean>;
}

const NotificacaoContext = createContext<NotificacaoContextData>(
  {} as NotificacaoContextData
);

export function NotificacaoProvider({ children }: { children: ReactNode }) {
  const [notificacoes, setNotificacoes] = useState<ItemNotificacao[]>([]);
  const [modalConfirmacao, setModalConfirmacao] =
    useState<EstadoConfirmacao | null>(null);

  const removerNotificacao = useCallback((id: number) => {
    setNotificacoes((anteriores) => anteriores.filter((item) => item.id !== id));
  }, []);

  const notificar = useCallback(
    (mensagem: string, tipo: TipoNotificacao = 'sucesso') => {
      const id = Date.now() + Math.random();
      setNotificacoes((anteriores) => [
        ...anteriores,
        { id, mensagem, tipo },
      ]);

      setTimeout(() => {
        removerNotificacao(id);
      }, 4000);
    },
    [removerNotificacao]
  );

  const confirmar = useCallback(
    (mensagem: string, opcoes?: OpcoesConfirmacao): Promise<boolean> => {
      return new Promise((resolve) => {
        setModalConfirmacao({
          mensagem,
          titulo: opcoes?.titulo || 'CONFIRMAR AÇÃO',
          textoConfirmar: opcoes?.textoConfirmar || 'Confirmar',
          textoCancelar: opcoes?.textoCancelar || 'Cancelar',
          resolver: resolve,
        });
      });
    },
    []
  );

  function responderConfirmacao(aceito: boolean) {
    if (modalConfirmacao) {
      modalConfirmacao.resolver(aceito);
      setModalConfirmacao(null);
    }
  }

  return (
    <NotificacaoContext.Provider value={{ notificar, confirmar }}>
      {children}

      {/* Avisos flutuantes (Toasts) */}
      <div className="notificacoes_wrapper" aria-live="polite">
        {notificacoes.map((item) => (
          <div
            key={item.id}
            className={`notificacao_toast ${item.tipo}`}
            role="status"
          >
            <span className="notificacao_icone">
              {item.tipo === 'sucesso'
                ? '✦'
                : item.tipo === 'erro'
                  ? '⚠'
                  : '🛸'}
            </span>
            <p className="notificacao_texto">{item.mensagem}</p>
            <button
              type="button"
              className="notificacao_fechar"
              onClick={() => removerNotificacao(item.id)}
              aria-label="Fechar aviso"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {modalConfirmacao && (
        <div
          className="galactico_modal_overlay"
          onClick={() => responderConfirmacao(false)}
        >
          <div
            className="galactico_modal_card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <span className="galactico_modal_badge">
              - {modalConfirmacao.titulo}
            </span>
            <p className="galactico_modal_mensagem">
              {modalConfirmacao.mensagem}
            </p>
            <div className="galactico_modal_acoes">
              <button
                type="button"
                className="btn_modal_cancelar"
                onClick={() => responderConfirmacao(false)}
              >
                {modalConfirmacao.textoCancelar}
              </button>
              <button
                type="button"
                className="btn_modal_confirmar"
                onClick={() => responderConfirmacao(true)}
              >
                {modalConfirmacao.textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificacaoContext.Provider>
  );
}

export function useNotificacao() {
  return useContext(NotificacaoContext);
}