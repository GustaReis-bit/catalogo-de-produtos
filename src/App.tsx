import { useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Notice from './components/Notice';
import RequireLogin from './components/RequireLogin';
import SessionProvider from './components/SessionProvider';

import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import NewProductPage from './pages/NewProductPage';
import EditProductPage from './pages/EditProductPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import PasswordPage from './pages/PasswordPage';
import NotFoundPage from './pages/NotFoundPage';

/** Abre cada página no topo; ao voltar no navegador ou só trocar o estado da rota, mantém a posição. */
function ScrollToTop() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  // Antes de pintar: a animação da foto mede a posição já no topo da página.
  useLayoutEffect(() => {
    if (navigationType === 'PUSH') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key, navigationType]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />

            <Route path="/catalogo" element={<CatalogPage />} />

            <Route
              path="/product/:id"
              element={<ProductDetailPage />}
            />

            <Route path="/carrinho" element={<CartPage />} />
            <Route path="/entrar" element={<LoginPage />} />

            <Route element={<RequireLogin />}>
              <Route path="/new" element={<NewProductPage />} />
              <Route path="/edit/:id" element={<EditProductPage />} />
              <Route path="/senha" element={<PasswordPage />} />
            </Route>

            <Route
              path="*"
              element={<NotFoundPage />}
            />
          </Routes>
        </div>

        <Footer />
        <Notice />
      </div>
      </SessionProvider>
    </BrowserRouter>
  );
}