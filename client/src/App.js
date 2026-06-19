import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import InvoiceForm from './pages/InvoiceForm';
import InvoiceDetail from './pages/InvoiceDetail';
import Admin from './pages/Admin';
import Settings from './pages/Settings';

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Invoice<span>.</span></h1>
        <p>Invoice Manager</p>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-label">Main</div>
          <NavLink to="/" end className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span className="nav-icon">📊</span> Dashboard
          </NavLink>
          <NavLink to="/invoices" className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span className="nav-icon">🧾</span> Invoices
          </NavLink>
          <NavLink to="/invoices/new" className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span className="nav-icon">✚</span> New Invoice
          </NavLink>
        </div>
        <div className="nav-section">
          <div className="nav-section-label">Administration</div>
          <NavLink to="/admin" className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span className="nav-icon">⚙️</span> Categories
          </NavLink>
          <NavLink to="/settings" className={({isActive})=>`nav-link${isActive?' active':''}`}>
            <span className="nav-icon">🏢</span> Company Info
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/new" element={<InvoiceForm />} />
            <Route path="/invoices/:id/edit" element={<InvoiceForm />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
