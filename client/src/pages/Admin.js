import React, { useEffect, useState } from 'react';
import { api } from '../api';

function Modal({ cat, onSave, onClose }) {
  const [form, setForm] = useState({ name: cat?.name || '', description: cat?.description || '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) { alert('Category name is required'); return; }
    if (cat?.id) await api.updateCategory(cat.id, form);
    else await api.createCategory(form);
    onSave();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{cat?.id ? 'Edit Category' : 'New Category'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Category Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Web Development" autoFocus />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="What does this category cover?" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {cat?.id ? 'Save Changes' : 'Create Category'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null); // null | {} | {id,name,description}

  const load = () => api.getCategories().then(setCategories);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? It will no longer appear in new invoices.')) return;
    await api.deleteCategory(id);
    load();
  };

  const handleSave = () => { setModal(null); load(); };

  return (
    <>
      {modal !== null && <Modal cat={modal} onSave={handleSave} onClose={() => setModal(null)} />}

      <div className="page-header">
        <div>
          <h2>Categories</h2>
          <p>Manage the service categories used in your invoices</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}>✚ New Category</button>
      </div>

      <div className="page-body">
        <div className="card">
          {categories.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏷️</div>
              <h3>No categories yet</h3>
              <p style={{ marginBottom: 16 }}>Add categories to organise your invoice line items</p>
              <button className="btn btn-primary" onClick={() => setModal({})}>Create Category</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Description</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, i) => (
                    <tr key={cat.id}>
                      <td className="text-muted text-sm">{i + 1}</td>
                      <td>
                        <div className="fw-600">{cat.name}</div>
                      </td>
                      <td className="text-muted text-sm">{cat.description || '—'}</td>
                      <td>
                        <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => setModal(cat)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cat.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: 20, padding: 20 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>💡 About Categories</div>
          <p className="text-muted text-sm" style={{ lineHeight: 1.8 }}>
            Categories help you organise invoice line items (e.g. "Web Development", "Consulting", "Design").
            They appear as a dropdown when adding lines to an invoice. Deleting a category won't affect existing invoices.
          </p>
        </div>
      </div>
    </>
  );
}
