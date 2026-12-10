import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Footer.css';
import logoImg from '../../assets/Logo.png';

function Footer() {
  const { isAdmin, usuarioLogado, sair } = useAuth();
  const navigate = useNavigate();

  function handleSairAdmin() {
    sair();
    navigate('/menu');
  }

  return (
    <footer>
      {isAdmin && (
        <div className="footer_admin_bar">
          <div className="footer_admin_status">
            <span className="admin_dot" />
            <span>
              Modo Administrador: <strong>{usuarioLogado}</strong>
            </span>
          </div>

          <div className="footer_admin_actions">
            <Link to="/cadastroProdutos" className="btn_footer_admin">
              Cadastrar produtos
            </Link>
            <button
              type="button"
              className="btn_footer_sair"
              onClick={handleSairAdmin}
            >
              Sair do Admin
            </button>
          </div>
        </div>
      )}

      <div className="footer_banner3">
        <Link to="/" className="footer_logo_link">
          <img src={logoImg} alt="Creme Galáctico" />
        </Link>

        <span>
          Sorvetes artesanais para terráqueos curiosos <br />
          <span>© 2025 Creme Galáctico</span>
        </span>

        <nav className="box_info3" aria-label="Redes sociais e contatos">
          {isAdmin && (
            <Link to="/cadastroProdutos" className="footer_admin_navlink">
              Cadastrar produtos
            </Link>
          )}

          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer_social_link"
            aria-label="Instagram da Creme Galáctico"
          >
            <span>Instagram</span>
          </a>

          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer_social_link"
            aria-label="TikTok da Creme Galáctico"
          >
            <span>TikTok</span>
          </a>

          <a
            href="https://wa.me/5511999999999?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Creme%20Gal%C3%A1ctico"
            target="_blank"
            rel="noopener noreferrer"
            className="footer_social_link footer_contato_destaque"
            aria-label="Falar com a Creme Galáctico no WhatsApp"
          >
            <span>Contatos</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;