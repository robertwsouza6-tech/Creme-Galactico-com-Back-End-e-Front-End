import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './TermosPrivacidade.css';

type AbaAtiva = 'termos' | 'privacidade';

function TermosPrivacidade() {
  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>('termos');
  const navigate = useNavigate();

  return (
    <main className="termos_section">
      <div className="termos_container">
        <div className="termos_topbar">
          <button
            type="button"
            className="btn_voltar_termos"
            onClick={() => navigate(-1)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={19} y1={12} x2={5} y2={12} />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Voltar
          </button>

          <span className="termos_atualizacao">
            Última atualização: Dezembro de 2026
          </span>
        </div>

        <header className="termos_header">
          <span className="cs_span">- PROTOCOLO LEGAL DA NAVE</span>
          <h1>
            TERMOS DE USO &amp;{' '}
            <span className="h2_span">privacidade.</span>
          </h1>
          <p>
            Transparência total sobre como operamos nossas entregas criogênicas,
            protegemos seus dados pessoais e garantimos uma experiência segura em
            toda a galáxia Creme Galáctico.
          </p>

          <div className="termos_tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={abaAtiva === 'termos'}
              className={`termos_tab_btn ${abaAtiva === 'termos' ? 'ativa' : ''}`}
              onClick={() => setAbaAtiva('termos')}
            >
              📜 Termos de Uso
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={abaAtiva === 'privacidade'}
              className={`termos_tab_btn ${abaAtiva === 'privacidade' ? 'ativa' : ''}`}
              onClick={() => setAbaAtiva('privacidade')}
            >
              🛡️ Política de Privacidade (LGPD)
            </button>
          </div>
        </header>

        <div className="termos_card">
          {abaAtiva === 'termos' ? (
            <article className="termos_conteudo">
              <div className="termos_bloco">
                <span className="termos_num">01</span>
                <div>
                  <h2>Aceitação dos Termos</h2>
                  <p>
                    Ao criar uma conta de tripulante, navegar pelo catálogo ou
                    realizar pedidos na plataforma digital da{' '}
                    <strong>Creme Galáctico</strong>, você declara que leu,
                    compreendeu e concorda integralmente com estes Termos de Uso.
                  </p>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">02</span>
                <div>
                  <h2>Cadastro e Conta do Tripulante</h2>
                  <p>
                    Para finalizar pedidos e publicar relatos no Diário de Bordo,
                    o usuário deve fornecer informações verdadeiras, completas e
                    atualizadas (nome, e-mail, telefone/WhatsApp, data de
                    nascimento e endereço de entrega).
                  </p>
                  <ul>
                    <li>
                      A senha de acesso é pessoal e intransferível, sendo de
                      responsabilidade do usuário mantê-la em sigilo.
                    </li>
                    <li>
                      Contas administrativas possuem permissão exclusiva para
                      gerenciamento do cardápio e moderação de conteúdos.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">03</span>
                <div>
                  <h2>Pedidos, Personalização e Entregas</h2>
                  <p>
                    Todos os sorvetes, sundaes, milk-shakes, açaís e picolés são
                    produzidos artesanalmente e transportados em cápsulas
                    térmicas criogênicas para preservar a textura ideal.
                  </p>
                  <ul>
                    <li>
                      Cada item permite até <strong>3 toppings gratuitos</strong>{' '}
                      selecionados no momento da montagem do pedido.
                    </li>
                    <li>
                      O acompanhamento em tempo real pode ser consultado na tela{' '}
                      <strong>Acompanhar Pedido</strong> após a confirmação do
                      pagamento.
                    </li>
                    <li>
                      Certifique-se de que haja alguém disponível no endereço
                      cadastrado no momento da chegada do piloto entregador.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">04</span>
                <div>
                  <h2>Avaliações no Diário de Bordo</h2>
                  <p>
                    Tripulantes autenticados podem avaliar os sabores e o
                    atendimento dos pilotos entregadores. Você pode editar ou
                    excluir suas próprias avaliações a qualquer momento, desde
                    que mantenha linguagem respeitosa e sem conteúdo ofensivo.
                  </p>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">05</span>
                <div>
                  <h2>Propriedade Intelectual</h2>
                  <p>
                    A marca <strong>Creme Galáctico</strong>, identidade visual,
                    ilustrações espaciais, nomes exclusivos de sabores e código
                    da plataforma são protegidos por direitos autorais e não
                    podem ser reproduzidos sem autorização prévia.
                  </p>
                </div>
              </div>
            </article>
          ) : (
            <article className="termos_conteudo">
              <div className="termos_bloco">
                <span className="termos_num">01</span>
                <div>
                  <h2>Quais Dados Coletamos</h2>
                  <p>
                    Em conformidade com a{' '}
                    <strong>Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)</strong>,
                    coletamos apenas os dados estritamente necessários para
                    operar sua experiência na Creme Galáctico:
                  </p>
                  <ul>
                    <li>
                      <strong>Dados de identificação:</strong> nome completo,
                      e-mail e data de nascimento.
                    </li>
                    <li>
                      <strong>Dados de contato e entrega:</strong> telefone/WhatsApp,
                      CEP, rua/avenida, número, bairro e complemento.
                    </li>
                    <li>
                      <strong>Histórico de navegação e pedidos:</strong> itens
                      adicionados ao carrinho, pedidos concluídos e avaliações
                      publicadas.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">02</span>
                <div>
                  <h2>Como Utilizamos Seus Dados</h2>
                  <p>As informações cadastradas são utilizadas exclusivamente para:</p>
                  <ul>
                    <li>
                      Processar, preparar e entregar seus pedidos no endereço
                      informado.
                    </li>
                    <li>
                      Autenticar seu acesso com segurança por meio de tokens
                      criptografados (JWT).
                    </li>
                    <li>
                      Exibir seu nome vinculado às avaliações publicadas no
                      Diário de Bordo.
                    </li>
                    <li>
                      Comunicar atualizações sobre o status da entrega ou suporte
                      ao cliente.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">03</span>
                <div>
                  <h2>Compartilhamento e Segurança</h2>
                  <p>
                    A <strong>Creme Galáctico</strong> não vende, aluga ou
                    comercializa dados pessoais de seus clientes. Suas
                    informações de endereço e telefone são compartilhadas apenas
                    com o piloto responsável pela entrega do seu pedido ativo.
                  </p>
                </div>
              </div>

              <div className="termos_bloco">
                <span className="termos_num">04</span>
                <div>
                  <h2>Seus Direitos como Titular (LGPD)</h2>
                  <p>
                    Você pode, a qualquer momento, solicitar a consulta,
                    correção, atualização ou exclusão definitiva da sua conta e
                    dos seus dados pessoais armazenados em nossa base, entrando
                    em contato pelos nossos canais oficiais de atendimento.
                  </p>
                </div>
              </div>
            </article>
          )}
        </div>

        <footer className="termos_footer">
          <p>
            Tudo pronto para decolar? Volte para concluir seu cadastro ou
            explore nossos sabores.
          </p>
          <div className="termos_footer_acoes">
            <Link to="/cadastro" className="btn_termos_primario">
              Voltar ao Cadastro
            </Link>
            <Link to="/menu" className="btn_termos_secundario">
              Explorar Menu
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

export default TermosPrivacidade;