import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

function fmt(n) {
  return new Intl.NumberFormat('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

const STATUS_BADGE = {
  draft: 'badge-draft', sent: 'badge-sent',
  paid: 'badge-paid', overdue: 'badge-overdue', cancelled: 'badge-cancelled',
};

export default function Dashboard() {
  const [invoices, setInvoices] = useState([]);
  const [settings, setSettings] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    api.getInvoices().then(setInvoices);
    api.getSettings().then(setSettings);
  }, []);

  const total   = invoices.reduce((s, i) => s + (i.total || 0), 0);
  const paid    = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.total || 0), 0);
  const pending = invoices.filter(i => ['sent','draft'].includes(i.status)).reduce((s, i) => s + (i.total || 0), 0);
  const overdue = invoices.filter(i => i.status === 'overdue').length;

  const recent = [...invoices].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,6);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome back — here's your billing overview</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/invoices/new')}>
          ✚ New Invoice
        </button>
      </div>
      <div className="page-body">
        <div className="stats-row">
          <div className="card stat-card">
            <div className="stat-label">Total Invoiced</div>
            <div className="stat-value"><span>CHF </span>{fmt(total)}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Collected</div>
            <div className="stat-value" style={{color:'var(--green)'}}><span>CHF </span>{fmt(paid)}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Outstanding</div>
            <div className="stat-value" style={{color:'var(--amber)'}}><span>CHF </span>{fmt(pending)}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Overdue</div>
            <div className="stat-value" style={{color: overdue>0?'var(--red)':'var(--ink)'}}>{overdue} <span>invoice{overdue!==1?'s':''}</span></div>
          </div>
        </div>

        <div className="card">
          <div style={{padding:'18px 20px', borderBottom:'1px solid var(--border)'}}>
            <div className="flex-between">
              <div style={{fontWeight:600, fontSize:15}}>Recent Invoices</div>
              <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/invoices')}>View all →</button>
            </div>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧾</div>
              <h3>No invoices yet</h3>
              <p style={{marginBottom:16}}>Create your first invoice to get started</p>
              <button className="btn btn-primary" onClick={()=>navigate('/invoices/new')}>Create Invoice</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Number</th><th>Client</th><th>Date</th><th>Due</th>
                  <th style={{textAlign:'right'}}>Amount</th><th>Status</th>
                </tr></thead>
                <tbody>
                  {recent.map(inv => (
                    <tr key={inv.id} onClick={()=>navigate(`/invoices/${inv.id}`)} style={{cursor:'pointer'}}>
                      <td><span className="fw-600">{inv.number}</span></td>
                      <td>{inv.clientName}</td>
                      <td className="text-muted text-sm">{inv.date ? new Date(inv.date).toLocaleDateString('fr-CH') : '—'}</td>
                      <td className="text-muted text-sm">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('fr-CH') : '—'}</td>
                      <td className="text-right fw-600">CHF {fmt(inv.total||0)}</td>
                      <td><span className={`badge ${STATUS_BADGE[inv.status]||'badge-draft'}`}>{inv.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
