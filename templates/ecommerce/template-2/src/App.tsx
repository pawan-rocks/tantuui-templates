import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Icon } from "./components/Icon";
import { AccountPage } from "./pages/Account";
import { CartPage } from "./pages/Cart";
import { CategoryPage } from "./pages/Category";
import { CheckoutPage } from "./pages/Checkout";
import { HomePage } from "./pages/Home";
import { OrderSuccessPage } from "./pages/OrderSuccess";
import { ProductPage } from "./pages/Product";

import { BackToCatalog } from "./components/BackToCatalog";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  return <div className="container"><div className="empty"><Icon name="alert" size={44} /><h1>Page not found</h1><Link to="/">Back to home</Link></div></div>;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <BackToCatalog />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="category/:slug" element={<CategoryPage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order-success" element={<OrderSuccessPage />} />
          <Route path="account/:tab" element={<AccountPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
