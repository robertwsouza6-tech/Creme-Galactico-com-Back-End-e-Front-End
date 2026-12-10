import { api } from './api';

export interface PedidoPayload {
  cliente: string;
  total: number;
  pagamento: string;
  itensResumo: string[];
}

export interface PedidoAPI extends PedidoPayload {
  codigo: string;
  status: string;
  criadoEm: string;
}

export interface AvaliacaoPayload {
  nota: number;
  notaEntregador: number;
  texto: string;
  autor: string;
  detalhe: string;
}

const pedidoService = {
  async criarPedido(dados: PedidoPayload): Promise<PedidoAPI> {
    const resposta = await api.post<PedidoAPI>('/pedidos', dados);
    return resposta.data;
  },

  async buscarUltimoPedido(): Promise<PedidoAPI | null> {
    const resposta = await api.get<PedidoAPI | null>('/pedidos/ativo');
    return resposta.data;
  },

  async enviarAvaliacao(dados: AvaliacaoPayload) {
    const resposta = await api.post('/avaliacoes', dados);
    return resposta.data;
  },

  async listarAvaliacoes() {
    const resposta = await api.get('/avaliacoes');
    return resposta.data;
  },
};

export default pedidoService;