import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import ProductListing from './pages/ProductListing';
import Bag from './pages/Bag';
import Coupons from './pages/Coupons';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';

/**
 * Scroll to top on route changes so each screen starts at the top.
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<ProductListing />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<PaymentSuccess />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 2200,
          style: { fontSize: '14px', borderRadius: '10px', background: '#1a1a1a', color: '#fff' },
        }}
      />
    </BrowserRouter>
  );
}
