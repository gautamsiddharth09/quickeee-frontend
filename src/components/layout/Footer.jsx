import { Link } from 'react-router-dom';

/**
 * Site footer. The assignment requires this exact line on every screen.
 */
export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface mt-auto">
      <div className="container-page py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-2xl font-bold tracking-tight text-ink mb-3">quickeee</p>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Fashion delivered in minutes. Shop the brands you love, try at home, and keep only what fits.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-ink mb-3">Shop</p>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><Link to="/" className="hover:text-ink transition-colors">All products</Link></li>
              <li><Link to="/bag" className="hover:text-ink transition-colors">Shopping bag</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-ink mb-3">Help</p>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><span className="hover:text-ink transition-colors cursor-default">Shipping & delivery</span></li>
              <li><span className="hover:text-ink transition-colors cursor-default">Returns & refunds</span></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-ink mb-3">Contact</p>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>hello@quickeee.com</li>
              <li>Mumbai, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-line pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ink-muted">© {new Date().getFullYear()} Quickeee. All rights reserved.</p>
          <p className="text-sm text-ink font-medium">Made with ❤️ by Gautam Kumar</p>
        </div>
      </div>
    </footer>
  );
}
