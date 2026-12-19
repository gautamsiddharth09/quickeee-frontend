import Header from './Header';
import Footer from './Footer';

/**
 * Shared page layout. Keeps header/footer consistent and ensures the footer
 * sits at the bottom even on short pages.
 */
export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
