import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import './Cadastro.css';

interface DadosCliente {
  nome: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  cep: string;
  endereco: string;
  numero: string;
  bairro: string;
  complemento: string;
  senha: string;
  confirmarSenha: string;
  aceiteTermos: boolean;
}

function Cadastro() {
  const navigate = useNavigate();
  const { entrarComoUsuario, cadastrarNovoUsuario } = useAuth();
  const { notificar } = useNotificacao();
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [carregando, setCarregando] = useState(false);

  const [formData, setFormData] = useState<DadosCliente>({
    nome: '',
    email: '',
    telefone: '',
    dataNascimento: '',
    cep: '',
    endereco: '',
    numero: '',
    bairro: '',
    complemento: '',
    senha: '',
    confirmarSenha: '',
    aceiteTermos: false,
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function alternarModo(novoModo: 'login' | 'cadastro') {
    setModo(novoModo);
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      dataNascimento: '',
      cep: '',
      endereco: '',
      numero: '',
      bairro: '',
      complemento: '',
      senha: '',
      confirmarSenha: '',
      aceiteTermos: false,
    });
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (carregando) return;

    if (modo === 'login') {
      setCarregando(true);
      try {
        const ehAdmin = await entrarComoUsuario(
          '',
          formData.email,
          formData.senha
        );

        if (ehAdmin) {
          notificar(
            'Bem-vindo(a), Administrador! O acesso aos produtos foi liberado.',
            'sucesso'
          );
          navigate('/cadastroProdutos');
        } else {
          notificar(`Bem-vindo(a) de volta, ${formData.email}!`, 'sucesso');
          navigate('/');
        }
      } catch (erro) {
        const mensagem =
          erro instanceof Error
            ? erro.message
            : 'E-mail ou senha inválidos. Tente novamente.';
        notificar(mensagem, 'erro');
      } finally {
        setCarregando(false);
      }
      return;
    }

    if (formData.senha !== formData.confirmarSenha) {
      notificar('As senhas não coincidem. Verifique e tente novamente.', 'aviso');
      return;
    }

    if (!formData.aceiteTermos) {
      notificar(
        'Você precisa aceitar os Termos de Privacidade para concluir o cadastro.',
        'aviso'
      );
      return;
    }

    setCarregando(true);
    try {
      const ehAdmin = await cadastrarNovoUsuario({
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha,
        telefone: formData.telefone,
        dataNascimento: formData.dataNascimento,
        cep: formData.cep,
        endereco: formData.endereco,
        numero: formData.numero,
        bairro: formData.bairro,
        complemento: formData.complemento,
      });

      if (ehAdmin) {
        notificar(
          `Conta de Administrador ativada, ${formData.nome}! O link "Cadastrar produtos" já aparece no menu.`,
          'sucesso'
        );
        navigate('/cadastroProdutos');
      } else {
        notificar(
          `Conta criada com sucesso! Bem-vindo(a) à galáxia, ${formData.nome}!`,
          'sucesso'
        );
        navigate('/');
      }
    } catch (erro) {
      const mensagem =
        erro instanceof Error
          ? erro.message
          : 'Não foi possível concluir o cadastro. Verifique os dados.';
      notificar(mensagem, 'erro');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main>
      <section className="register_section">
        <div className="register_container">
          <div className="register_header">
            <Link to="/" className="back_button" title="Voltar para o início">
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
              <span className="cs_span">- CLUBE DE VIAJANTES</span>
              <h2>
                {modo === 'login' ? (
                  <>
                    ACESSAR <span className="h2_span">órbita.</span>
                  </>
                ) : (
                  <>
                    CRIAR <span className="h2_span">conta.</span>
                  </>
                )}
              </h2>
              <p>
                {modo === 'login'
                  ? 'Entre com seu e-mail e senha para acompanhar seus pedidos.'
                  : 'Preencha seus dados pessoais e de entrega para receber nossos sabores.'}
              </p>
            </div>
          </div>

          <div className="form_card">
            {/* Abas de alternância entre Login e Cadastro */}
            <div className="auth_tabs">
              <button
                type="button"
                className={`auth_tab ${modo === 'login' ? 'active' : ''}`}
                onClick={() => alternarModo('login')}
              >
                Entrar
              </button>
              <button
                type="button"
                className={`auth_tab ${modo === 'cadastro' ? 'active' : ''}`}
                onClick={() => alternarModo('cadastro')}
              >
                Criar Conta
              </button>
            </div>

            <form className="auth_form" onSubmit={handleSubmit}>
              {modo === 'cadastro' && (
                <div className="form_group">
                  <label htmlFor="nome_cliente">Nome completo</label>
                  <input
                    type="text"
                    id="nome_cliente"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    placeholder="Ex: Mariana Costa"
                    required
                  />
                </div>
              )}

              <div className="form_group">
                <label htmlFor="email_cliente">E-mail</label>
                <input
                  type="email"
                  id="email_cliente"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="seuemail@exemplo.com"
                  required
                />
              </div>

              {modo === 'cadastro' && (
                <>
                  <div className="form_row">
                    <div className="form_group">
                      <label htmlFor="telefone_cliente">Telefone / WhatsApp</label>
                      <input
                        type="tel"
                        id="telefone_cliente"
                        name="telefone"
                        value={formData.telefone}
                        onChange={handleChange}
                        placeholder="(11) 99999-9999"
                        required
                      />
                    </div>

                    <div className="form_group">
                      <label htmlFor="nascimento_cliente">Data de nascimento</label>
                      <input
                        type="date"
                        id="nascimento_cliente"
                        name="dataNascimento"
                        value={formData.dataNascimento}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Seção de Endereço de Entrega */}
                  <div className="address_divider">
                    <span>Endereço de Entrega</span>
                  </div>

                  <div className="form_row_address_top">
                    <div className="form_group">
                      <label htmlFor="cep_cliente">CEP</label>
                      <input
                        type="text"
                        id="cep_cliente"
                        name="cep"
                        value={formData.cep}
                        onChange={handleChange}
                        placeholder="00000-000"
                        maxLength={9}
                        required
                      />
                    </div>

                    <div className="form_group">
                      <label htmlFor="endereco_cliente">Rua / Avenida</label>
                      <input
                        type="text"
                        id="endereco_cliente"
                        name="endereco"
                        value={formData.endereco}
                        onChange={handleChange}
                        placeholder="Ex: Av. Via Láctea"
                        required
                      />
                    </div>
                  </div>

                  <div className="form_row_address_bottom">
                    <div className="form_group">
                      <label htmlFor="numero_cliente">Número</label>
                      <input
                        type="text"
                        id="numero_cliente"
                        name="numero"
                        value={formData.numero}
                        onChange={handleChange}
                        placeholder="Ex: 420"
                        required
                      />
                    </div>

                    <div className="form_group">
                      <label htmlFor="bairro_cliente">Bairro</label>
                      <input
                        type="text"
                        id="bairro_cliente"
                        name="bairro"
                        value={formData.bairro}
                        onChange={handleChange}
                        placeholder="Ex: Jardim Estelar"
                        required
                      />
                    </div>

                    <div className="form_group">
                      <label htmlFor="complemento_cliente">Complemento</label>
                      <input
                        type="text"
                        id="complemento_cliente"
                        name="complemento"
                        value={formData.complemento}
                        onChange={handleChange}
                        placeholder="Apto, bloco (opcional)"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className={modo === 'cadastro' ? 'form_row' : 'form_group'}>
                <div className="form_group">
                  <label htmlFor="senha_cliente">Senha</label>
                  <input
                    type="password"
                    id="senha_cliente"
                    name="senha"
                    value={formData.senha}
                    onChange={handleChange}
                    placeholder="Mínimo 6 caracteres"
                    minLength={6}
                    required
                  />
                </div>

                {modo === 'cadastro' && (
                  <div className="form_group">
                    <label htmlFor="confirmar_senha">Confirmar senha</label>
                    <input
                      type="password"
                      id="confirmar_senha"
                      name="confirmarSenha"
                      value={formData.confirmarSenha}
                      onChange={handleChange}
                      placeholder="Repita sua senha"
                      minLength={6}
                      required
                    />
                  </div>
                )}
              </div>

              {modo === 'cadastro' && (
                <label className="terms_checkbox_label" htmlFor="aceite_termos">
                  <input
                    type="checkbox"
                    id="aceite_termos"
                    name="aceiteTermos"
                    checked={formData.aceiteTermos}
                    onChange={handleChange}
                    required
                  />
                  <span>
                    Li e concordo com os{' '}
                    <Link to="/termosPrivacidade" className="terms_link">
                      Termos de Uso e Política de Privacidade
                    </Link>{'/ '}
                    da Creme Galáctico.
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="submit_btn"
                disabled={carregando}
              >
                {modo === 'login' ? (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                      <polyline points="10 17 15 12 10 7" />
                      <line x1="15" y1="12" x2="3" y2="12" />
                    </svg>
                    {carregando ? 'Entrando...' : 'Entrar na Conta'}
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="8.5" cy="7" r="4" />
                      <line x1="20" y1="8" x2="20" y2="14" />
                      <line x1="23" y1="11" x2="17" y2="11" />
                    </svg>
                    {carregando ? 'Criando Conta...' : 'Concluir Cadastro'}
                  </>
                )}
              </button>

              <p className="auth_switch_text">
                {modo === 'login' ? (
                  <>
                    Ainda não tem conta?{' '}
                    <button
                      type="button"
                      className="auth_link_btn"
                      onClick={() => alternarModo('cadastro')}
                    >
                      Cadastre-se agora
                    </button>
                  </>
                ) : (
                  <>
                    Já possui cadastro?{' '}
                    <button
                      type="button"
                      className="auth_link_btn"
                      onClick={() => alternarModo('login')}
                    >
                      Fazer login
                    </button>
                  </>
                )}
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Cadastro;