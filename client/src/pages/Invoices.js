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

const ALL_STATUSES = ['draft','sent','paid','overdue','cancelled'];

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const load = () => api.getInvoices().then(setInvoices);
  useEffect(() => { load(); }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this invoice?')) return;
    await api.deleteInvoice(id);
    load();
  };

  const handleStatus = async (e, id, status) => {
    e.stopPropagation();
    await api.updateInvoice(id, { status });
    load();
  };

  const filtered = invoices
    .filter(i => filter === 'all' || i.status === filter)
    .filter(i => !search || [i.number, i.clientName, i.clientEmail].join(' ').toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt));

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Invoices</h2>
          <p>{invoices.length} invoice{invoices.length!==1?'s':''} total</p>
        </div>
        <button className="btn btn-primary" onClick={()=>navigate('/invoices/new')}>✚ New Invoice</button>
      </div>
      <div className="page-body">
        {/* Filters */}
        <div className="flex gap-3" style={{marginBottom:20, flexWrap:'wrap'}}>
          <input
            style={{maxWidth:260}}
            placeholder="Search by number, client..."
            value={search}
            onChange={e=>setSearch(e.target.value)}
          />
          <div className="flex gap-2" style={{flexWrap:'wrap'}}>
            {['all',...ALL_STATUSES].map(s => (
              <button
                key={s}
                className={`btn btn-sm ${filter===s ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(s)}
                style={{textTransform:'capitalize'}}
              >{s}</button>
            ))}
          </div>
        </div>

        <div className="card">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No invoices found</h3>
              <p>{search || filter !== 'all' ? 'Try changing your filters' : 'Create your first invoice'}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Number</th><th>Client</th><th>Date</th><th>Due Date</th>
                  <th style={{textAlign:'right'}}>Amount</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.map(inv => (
                    <tr key={inv.id} onClick={()=>navigate(`/invoices/${inv.id}`)} style={{cursor:'pointer'}}>
                      <td><span className="fw-600">{inv.number}</span></td>
                      <td>
                        <div className="fw-600">{inv.clientName}</div>
                        {inv.clientEmail && <div className="text-muted text-sm">{inv.clientEmail}</div>}
                      </td>
                      <td className="text-sm text-muted">{inv.date ? new Date(inv.date).toLocaleDateString('fr-CH') : '—'}</td>
                      <td className="text-sm text-muted">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('fr-CH') : '—'}</td>
                      <td className="text-right fw-600">CHF {fmt(inv.total||0)}</td>
                      <td>
                        <select
                          className={`badge ${STATUS_BADGE[inv.status]||'badge-draft'}`}
                          style={{border:'none',cursor:'pointer',fontWeight:600,fontSize:11.5,padding:'3px 9px'}}
                          value={inv.status}
                          onChange={e=>handleStatus(e,inv.id,e.target.value)}
                          onClick={e=>e.stopPropagation()}
                        >
                          {ALL_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td onClick={e=>e.stopPropagation()}>
                        <div className="flex gap-2">
                          <button className="btn btn-ghost btn-icon btn-sm" title="Edit"
                            onClick={()=>navigate(`/invoices/${inv.id}/edit`)}>✏️</button>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Delete"
                            onClick={e=>handleDelete(e,inv.id)}>🗑️</button>
                        </div>
                      </td>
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
