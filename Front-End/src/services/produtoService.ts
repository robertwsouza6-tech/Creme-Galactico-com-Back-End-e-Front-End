import { api } from './api';

export interface ProdutoAPI {
  id: number;
  nome: string;
  descricao: string;
  preco: string;
  imagem: string;
  alt: string;
  categoriaId: string;
}

export interface CriarProdutoPayload {
  nome: string;
  preco: string;
  categoriaId: string;
  descricao: string;
  imagemBase64?: string;
}

const produtoService = {
  async listarTodos(): Promise<ProdutoAPI[]> {
    const resposta = await api.get<ProdutoAPI[]>('/produtos');
    return resposta.data;
  },

  async criar(dados: CriarProdutoPayload): Promise<ProdutoAPI> {
    const resposta = await api.post<ProdutoAPI>('/produtos', dados);
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    await api.delete(`/produtos/${id}`);
  },
};

export default produtoService;