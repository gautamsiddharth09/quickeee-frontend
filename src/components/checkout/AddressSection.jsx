import { MapPin, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import { addAddress, updateAddress, selectAddress } from '../../features/checkout/checkoutSlice';

const emptyAddress = { name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', type: 'Home' };

/**
 * Delivery address section for checkout.
 * Supports selecting, editing, and adding a mock saved address with validation.
 */
export default function AddressSection({ address, addresses }) {
  const dispatch = useDispatch();
  const [showPicker, setShowPicker] = useState(false);
  const [editing, setEditing] = useState(null); // 'new' or address id
  const [form, setForm] = useState(emptyAddress);
  const [errors, setErrors] = useState({});

  const openNew = () => { setForm(emptyAddress); setErrors({}); setEditing('new'); };
  const openEdit = (addr) => { setForm({ ...addr }); setErrors({}); setEditing(addr.id); };

  const validate = (a) => {
    const e = {};
    if (!a.name.trim()) e.name = 'Name is required.';
    if (!/^[6-9]\d{9}$/.test(a.phone.trim())) e.phone = 'Enter a valid 10-digit mobile number.';
    if (!a.line1.trim()) e.line1 = 'Address line 1 is required.';
    if (!a.city.trim()) e.city = 'City is required.';
    if (!a.state.trim()) e.state = 'State is required.';
    if (!/^\d{6}$/.test(a.pincode.trim())) e.pincode = 'Enter a valid 6-digit pincode.';
    return e;
  };

  const save = (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    if (editing === 'new') {
      dispatch(addAddress({ ...form, id: 'addr-' + Date.now() }));
      toast.success('Address added');
    } else {
      dispatch(updateAddress({ ...form }));
      toast.success('Address updated');
    }
    setEditing(null);
  };

  return (
    <section className="bg-card border border-line rounded-xl p-5 md:p-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-alt flex items-center justify-center text-ink"><MapPin size={18} /></div>
          <div>
            <h2 className="text-base font-semibold text-ink">Delivery address</h2>
            <p className="text-xs text-ink-muted">Where should we deliver your order?</p>
          </div>
        </div>
        <button onClick={() => setShowPicker((v) => !v)} className="text-sm font-medium text-accent hover:underline">Change</button>
      </div>

      <div className="border border-line rounded-lg p-4 bg-surface">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">{address.name} <span className="ml-2 text-[10px] font-semibold tracking-wide uppercase bg-surface-alt border border-line px-2 py-0.5 rounded text-ink-muted">{address.type}</span></p>
            <p className="text-sm text-ink-muted mt-1 leading-relaxed">{address.line1}{address.line2 ? ', ' + address.line2 : ''}</p>
            <p className="text-sm text-ink-muted">{address.city}, {address.state} - {address.pincode}</p>
            <p className="text-sm text-ink-muted mt-1">Mobile: {address.phone}</p>
          </div>
          <button onClick={() => openEdit(address)} className="p-2 text-ink-muted hover:text-ink" aria-label="Edit address"><Pencil size={16} /></button>
        </div>
      </div>

      {showPicker && (
        <div className="mt-4 space-y-3">
          {addresses.map((a) => (
            <label key={a.id} className={'flex items-start gap-3 border rounded-lg p-3 cursor-pointer ' + (a.id === address.id ? 'border-ink bg-surface' : 'border-line')}>
              <input type="radio" name="address" checked={a.id === address.id} onChange={() => { dispatch(selectAddress(a.id)); setShowPicker(false); }} className="mt-1" />
              <div className="flex-1">
                <p className="text-sm font-medium text-ink">{a.name} <span className="text-ink-muted font-normal">({a.type})</span></p>
                <p className="text-xs text-ink-muted mt-0.5">{a.line1}, {a.city} - {a.pincode}</p>
              </div>
              <button type="button" onClick={(e) => { e.preventDefault(); openEdit(a); }} className="text-xs text-accent hover:underline">Edit</button>
            </label>
          ))}
          <button onClick={openNew} className="inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-accent">
            <Plus size={16} /> Add new address
          </button>
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="mt-5 border-t border-line pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={errors.name} />
          <Field label="Mobile number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v.replace(/\D/g, '').slice(0, 10) })} error={errors.phone} placeholder="10-digit number" />
          <div className="sm:col-span-2"><Field label="Address line 1" value={form.line1} onChange={(v) => setForm({ ...form, line1: v })} error={errors.line1} placeholder="House no., building, street" /></div>
          <div className="sm:col-span-2"><Field label="Address line 2 (optional)" value={form.line2} onChange={(v) => setForm({ ...form, line2: v })} placeholder="Area, landmark" /></div>
          <Field label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} error={errors.city} />
          <Field label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} error={errors.state} />
          <Field label="Pincode" value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v.replace(/\D/g, '').slice(0, 6) })} error={errors.pincode} />
          <label className="block">
            <span className="block text-sm font-medium text-ink mb-1.5">Address type</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-3 border border-line rounded-md text-sm bg-white">
              <option>Home</option><option>Work</option><option>Other</option>
            </select>
          </label>
          <div className="sm:col-span-2 flex gap-3 pt-2">
            <Button type="submit">Save address</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      )}
    </section>
  );
}

function Field({ label, value, onChange, error, placeholder, type = 'text' }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className={'w-full px-3 py-3 border rounded-md text-sm bg-white ' + (error ? 'border-danger' : 'border-line')} />
      {error && <p className="text-xs text-danger mt-1.5">{error}</p>}
    </label>
  );
}
