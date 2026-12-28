import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthProvider from './context/AuthProvider';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import CartDrawer from './components/CartDrawer';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Navigation/Footer';
import Navbar from './components/Navigation/Navbar';
import ScrollToTop from './components/ScrollToTop';
import StateMessage from './components/StateMessage';
import Home from './pages/Home';
import ProtectedRoute from './routes/ProtectedRoute';
import './App.css';

// Each page loads its own code and styles when it is first opened.
const Shop = lazy(() => import('./pages/Shop.jsx'));
const ProductDetail = lazy(() => import('./pages/Shop/ProductDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const ArticleDetails = lazy(() => import('./pages/ArticleDetails'));
const Design = lazy(() => import('./pages/Design'));
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const AccountOverview = lazy(() => import('./pages/AccountOverview'));
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const AdminOverview = lazy(() => import('./pages/Admin/components/AdminOverview'));
const UserManagement = lazy(() => import('./pages/Admin/components/UserManagement'));
const ProductsPage = lazy(() => import('./pages/Admin/products/ProductsPage'));
const OrdersPage = lazy(() => import('./pages/Admin/orders/OrdersPage'));
const LayoutsPage = lazy(() => import('./pages/Admin/layouts/LayoutsPage'));
const RequestsPage = lazy(() => import('./pages/Admin/garden/RequestsPage'));
const TeamPage = lazy(() => import('./pages/Admin/garden/TeamPage'));
const GuidesPage = lazy(() => import('./pages/Admin/guides/GuidesPage'));
const GuideEditor = lazy(() => import('./pages/Admin/guides/GuideEditor'));
const CommentsPage = lazy(() => import('./pages/Admin/comments/CommentsPage'));
const ReportsPage = lazy(() => import('./pages/Admin/reports/ReportsPage'));
const SystemSettings = lazy(() => import('./pages/Admin/components/SystemSettings'));
const RoleManagement = lazy(() => import('./pages/Admin/components/RoleManagement'));

const only = (page, ...roles) => <ProtectedRoute roles={roles}>{page}</ProtectedRoute>;

/** The shop's own menu and footer. The admin dashboard has a menu of its own. */
const ShopOnly = ({ children }) => (useLocation().pathname.startsWith('/admin') ? null : children);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <a className="app-skip" href="#content">Skip to content</a>
            <ScrollToTop />
            <ShopOnly><Navbar /></ShopOnly>
            <main id="content" className="app-content" tabIndex={-1}>
              <ErrorBoundary>
                <Suspense fallback={<div className="bb-page bb-wrap"><StateMessage busy title="Loading" /></div>}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/shop/product/:id" element={<ProductDetail />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:id" element={<ArticleDetails />} />
                    <Route path="/design" element={<Design />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/login" element={<Login key="login" />} />
                    <Route path="/signup" element={<Login key="signup" startWithSignUp />} />

                    <Route path="/cart" element={only(<Cart />)} />
                    <Route path="/checkout" element={only(<Checkout />)} />
                    <Route path="/order-success" element={only(<OrderSuccess />)} />
                    <Route path="/order-history" element={only(<OrderHistory />)} />
                    <Route path="/wishlist" element={only(<Wishlist />)} />
                    <Route path="/account-overview" element={only(<AccountOverview />)} />

                    <Route path="/admin/dashboard" element={only(<AdminDashboard />, 'admin')} />
                    <Route path="/admin" element={only(<AdminDashboard />, 'admin')}>
                      <Route index element={<AdminOverview />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="products" element={<ProductsPage />} />
                      <Route path="reports" element={<ReportsPage />} />
                      <Route path="requests" element={<RequestsPage />} />
                      <Route path="team" element={<TeamPage />} />
                      <Route path="layouts" element={<LayoutsPage />} />
                      <Route path="guides" element={<GuidesPage />} />
                      <Route path="guides/new" element={<GuideEditor />} />
                      <Route path="guides/:id" element={<GuideEditor />} />
                      <Route path="comments" element={<CommentsPage />} />
                      <Route path="users" element={<UserManagement />} />
                      <Route path="roles" element={<RoleManagement />} />
                      <Route path="settings" element={<SystemSettings />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>
            <ShopOnly><Footer /><CartDrawer /></ShopOnly>
            <ToastContainer position="bottom-right" autoClose={4000} newestOnTop />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
