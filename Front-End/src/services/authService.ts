import { api } from './api';

export interface UsuarioAPI {
  id: number | string;
  nome: string;
  email: string;
  role: 'admin' | 'cliente';
}

export interface RespostaAuth {
  accessToken: string;
  user: UsuarioAPI;
}

export interface DadosCadastroPayload {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  dataNascimento?: string;
  cep?: string;
  endereco?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
}

const authService = {
  async logar(email: string, senha: string): Promise<UsuarioAPI> {
    const resposta = await api.post<RespostaAuth>('/auth/login', {
      email,
      password: senha,
    });

    sessionStorage.setItem('token_creme_galactico', resposta.data.accessToken);
    sessionStorage.setItem(
      'usuario_creme_galactico',
      JSON.stringify(resposta.data.user)
    );

    return resposta.data.user;
  },

  async cadastrar(dados: DadosCadastroPayload): Promise<UsuarioAPI> {
    const resposta = await api.post<RespostaAuth>('/auth/register', dados);

    sessionStorage.setItem('token_creme_galactico', resposta.data.accessToken);
    sessionStorage.setItem(
      'usuario_creme_galactico',
      JSON.stringify(resposta.data.user)
    );

    return resposta.data.user;
  },

  sair(): void {
    sessionStorage.removeItem('token_creme_galactico');
    sessionStorage.removeItem('usuario_creme_galactico');
  },
};

export default authService;