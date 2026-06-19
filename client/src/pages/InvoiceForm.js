import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

const emptyLine = () => ({ id: Date.now(), description: '', category: '', quantity: 1, unitPrice: 0 });

function fmt(n) {
  return new Intl.NumberFormat('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);
}

export default function InvoiceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    clientName: '', clientEmail: '', clientAddress: '', clientVat: '',
    date: today, dueDate: '', notes: '', vatRate: 8.1,
    lines: [emptyLine()],
  });

  useEffect(() => {
    api.getCategories().then(setCategories);
    api.getSettings().then(s => {
      setSettings(s);
      const due = new Date();
      due.setDate(due.getDate() + (s.defaultPaymentTerms || 30));
      setForm(f => ({ ...f, dueDate: due.toISOString().split('T')[0] }));
    });
    if (isEdit) {
      api.getInvoice(id).then(inv => setForm({
        clientName: inv.clientName || '', clientEmail: inv.clientEmail || '',
        clientAddress: inv.clientAddress || '', clientVat: inv.clientVat || '',
        date: inv.date || today, dueDate: inv.dueDate || '',
        notes: inv.notes || '', vatRate: inv.vatRate ?? 8.1,
        lines: inv.lines?.length ? inv.lines : [emptyLine()],
      }));
    }
  }, [id]);

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const setLine = (idx, key, val) => {
    setForm(f => {
      const lines = [...f.lines];
      lines[idx] = { ...lines[idx], [key]: val };
      return { ...f, lines };
    });
  };

  const addLine = () => setForm(f => ({ ...f, lines: [...f.lines, emptyLine()] }));
  const removeLine = idx => setForm(f => ({ ...f, lines: f.lines.filter((_, i) => i !== idx) }));

  const subtotal = form.lines.reduce((s, l) => s + (parseFloat(l.quantity)||0) * (parseFloat(l.unitPrice)||0), 0);
  const vatAmt   = subtotal * ((parseFloat(form.vatRate)||0) / 100);
  const total    = subtotal + vatAmt;

  const handleSave = async (status = 'draft') => {
    if (!form.clientName.trim()) { alert('Client name is required'); return; }
    setSaving(true);
    const payload = { ...form, subtotal, vatAmount: vatAmt, total, status };
    try {
      if (isEdit) { await api.updateInvoice(id, payload); navigate(`/invoices/${id}`); }
      else { const inv = await api.createInvoice(payload); navigate(`/invoices/${inv.id}`); }
    } finally { setSaving(false); }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2>{isEdit ? 'Edit Invoice' : 'New Invoice'}</h2>
          <p>{isEdit ? `Editing invoice details` : 'Fill in the details below'}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn btn-secondary" onClick={() => handleSave('draft')} disabled={saving}>Save as Draft</button>
          <button className="btn btn-primary" onClick={() => handleSave('sent')} disabled={saving}>Save &amp; Mark Sent</button>
        </div>
      </div>

      <div className="page-body">
        <div style={{display:'grid', gridTemplateColumns:'1fr 340px', gap:20, alignItems:'start'}}>
          {/* Left column */}
          <div style={{display:'flex', flexDirection:'column', gap:20}}>

            {/* Client */}
            <div className="card" style={{padding:22}}>
              <div style={{fontWeight:600, marginBottom:16, fontSize:15}}>Client Information</div>
              <div className="form-row form-row-2">
                <div className="form-group">
                  <label>Client Name *</label>
                  <input value={form.clientName} onChange={e=>setField('clientName',e.target.value)} placeholder="Acme Corp" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.clientEmail} onChange={e=>setField('clientEmail',e.target.value)} placeholder="billing@client.com" />
                </div>
              </div>
              <div className="form-row form-row-2">
                <div className="form-group">
                  <label>Address</label>
                  <textarea value={form.clientAddress} onChange={e=>setField('clientAddress',e.target.value)} placeholder="Street, City, Country" style={{minHeight:64}} />
                </div>
                <div className="form-group">
                  <label>VAT Number</label>
                  <input value={form.clientVat} onChange={e=>setField('clientVat',e.target.value)} placeholder="CHE-000.000.000 MWST" />
                </div>
              </div>
            </div>

            {/* Line items */}
            <div className="card" style={{padding:22}}>
              <div style={{fontWeight:600, marginBottom:16, fontSize:15}}>Line Items</div>
              <table className="line-items-table">
                <thead><tr>
                  <th style={{width:'36%'}}>Description</th>
                  <th style={{width:'18%'}}>Category</th>
                  <th style={{width:'10%'}}>Qty</th>
                  <th style={{width:'15%'}}>Unit Price</th>
                  <th style={{width:'14%', textAlign:'right'}}>Total</th>
                  <th style={{width:'7%'}}></th>
                </tr></thead>
                <tbody>
                  {form.lines.map((line, idx) => (
                    <tr key={line.id}>
                      <td><input value={line.description} onChange={e=>setLine(idx,'description',e.target.value)} placeholder="Service description..." /></td>
                      <td>
                        <select value={line.category} onChange={e=>setLine(idx,'category',e.target.value)}>
                          <option value="">—</option>
                          {categories.map(c=><option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                      </td>
                      <td><input type="number" min="0" step="0.5" value={line.quantity} onChange={e=>setLine(idx,'quantity',e.target.value)} /></td>
                      <td><input type="number" min="0" step="0.01" value={line.unitPrice} onChange={e=>setLine(idx,'unitPrice',e.target.value)} /></td>
                      <td style={{textAlign:'right', paddingTop:14, fontWeight:500}}>
                        {fmt((parseFloat(line.quantity)||0)*(parseFloat(line.unitPrice)||0))}
                      </td>
                      <td>
                        {form.lines.length > 1 && (
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={()=>removeLine(idx)} title="Remove">✕</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{marginTop:12}}>
                <button className="btn btn-secondary btn-sm" onClick={addLine}>+ Add Line</button>
              </div>
            </div>

            {/* Notes */}
            <div className="card" style={{padding:22}}>
              <div className="form-group" style={{marginBottom:0}}>
                <label>Notes / Payment Terms</label>
                <textarea value={form.notes} onChange={e=>setField('notes',e.target.value)}
                  placeholder="Payment terms, bank details, or any other information for the client..." />
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={{display:'flex', flexDirection:'column', gap:16}}>
            <div className="card" style={{padding:20}}>
              <div style={{fontWeight:600, marginBottom:14, fontSize:15}}>Invoice Details</div>
              <div className="form-group">
                <label>Invoice Date</label>
                <input type="date" value={form.date} onChange={e=>setField('date',e.target.value)} />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e=>setField('dueDate',e.target.value)} />
              </div>
              <div className="form-group" style={{marginBottom:0}}>
                <label>VAT Rate (%)</label>
                <input type="number" min="0" step="0.1" value={form.vatRate} onChange={e=>setField('vatRate',e.target.value)} />
              </div>
            </div>

            <div className="card" style={{padding:20}}>
              <div style={{fontWeight:600, marginBottom:14, fontSize:15}}>Summary</div>
              <div style={{display:'flex', flexDirection:'column', gap:8}}>
                <div className="flex-between text-sm">
                  <span className="text-muted">Subtotal</span>
                  <span>CHF {fmt(subtotal)}</span>
                </div>
                <div className="flex-between text-sm">
                  <span className="text-muted">VAT ({form.vatRate}%)</span>
                  <span>CHF {fmt(vatAmt)}</span>
                </div>
                <div style={{borderTop:'2px solid var(--border)', paddingTop:10, marginTop:4}} className="flex-between">
                  <span className="fw-600">Total</span>
                  <span className="fw-600" style={{fontSize:18}}>CHF {fmt(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
