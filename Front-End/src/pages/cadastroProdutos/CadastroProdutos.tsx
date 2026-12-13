import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProdutos } from '../../context/ProdutosContext';
import { useNotificacao } from '../../context/NotificacaoContext';
import './CadastroProdutos.css';

function CadastroProdutos() {
  const { isAdmin, usuarioLogado } = useAuth();
  const { adicionarProduto } = useProdutos();
  const { notificar } = useNotificacao();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [descricaoLonga, setDescricaoLonga] = useState('');
  const [nomeArquivo, setNomeArquivo] = useState<string>('');
  const [imagemBase64, setImagemBase64] = useState<string>('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/cadastro', { replace: true });
    }
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  function handleAreaClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setNomeArquivo(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setImagemBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoverImagem(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    setNomeArquivo('');
    setImagemBase64('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (salvando) return;

    setSalvando(true);
    try {
      await adicionarProduto({
        nome,
        preco,
        categoriaId: categoria,
        descricao,
        descricaoLonga: descricaoLonga.trim() || undefined,
        imagemBase64: imagemBase64 || undefined,
      });

      notificar(
        `Produto "${nome}" cadastrado e adicionado ao Menu por ${usuarioLogado || 'Administrador'}!`,
        'sucesso'
      );
      navigate('/menu');
    } catch {
      notificar(
        'Não foi possível cadastrar o produto. Verifique se o servidor da API está rodando.',
        'erro'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main>
      <section className="cadastro_section">
        <div className="cadastro_container">
          <div className="cadastro_visual">
            <div className="visual_content">
              <span className="cs_span">- CADASTRO DE PRODUTO</span>
              <h1>
                NOVO SABOR
                <br />
                NO <span className="h2_span">universo.</span>
              </h1>
              <p>
                Olá, <strong>{usuarioLogado || 'Administrador'}</strong>! Cadastre
                um novo produto e expanda a galáxia de sabores da Creme Galáctico.
              </p>
            </div>
            <div className="orb_decoration orb_1" />
            <div className="orb_decoration orb_2" />
            <div className="orb_decoration orb_3" />
          </div>

          <div className="cadastro_form_wrapper">
            <div className="form_header">
              <h2>Cadastrar Produto</h2>
              <p>Preencha os dados do novo sabor</p>
            </div>

            <form className="produto_form" onSubmit={handleSubmit}>
              <div className="form_group">
                <label htmlFor="nome">Nome do Produto</label>
                <input
                  type="text"
                  id="nome"
                  name="nome"
                  placeholder="Ex: Nebulosa de Morango"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>

              <div className="form_row">
                <div className="form_group">
                  <label htmlFor="preco">Preço (R$)</label>
                  <input
                    type="number"
                    id="preco"
                    name="preco"
                    placeholder="0,00"
                    step="0.01"
                    min={0}
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    required
                  />
                </div>

                <div className="form_group">
                  <label htmlFor="categoria">Categoria no Menu</label>
                  <select
                    id="categoria"
                    name="categoria"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Selecione
                    </option>
                    <option value="massa">🍦 Massa</option>
                    <option value="sundae">🍨 Sundae</option>
                    <option value="milkshake">🥤 Milk-shake</option>
                    <option value="acai">💜 Açaí</option>
                    <option value="picoles">🍭 Picolés</option>
                  </select>
                </div>
              </div>

              <div className="form_group">
                <label htmlFor="descricao">
                  Descrição Curta
                </label>
                <input
                  type="text"
                  id="descricao"
                  name="descricao"
                  maxLength={90}
                  placeholder="Ex: Morango fresco com pedaços e calda estelar"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  required
                />
              </div>

              <div className="form_group">
                <label htmlFor="descricaoLonga">
                  Descrição Longa
                </label>
                <textarea
                  id="descricaoLonga"
                  name="descricaoLonga"
                  rows={5}
                  placeholder="Conte a história completa, textura, modo de preparo e ingredientes deste sabor..."
                  value={descricaoLonga}
                  onChange={(e) => setDescricaoLonga(e.target.value)}
                  required
                />
              </div>

              <div className="form_group">
                <label>Imagem do Produto</label>
                <div
                  className={`upload_area ${imagemBase64 ? 'com_imagem' : ''}`}
                  id="uploadArea"
                  onClick={handleAreaClick}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="imagem"
                    name="imagem"
                    accept="image/*"
                    onChange={handleFileChange}
                    hidden
                  />

                  {imagemBase64 ? (
                    <div className="upload_preview_wrapper">
                      <img
                        src={imagemBase64}
                        alt={nome || 'Pré-visualização do produto'}
                        className="upload_preview_img"
                      />
                      <div className="upload_preview_info">
                        <p>
                          Imagem carregada: <span>{nomeArquivo}</span>
                        </p>
                        <small>Clique na imagem para trocar ou remova abaixo</small>
                        <button
                          type="button"
                          className="btn_remover_preview"
                          onClick={handleRemoverImagem}
                        >
                          Remover imagem
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="upload_content">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={32}
                        height={32}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1={12} y1={3} x2={12} y2={15} />
                      </svg>
                      <p>
                        Arraste uma imagem ou <span>clique para selecionar</span>
                      </p>
                      <small>PNG, JPG ou WEBP • Máx. 5MB (opcional)</small>
                    </div>
                  )}
                </div>
              </div>

              <div className="form_actions">
                <button
                  type="button"
                  className="btn_secondary"
                  onClick={() => navigate('/menu')}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn_primary" disabled={salvando}>
                  {salvando ? 'Cadastrando...' : 'Cadastrar Produto'}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1={5} y1={12} x2={19} y2={12} />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CadastroProdutos;