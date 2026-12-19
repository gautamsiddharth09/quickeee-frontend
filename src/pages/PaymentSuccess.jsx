import { useSelector } from 'react-redux';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Download, Share2, Package, MapPin, Calendar, CreditCard } from 'lucide-react';
import Button from '../components/common/Button';
import { selectCurrentOrder } from '../features/order/orderSlice';
import { formatPrice, formatDateTime, getEstimatedDelivery } from '../utils/format';

/**
 * Payment success / order confirmation page.
 * Reads the order from Redux (set by checkout). If there is no order, redirects home.
 */
export default function PaymentSuccess() {
  const order = useSelector(selectCurrentOrder);
  const location = useLocation();

  // Guard: only show when we have a real order in state.
  if (!order) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  const estimated = order.estimatedDelivery || getEstimatedDelivery();

  const handleDownload = () => {
    // Create a simple receipt as a downloadable text file (mock receipt).
    const lines = [
      'QUICKEEE - ORDER RECEIPT',
      '========================',
      'Order ID: ' + order.orderId,
      'Date: ' + formatDateTime(order.payment?.paidAt || order.createdAt),
      'Payment: ' + (order.payment?.label || order.payment?.method),
      'Status: ' + (order.payment?.status || 'success'),
      '',
      'Items:',
      ...order.items.map((it) => '- ' + it.name + ' (' + it.variant + ') x' + it.quantity + '  ' + formatPrice(it.price * it.quantity)),
      '',
      'Item total: ' + formatPrice(order.pricing?.itemTotal),
      'Product discount: -' + formatPrice(order.pricing?.productDiscount),
      'Coupon discount: -' + formatPrice(order.pricing?.couponDiscount),
      'Delivery fee: ' + formatPrice(order.pricing?.deliveryFee),
      'Total paid: ' + formatPrice(order.pricing?.totalAmount),
      '',
      'Delivery address:',
      String(order.address?.name || ''),
      String(order.address?.line1 || '') + (order.address?.line2 ? ', ' + order.address.line2 : ''),
      String(order.address?.city || '') + ', ' + String(order.address?.state || '') + ' - ' + String(order.address?.pincode || ''),
      '',
      'Estimated delivery: ' + estimated,
      '',
      'Thank you for shopping with Quickeee.',
      'This is a mock receipt for demonstration purposes.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = order.orderId + '-receipt.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const text = 'I just placed an order on Quickeee! Order ' + order.orderId + ' for ' + formatPrice(order.pricing?.totalAmount) + '.';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Quickeee Order', text });
      } catch {
        // user cancelled share - ignore
      }
    } else {
      await navigator.clipboard?.writeText(text);
      alert('Order details copied to clipboard.');
    }
  };

  return (
    <div className="container-page py-10 md:py-16 max-w-4xl">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success-soft text-success mb-6">
          <CheckCircle2 size={44} strokeWidth={1.8} />
        </div>
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-success mb-3">Order confirmed</p>
        <h1 className="font-display text-4xl md:text-5xl text-ink mb-3">Thank you for your order</h1>
        <p className="text-ink-muted max-w-md mx-auto">
          We've received your order and it's being prepared. A confirmation will be sent to your registered contact.
        </p>
      </div>

      <div className="bg-card border border-line rounded-xl overflow-hidden mb-6">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-px bg-line border-b border-line">
          <InfoCell icon={Package} label="Order ID" value={order.orderId} />
          <InfoCell icon={CreditCard} label="Amount paid" value={formatPrice(order.pricing?.totalAmount)} />
          <InfoCell icon={Calendar} label="Date & time" value={formatDateTime(order.payment?.paidAt || order.createdAt)} />
          <InfoCell icon={MapPin} label="Estimated delivery" value={estimated} />
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-ink">Order details</h2>
              <p className="text-sm text-ink-muted mt-0.5">Paid via {order.payment?.label || order.payment?.method}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success bg-success-soft px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-success" /> Payment successful
            </span>
          </div>

          <div className="divide-y divide-line">
            {order.items.map((item) => (
              <div key={item.productId + '-' + item.variant} className="py-4 flex gap-4">
                <div className="w-16 h-20 bg-surface-alt rounded-md overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{item.brand} · {item.variant}</p>
                  <p className="text-xs text-ink-muted mt-1">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium text-ink">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-line mt-2 pt-4 space-y-2 text-sm max-w-xs ml-auto">
            <div className="flex justify-between"><span className="text-ink-muted">Item total</span><span>{formatPrice(order.pricing?.itemTotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Discount</span><span className="text-success">- {formatPrice((order.pricing?.productDiscount || 0) + (order.pricing?.couponDiscount || 0))}</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Delivery</span><span>{order.pricing?.deliveryFee === 0 ? <span className="text-success">FREE</span> : formatPrice(order.pricing?.deliveryFee)}</span></div>
            <div className="flex justify-between font-semibold text-ink pt-2 border-t border-line"><span>Total paid</span><span>{formatPrice(order.pricing?.totalAmount)}</span></div>
          </div>
        </div>

        <div className="px-6 py-5 bg-surface border-t border-line">
          <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted mb-2">Delivering to</p>
          <p className="text-sm text-ink font-medium">{order.address?.name}</p>
          <p className="text-sm text-ink-muted">{order.address?.line1}{order.address?.line2 ? ', ' + order.address.line2 : ''}, {order.address?.city}, {order.address?.state} - {order.address?.pincode}</p>
          {order.deliverySlot && <p className="text-sm text-ink-muted mt-1">Slot: {order.deliverySlot}</p>}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link to="/"><Button size="lg">Continue shopping</Button></Link>
        <Button variant="secondary" size="lg" onClick={handleDownload} className="gap-2"><Download size={16} /> Download receipt</Button>
        <Button variant="ghost" size="lg" onClick={handleShare} className="gap-2"><Share2 size={16} /> Share</Button>
      </div>

      <p className="text-center text-[11px] text-ink-muted mt-8">This is a mock order confirmation. No real payment was processed.</p>
    </div>
  );
}

function InfoCell({ icon: Icon, label, value }) {
  return (
    <div className="bg-card p-5">
      <div className="flex items-center gap-2 text-ink-muted mb-2">
        <Icon size={15} />
        <span className="text-[11px] font-semibold tracking-wide uppercase">{label}</span>
      </div>
      <p className="text-sm font-medium text-ink break-words">{value}</p>
    </div>
  );
}
