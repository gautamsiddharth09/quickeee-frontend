import { CreditCard, Landmark, Banknote, ShieldCheck, AlertCircle, Lock } from 'lucide-react';
import { formatCardNumber, formatExpiry, detectCardBrand } from '../../utils/payment';

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytm', label: 'Paytm' },
];
const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'];
const SAVED_CARDS = [
  { id: 'saved-1', brand: 'Visa', last4: '4242', name: 'Gautam Kumar', expiry: '08/28' },
  { id: 'saved-2', brand: 'Mastercard', last4: '8899', name: 'Gautam Kumar', expiry: '03/27' },
];

/**
 * Payment method selection and inputs.
 * Holds only UI; validation state lives in parent Checkout page.
 */
export default function PaymentSection({
  paymentMethod, setPaymentMethod, lastUsed,
  upiId, setUpiId, upiApp, setUpiApp, upiError,
  card, setCard, cardTouched, touchCard, cardErrors, cardBrand,
  selectedBank, setSelectedBank, codAllowed, payError,
}) {
  return (
    <section className="bg-card border border-line rounded-xl p-5 md:p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-full bg-surface-alt flex items-center justify-center text-ink"><Lock size={18} /></div>
        <div>
          <h2 className="text-base font-semibold text-ink">Payment method</h2>
          <p className="text-xs text-ink-muted">All transactions are simulated for this demo. No real money is charged.</p>
        </div>
      </div>

      {lastUsed && (
        <p className="text-xs text-ink-muted mb-4 bg-surface-alt border border-line rounded-md px-3 py-2">
          Last used: <span className="font-medium text-ink capitalize">{lastUsed === 'netbanking' ? 'Net Banking' : lastUsed.toUpperCase()}</span>
        </p>
      )}

      <div className="space-y-3">
        <PayOption id="upi" active={paymentMethod === 'upi'} onSelect={() => setPaymentMethod('upi')} icon={WalletIcon} title="UPI" subtitle="Google Pay, PhonePe, Paytm or any UPI ID">
          <div className="pt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {UPI_APPS.map((app) => (
                <button key={app.id} type="button" onClick={() => setUpiApp(app.id)}
                  className={'px-4 py-2 rounded-md text-sm border transition-colors ' + (upiApp === app.id ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-line hover:border-ink')}>
                  {app.label}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Enter UPI ID</label>
              <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@okaxis"
                className="w-full max-w-sm px-3 py-3 border border-line rounded-md text-sm" autoComplete="off" />
              {upiId && upiError && <p className="text-xs text-danger mt-2">{upiError}</p>}
              <p className="text-[11px] text-ink-muted mt-2">Tip: use <span className="font-mono">fail@upi</span> to simulate a payment failure.</p>
            </div>
          </div>
        </PayOption>

        <PayOption id="card" active={paymentMethod === 'card'} onSelect={() => setPaymentMethod('card')} icon={CreditCard} title="Credit / Debit Card" subtitle="Visa, Mastercard, RuPay">
          <div className="pt-4 space-y-4 max-w-xl">
            <div>
              <p className="text-xs text-ink-muted mb-2">Saved cards (mock)</p>
              <div className="flex flex-wrap gap-2">
                {SAVED_CARDS.map((sc) => (
                  <button key={sc.id} type="button"
                    onClick={() => { setCard({ name: sc.name, number: '•••• •••• •••• ' + sc.last4, expiry: sc.expiry, cvv: '' }); }}
                    className="text-left px-3 py-2 border border-line rounded-md bg-white hover:border-ink transition-colors">
                    <p className="text-xs font-medium text-ink">{sc.brand} •••• {sc.last4}</p>
                    <p className="text-[11px] text-ink-muted">Exp {sc.expiry}</p>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-ink-muted mt-2">Selecting a saved card fills mock details (except CVV).</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label="Cardholder name" value={card.name} onChange={(v) => setCard({ ...card, name: v })} onBlur={() => touchCard('name')} error={cardTouched.name ? cardErrors.name : ''} placeholder="Name on card" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-ink mb-1.5">Card number</label>
                <div className="relative">
                  <input type="text" inputMode="numeric" value={card.number}
                    onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                    onBlur={() => touchCard('number')} placeholder="1234 5678 9012 3456"
                    className="w-full px-3 py-3 border border-line rounded-md text-sm pr-20" autoComplete="off" />
                  {cardBrand && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-muted bg-surface-alt border border-line px-2 py-1 rounded">{cardBrand}</span>}
                </div>
                {cardTouched.number && cardErrors.number && <p className="text-xs text-danger mt-1.5">{cardErrors.number}</p>}
              </div>
              <Field label="Expiry (MM/YY)" value={card.expiry} onChange={(v) => setCard({ ...card, expiry: formatExpiry(v) })} onBlur={() => touchCard('expiry')} error={cardTouched.expiry ? cardErrors.expiry : ''} placeholder="MM/YY" />
              <Field label="CVV" value={card.cvv} onChange={(v) => setCard({ ...card, cvv: v.replace(/\D/g, '').slice(0, 4) })} onBlur={() => touchCard('cvv')} error={cardTouched.cvv ? cardErrors.cvv : ''} placeholder="123" type="password" />
            </div>
            <p className="text-[11px] text-ink-muted flex items-center gap-1.5"><ShieldCheck size={13} /> Mock payment only. Do not enter real card details.</p>
          </div>
        </PayOption>

        <PayOption id="netbanking" active={paymentMethod === 'netbanking'} onSelect={() => setPaymentMethod('netbanking')} icon={Landmark} title="Net Banking" subtitle="Pay using your bank account">
          <div className="pt-4 space-y-4">
            <div>
              <p className="text-xs text-ink-muted mb-2">Popular banks</p>
              <div className="flex flex-wrap gap-2">
                {BANKS.map((b) => (
                  <button key={b} type="button" onClick={() => setSelectedBank(b)}
                    className={'px-3 py-2 rounded-md text-sm border transition-colors ' + (selectedBank === b ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-line hover:border-ink')}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-w-sm">
              <label className="block text-sm font-medium text-ink mb-1.5">Or choose from list</label>
              <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="w-full px-3 py-3 border border-line rounded-md text-sm bg-white">
                <option value="">Select a bank</option>
                {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
                <option value="Other Bank">Other Bank</option>
              </select>
            </div>
          </div>
        </PayOption>

        <PayOption id="cod" active={paymentMethod === 'cod'} onSelect={() => codAllowed && setPaymentMethod('cod')} icon={Banknote}
          title="Cash on Delivery" subtitle={codAllowed ? 'Pay when your order arrives' : 'Available on orders below ₹5,000'} disabled={!codAllowed}>
          {!codAllowed && (
            <p className="pt-3 text-xs text-danger flex items-center gap-1.5">
              <AlertCircle size={14} /> Cash on Delivery is not available for orders of ₹5,000 or more. Please choose another payment method.
            </p>
          )}
          {codAllowed && paymentMethod === 'cod' && <p className="pt-3 text-xs text-ink-muted">Pay in cash when your Quickeee order is delivered.</p>}
        </PayOption>
      </div>

      {payError && (
        <div className="mt-5 flex items-start gap-3 bg-danger-soft border border-danger/20 text-danger rounded-lg px-4 py-3 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Payment could not be completed</p>
            <p className="text-danger/90 mt-0.5">{payError}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function Field({ label, value, onChange, error, placeholder, type = 'text', onBlur }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} placeholder={placeholder}
        className={'w-full px-3 py-3 border rounded-md text-sm bg-white ' + (error ? 'border-danger' : 'border-line')} />
      {error && <p className="text-xs text-danger mt-1.5">{error}</p>}
    </label>
  );
}

function WalletIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </svg>
  );
}

function PayOption({ id, active, onSelect, icon: Icon, title, subtitle, disabled, children }) {
  return (
    <div className={'border rounded-xl transition-colors ' + (active ? 'border-ink' : 'border-line') + (disabled ? ' opacity-60' : '')}>
      <label className={'flex items-start gap-3 p-4 ' + (disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
        <input type="radio" name="payment" checked={active} onChange={onSelect} disabled={disabled} className="mt-1" />
        <div className="w-9 h-9 rounded-md bg-surface-alt border border-line flex items-center justify-center text-ink shrink-0"><Icon size={18} /></div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
        </div>
      </label>
      {active && <div className="px-4 pb-4 pl-16">{children}</div>}
    </div>
  );
}
