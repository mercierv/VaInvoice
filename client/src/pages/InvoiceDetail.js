import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

function fmt(n) {
  return new Intl.NumberFormat('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);
}

const STATUS_BADGE = {
  draft: 'badge-draft', sent: 'badge-sent',
  paid: 'badge-paid', overdue: 'badge-overdue', cancelled: 'badge-cancelled',
};
const ALL_STATUSES = ['draft','sent','paid','overdue','cancelled'];

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    api.getInvoice(id).then(setInvoice);
    api.getSettings().then(setSettings);
  }, [id]);

  const handleStatus = async (status) => {
    const updated = await api.updateInvoice(id, { status });
    setInvoice(updated);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this invoice permanently?')) return;
    await api.deleteInvoice(id);
    navigate('/invoices');
  };

  if (!invoice) return <div className="page-body" style={{padding:40, color:'var(--ink-soft)'}}>Loading…</div>;

  return (
    <>
      <div className="page-header no-print">
        <div>
          <h2>{invoice.number}</h2>
          <p>
            <span className={`badge ${STATUS_BADGE[invoice.status]||'badge-draft'}`}>{invoice.status}</span>
            {' '}· Created {new Date(invoice.createdAt).toLocaleDateString('fr-CH')}
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="btn btn-secondary"
            value={invoice.status}
            onChange={e => handleStatus(e.target.value)}
            style={{fontFamily:'var(--font)', cursor:'pointer'}}
          >
            {ALL_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={() => navigate(`/invoices/${id}/edit`)}>✏️ Edit</button>
          <button className="btn btn-secondary" onClick={() => window.print()}>🖨️ Print / PDF</button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑️ Delete</button>
        </div>
      </div>

      <div className="page-body">
        {/* Printable invoice */}
        <div className="card" style={{maxWidth:800, margin:'0 auto', padding:'48px 52px'}}>
          {/* Header */}
          <div className="flex-between" style={{marginBottom:40}}>
            <div>
              <div style={{fontFamily:'var(--font-disp)', fontSize:28, color:'var(--ink)', marginBottom:8}}>
                {settings.companyName}
              </div>
              <div style={{fontSize:13, color:'var(--ink-soft)', lineHeight:1.8, whiteSpace:'pre-line'}}>
                {settings.companyAddress}{'\n'}
                {settings.companyEmail}{'\n'}
                {settings.companyPhone}
              </div>
              {settings.vatNumber && (
                <div style={{fontSize:12, color:'var(--ink-soft)', marginTop:4}}>VAT: {settings.vatNumber}</div>
              )}
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:32, fontFamily:'var(--font-disp)', color:'var(--accent)', marginBottom:8}}>INVOICE</div>
              <div style={{fontWeight:700, fontSize:16, color:'var(--ink)'}}>{invoice.number}</div>
              <div style={{fontSize:13, color:'var(--ink-soft)', marginTop:8, lineHeight:1.8}}>
                Date: {invoice.date ? new Date(invoice.date).toLocaleDateString('fr-CH') : '—'}<br/>
                Due: {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('fr-CH') : '—'}
              </div>
            </div>
          </div>

          {/* Bill to */}
          <div style={{background:'var(--surface)', borderRadius:8, padding:'16px 20px', marginBottom:32}}>
            <div style={{fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'.8px', color:'var(--ink-soft)', marginBottom:8}}>Bill To</div>
            <div style={{fontWeight:600, fontSize:15}}>{invoice.clientName}</div>
            {invoice.clientEmail && <div style={{fontSize:13, color:'var(--ink-mid)'}}>{invoice.clientEmail}</div>}
            {invoice.clientAddress && <div style={{fontSize:13, color:'var(--ink-mid)', whiteSpace:'pre-line', marginTop:4}}>{invoice.clientAddress}</div>}
            {invoice.clientVat && <div style={{fontSize:12, color:'var(--ink-soft)', marginTop:4}}>VAT: {invoice.clientVat}</div>}
          </div>

          {/* Line items */}
          <table style={{width:'100%', borderCollapse:'collapse', marginBottom:24}}>
            <thead>
              <tr style={{borderBottom:'2px solid var(--ink)'}}>
                <th style={{textAlign:'left', padding:'8px 0', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color:'var(--ink-soft)'}}>Description</th>
                <th style={{textAlign:'left', padding:'8px 0', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color:'var(--ink-soft)'}}>Category</th>
                <th style={{textAlign:'right', padding:'8px 0', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color:'var(--ink-soft)'}}>Qty</th>
                <th style={{textAlign:'right', padding:'8px 0', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color:'var(--ink-soft)'}}>Unit Price</th>
                <th style={{textAlign:'right', padding:'8px 0', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color:'var(--ink-soft)'}}>Total</th>
              </tr>
            </thead>
            <tbody>
              {(invoice.lines || []).map((line, i) => (
                <tr key={i} style={{borderBottom:'1px solid var(--border)'}}>
                  <td style={{padding:'12px 0', fontSize:14}}>{line.description || '—'}</td>
                  <td style={{padding:'12px 0', fontSize:13, color:'var(--ink-soft)'}}>{line.category || '—'}</td>
                  <td style={{padding:'12px 0', textAlign:'right', fontSize:14}}>{line.quantity}</td>
                  <td style={{padding:'12px 0', textAlign:'right', fontSize:14}}>CHF {fmt(line.unitPrice)}</td>
                  <td style={{padding:'12px 0', textAlign:'right', fontSize:14, fontWeight:500}}>CHF {fmt((parseFloat(line.quantity)||0)*(parseFloat(line.unitPrice)||0))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{display:'flex', justifyContent:'flex-end'}}>
            <div style={{width:260}}>
              <div className="flex-between" style={{padding:'7px 0', fontSize:14}}>
                <span style={{color:'var(--ink-soft)'}}>Subtotal</span>
                <span>CHF {fmt(invoice.subtotal)}</span>
              </div>
              <div className="flex-between" style={{padding:'7px 0', fontSize:14}}>
                <span style={{color:'var(--ink-soft)'}}>VAT ({invoice.vatRate}%)</span>
                <span>CHF {fmt(invoice.vatAmount)}</span>
              </div>
              <div className="flex-between" style={{padding:'12px 0', borderTop:'2px solid var(--ink)', marginTop:4}}>
                <span style={{fontWeight:700, fontSize:15}}>Total</span>
                <span style={{fontWeight:700, fontSize:18}}>CHF {fmt(invoice.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div style={{marginTop:36, paddingTop:24, borderTop:'1px solid var(--border)'}}>
              <div style={{fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'.8px', color:'var(--ink-soft)', marginBottom:8}}>Notes</div>
              <div style={{fontSize:13, color:'var(--ink-mid)', whiteSpace:'pre-line', lineHeight:1.8}}>{invoice.notes}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
