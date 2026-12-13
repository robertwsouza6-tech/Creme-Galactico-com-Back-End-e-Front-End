import { api } from './api';

export interface ProdutoAPI {
  id: number;
  nome: string;
  descricao: string;
  descricaoLonga?: string;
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
  descricaoLonga?: string;
  imagem?: string;
  imagemBase64?: string;
  alt?: string;
}

const produtoService = {
  async listar(): Promise<ProdutoAPI[]> {
    const resposta = await api.get<ProdutoAPI[]>('/produtos');
    return resposta.data;
  },

  async listarTodos(): Promise<ProdutoAPI[]> {
    return this.listar();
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