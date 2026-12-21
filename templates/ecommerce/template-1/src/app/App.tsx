import { BackToCatalog } from "../components/common/BackToCatalog";
import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AccountLayout, AuthLayout, CheckoutLayout, StoreLayout } from "../components/layout/Layouts";
import * as P from "./pages";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <BackToCatalog />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<P.HomePage />} />
          <Route path="categories" element={<P.CategoriesPage />} />
          <Route path="products" element={<P.ProductListingPage />} />
          <Route path="products/:id" element={<P.ProductDetailsPage />} />
          <Route path="search" element={<P.SearchResultsPage />} />
          <Route path="filters" element={<P.FiltersPage />} />
          <Route path="offers" element={<P.OffersPage />} />
          <Route path="deals" element={<P.DealsPage />} />
          <Route path="cart" element={<P.CartPage />} />
          <Route path="wishlist" element={<P.WishlistPage />} />
          <Route path="compare" element={<P.ComparePage />} />
          <Route path="about" element={<P.AboutPage />} />
          <Route path="contact" element={<P.ContactPage />} />
          <Route path="faq" element={<P.FaqPage />} />
          <Route path="privacy" element={<P.PolicyPage kind="privacy" />} />
          <Route path="terms" element={<P.PolicyPage kind="terms" />} />
          <Route path="500" element={<P.ServerErrorPage />} />
          <Route path="empty-state" element={<P.EmptyStatePage />} />
          <Route path="loading-state" element={<P.LoadingStatePage />} />
          <Route path="*" element={<P.NotFoundPage />} />
        </Route>

        <Route path="checkout" element={<CheckoutLayout />}>
          <Route index element={<Navigate to="address" replace />} />
          <Route path="address" element={<P.AddressPage />} />
          <Route path="shipping" element={<P.ShippingPage />} />
          <Route path="payment" element={<P.PaymentPage />} />
          <Route path="review" element={<P.ReviewPage />} />
          <Route path="confirmation" element={<P.ConfirmationPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<P.LoginPage />} />
          <Route path="register" element={<P.RegisterPage />} />
          <Route path="otp" element={<P.OtpPage />} />
          <Route path="forgot-password" element={<P.ForgotPasswordPage />} />
        </Route>

        <Route path="account" element={<AccountLayout />}>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<P.ProfilePage />} />
          <Route path="orders" element={<P.OrdersPage />} />
          <Route path="orders/:id" element={<P.OrderDetailsPage />} />
          <Route path="addresses" element={<P.AddressesPage />} />
          <Route path="payments" element={<P.PaymentsPage />} />
          <Route path="tracking" element={<P.TrackingPage />} />
          <Route path="tracking/:id" element={<P.TrackingPage />} />
          <Route path="returns" element={<P.ReturnsPage />} />
          <Route path="refunds" element={<P.RefundsPage />} />
        </Route>
      </Routes>
    </>
  );
}
