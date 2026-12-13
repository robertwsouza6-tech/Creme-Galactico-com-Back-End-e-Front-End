import { Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificacaoProvider } from './context/NotificacaoContext';
import { ProdutosProvider } from './context/ProdutosContext';
import { CarrinhoProvider } from './context/CarrinhoContext';
import Header from './components/header/Header';
import Footer from './components/footer/Footer';
import PaginaInicial from './pages/paginaInicial/PaginaInicial';
import Menu from './pages/menu/Menu';
import CadastroProdutos from './pages/cadastroProdutos/CadastroProdutos';
import Cadastro from './pages/cadastro/Cadastro';
import Checkout from './pages/checkout/Checkout';
import AcompanharPedido from './pages/acompanharPedido/AcompanharPedido';
import UltimaPagina from './pages/ultimaPagina/UltimaPagina';
import DetProduto from './pages/detProduto/DetProduto';
import TermosPrivacidade from './pages/termosPrivacidade/TermosPrivacidade';

function RotaAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/cadastro" replace />;
}

function App() {
  return (
    <AuthProvider>
      <NotificacaoProvider>
        <ProdutosProvider>
          <CarrinhoProvider>
            <Header />
            <Routes>
              <Route path="/" element={<PaginaInicial />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/produto/:id" element={<DetProduto />} />
              <Route
                path="/cadastroProdutos"
                element={
                  <RotaAdmin>
                    <CadastroProdutos />
                  </RotaAdmin>
                }
              />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route path="/termosPrivacidade" element={<TermosPrivacidade />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/acompanharPedido" element={<AcompanharPedido />} />
              <Route path="/ultimaPagina" element={<UltimaPagina />} />
              <Route
                path="*"
                element={
                  <div
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      width: '100vw',
                      height: '100vh',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src="https://cdn.dribbble.com/userupload/38641125/file/original-cfbf2ce8a91c09246520f22df5512a79.gif"
                      alt="Imagem de não encontrado"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                }
              />
            </Routes>
            <Footer />
          </CarrinhoProvider>
        </ProdutosProvider>
      </NotificacaoProvider>
    </AuthProvider>
  );
}

export default App;