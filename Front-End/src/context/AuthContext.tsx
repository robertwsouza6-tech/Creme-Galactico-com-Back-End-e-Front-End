import { createContext, useContext, useState, type ReactNode } from 'react';
import authService, { type UsuarioAPI } from '../services/authService';

export interface DadosPerfilUsuario {
  id?: number | string;
  nome: string;
  email: string;
  telefone?: string;
  dataNascimento?: string;
  cep?: string;
  endereco?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
  aceiteTermos?: boolean;
}

export interface DadosNovoCadastro extends Omit<DadosPerfilUsuario, 'id'> {
  senha: string;
}

interface AuthContextType {
  isAdmin: boolean;
  usuarioLogado: string | null;
  perfilUsuario: DadosPerfilUsuario | null;
  entrarComoUsuario: (
    nome: string,
    email: string,
    senha: string,
    dadosExtras?: Omit<DadosPerfilUsuario, 'nome' | 'email' | 'id'>
  ) => Promise<boolean>;
  cadastrarNovoUsuario: (dados: DadosNovoCadastro) => Promise<boolean>;
  sair: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'adm@cremegalactico.com';
const ADMIN_SENHA = 'adm123';

function extrairMensagemErroAPI(erro: unknown): string | null {
  if (typeof erro !== 'object' || erro === null || !('response' in erro)) {
    return null;
  }

  const resposta = (
    erro as {
      response?: { data?: { erro?: string; message?: string; mensagem?: string } };
    }
  ).response;

  if (!resposta) return null;

  return (
    resposta.data?.erro ||
    resposta.data?.mensagem ||
    resposta.data?.message ||
    'Não foi possível autenticar. Verifique os dados informados.'
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('cg_is_admin') === 'true';
  });

  const [usuarioLogado, setUsuarioLogado] = useState<string | null>(() => {
    return sessionStorage.getItem('cg_usuario');
  });

  const [perfilUsuario, setPerfilUsuario] = useState<DadosPerfilUsuario | null>(
    () => {
      const salvo = sessionStorage.getItem('cg_perfil');
      return salvo ? (JSON.parse(salvo) as DadosPerfilUsuario) : null;
    }
  );

  function salvarSessao(ehAdmin: boolean, perfil: DadosPerfilUsuario) {
    setIsAdmin(ehAdmin);
    setUsuarioLogado(perfil.nome);
    setPerfilUsuario(perfil);

    sessionStorage.setItem('cg_is_admin', String(ehAdmin));
    sessionStorage.setItem('cg_usuario', perfil.nome);
    sessionStorage.setItem('cg_perfil', JSON.stringify(perfil));
  }

  async function entrarComoUsuario(
    nome: string,
    email: string,
    senha: string,
    dadosExtras?: Omit<DadosPerfilUsuario, 'nome' | 'email' | 'id'>
  ): Promise<boolean> {
    const emailLimpo = email.trim().toLowerCase();
    const isCadastro = Boolean(nome.trim());

    try {
      let usuarioAPI: UsuarioAPI;

      if (isCadastro) {
        usuarioAPI = await authService.cadastrar({
          nome: nome.trim(),
          email: emailLimpo,
          senha,
          ...dadosExtras,
        });
      } else {
        usuarioAPI = await authService.logar(emailLimpo, senha);
      }

      const ehAdmin = usuarioAPI.role === 'admin';
      const nomeFinal =
        usuarioAPI.nome || nome.trim() || (ehAdmin ? 'Administrador' : 'Visitante');

      salvarSessao(ehAdmin, {
        id: usuarioAPI.id,
        nome: nomeFinal,
        email: usuarioAPI.email || emailLimpo,
        ...dadosExtras,
      });

      return ehAdmin;
    } catch (erro: unknown) {
      const mensagemServidor = extrairMensagemErroAPI(erro);
      if (mensagemServidor) {
        throw new Error(mensagemServidor);
      }


      const ehAdminLocal =
        emailLimpo === ADMIN_EMAIL && senha === ADMIN_SENHA;

      if (!isCadastro && emailLimpo === ADMIN_EMAIL && !ehAdminLocal) {
        throw new Error('Senha de administrador incorreta.');
      }

      const nomeFinal =
        nome.trim() || (ehAdminLocal ? 'Administrador' : emailLimpo.split('@')[0]);

      salvarSessao(ehAdminLocal, {
        nome: nomeFinal,
        email: emailLimpo,
        ...dadosExtras,
      });

      return ehAdminLocal;
    }
  }

  async function cadastrarNovoUsuario(dados: DadosNovoCadastro): Promise<boolean> {
    const { nome, email, senha, ...dadosExtras } = dados;
    return entrarComoUsuario(nome, email, senha, dadosExtras);
  }

  function sair() {
    authService.sair();
    setIsAdmin(false);
    setUsuarioLogado(null);
    setPerfilUsuario(null);
    sessionStorage.removeItem('cg_is_admin');
    sessionStorage.removeItem('cg_usuario');
    sessionStorage.removeItem('cg_perfil');
  }

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        usuarioLogado,
        perfilUsuario,
        entrarComoUsuario,
        cadastrarNovoUsuario,
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}