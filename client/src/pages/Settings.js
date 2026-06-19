import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Settings() {
  const [form, setForm] = useState({
    companyName: '', companyAddress: '', companyEmail: '',
    companyPhone: '', vatNumber: '', defaultPaymentTerms: 30,
    invoicePrefix: 'INV', currency: 'CHF',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => { api.getSettings().then(setForm); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    await api.updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Company Info</h2>
          <p>Your details appear on every invoice you generate</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="page-body">
        <div style={{ maxWidth: 680 }}>

          <div className="card" style={{ padding: 26, marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 18 }}>Company Details</div>
            <div className="form-row form-row-2">
              <div className="form-group">
                <label>Company Name</label>
                <input value={form.companyName} onChange={e => set('companyName', e.target.value)} placeholder="Your Company SA" />
              </div>
              <div className="form-group">
                <label>VAT Number</label>
                <input value={form.vatNumber} onChange={e => set('vatNumber', e.target.value)} placeholder="CHE-000.000.000 MWST" />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea
                value={form.companyAddress}
                onChange={e => set('companyAddress', e.target.value)}
                placeholder={"Rue de la Gare 1\n1630 Bulle, Switzerland"}
              />
            </div>
            <div className="form-row form-row-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Email</label>
                <input type="email" value={form.companyEmail} onChange={e => set('companyEmail', e.target.value)} placeholder="contact@yourcompany.ch" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Phone</label>
                <input value={form.companyPhone} onChange={e => set('companyPhone', e.target.value)} placeholder="+41 26 000 00 00" />
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 26 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 18 }}>Invoice Settings</div>
            <div className="form-row form-row-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Invoice Prefix</label>
                <input value={form.invoicePrefix} onChange={e => set('invoicePrefix', e.target.value)} placeholder="INV" />
                <div className="text-muted text-sm" style={{ marginTop: 5 }}>e.g. INV → INV-2025-0001</div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Payment Terms (days)</label>
                <input type="number" min="1" value={form.defaultPaymentTerms} onChange={e => set('defaultPaymentTerms', parseInt(e.target.value))} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Currency</label>
                <select value={form.currency} onChange={e => set('currency', e.target.value)}>
                  <option value="CHF">CHF — Swiss Franc</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
