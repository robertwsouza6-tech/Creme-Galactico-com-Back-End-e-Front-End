import { Link } from 'react-router-dom';
import { useProdutos } from '../../context/ProdutosContext';
import './PaginaInicial.css';
import SundaeCosmicoImg from '../../assets/Sundae Cósmico em Terreno Lunar.png';

export function PaginaInicial() {
  const { categorias } = useProdutos();

  const totalSabores = categorias.reduce(
    (total, categoria) => total + categoria.itens.length,
    0
  );

  return (
    <main>
      <section className="hero_section">
        <div className="hero_home_container">
          <div className="hero_home_content">
            <span className="cs_span">- UMA VIAGEM ALÉM DO SABOR</span>
            <h2>
              SORVETE <br /> DE OUTRO <br /> <span className="h2_span">universo.</span>
            </h2>
            <p>
              Pequenos lotes, ingredientes extraordinários e combinações que parecem ter vindo direto de uma
              galáxia distante.
            </p>

            <Link to="/menu" className="hero_btn">
              Iniciar viagem
              <span className="btn_arrow">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="story_section">
        <div className="story_image_wrapper">
          <img
            src={SundaeCosmicoImg}
            alt="Textura de Sorvete Galáctico"
            className="story_img"
          />
        </div>

        <div className="story_content">
          <span className="cs_span">- NOSSA MISSÃO</span>
          <h2>
            O UNIVERSO CABE <br /> EM UMA <br /> <span className="h2_span">casquinha.</span>
          </h2>

          <p>
            Desde 2018, exploramos sabores, texturas e histórias para criar sorvetes que despertam curiosidade.
            Tudo começa com ingredientes reais, produtores locais e uma dose generosa de imaginação.
          </p>

          <div className="story_stats">
            <div className="stat_item">
              <h3>{totalSabores}</h3>
              <p>SABORES EM ROTAÇÃO</p>
            </div>
            <div className="stat_item">
              <h3>100%</h3>
              <p>INGREDIENTES NATURAIS</p>
            </div>
            <div className="stat_item">
              <h3>0</h3>
              <p>ATALHOS ARTIFICIAIS</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default PaginaInicial;