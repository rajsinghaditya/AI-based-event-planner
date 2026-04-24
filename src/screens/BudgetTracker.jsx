import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';

export default function BudgetTracker({ db }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { budget, setBudget, vendors } = db;
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    ItemName: '', Category: 'Venue', AllocatedAmount: '', SpentAmount: '', PaymentStatus: 'Unpaid', PaymentDate: '', Vendor: '', Notes: ''
  });

  const eventBudget = budget.filter(b => b.eventId === id);
  const totalAllocated = eventBudget.reduce((acc, curr) => acc + Number(curr.AllocatedAmount || 0), 0);
  const totalSpent = eventBudget.reduce((acc, curr) => acc + Number(curr.SpentAmount || 0), 0);
  const remaining = totalAllocated - totalSpent;

  const categories = ['Venue', 'Catering', 'AV/Tech', 'Marketing', 'Logistics', 'Contingency', 'Decor', 'Other'];
  
  const handleUpdateItem = (itemId, field, value) => {
    const updated = budget.map(b => b.id === itemId ? { ...b, [field]: value } : b);
    setBudget(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newItem = {
      ...formData,
      id: 'b_' + Date.now().toString(36),
      eventId: id,
      AllocatedAmount: Number(formData.AllocatedAmount || 0),
      SpentAmount: Number(formData.SpentAmount || 0)
    };
    setBudget([...budget, newItem]);
    setShowForm(false);
    setFormData({ ItemName: '', Category: 'Venue', AllocatedAmount: '', SpentAmount: '', PaymentStatus: 'Unpaid', PaymentDate: '', Vendor: '', Notes: '' });
  };

  // Group by category to show progress
  const grouped = categories.reduce((acc, cat) => {
    const items = eventBudget.filter(b => b.Category === cat);
    if(items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <>
      <div className="top-header flat">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--white)', marginRight: '12px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1>Budget Tracker</h1>
      </div>

      <div className="screen-container">
        {/* Stat Tiles */}
        <div className="grid-3" style={{ marginBottom: '24px' }}>
          <div className="stat-card" style={{ padding: '12px 8px', background: 'var(--primary-navy)', color: 'var(--white)' }}>
            <h3 style={{ color: 'var(--white)', fontSize: '16px' }}>₹{totalAllocated.toLocaleString()}</h3>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px' }}>Allocated</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px', background: 'rgba(224,92,106,0.1)' }}>
            <h3 style={{ color: 'var(--danger-red)', fontSize: '16px' }}>₹{totalSpent.toLocaleString()}</h3>
            <span style={{ fontSize: '10px' }}>Spent</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px', background: 'rgba(78,202,136,0.1)' }}>
            <h3 style={{ color: 'var(--success-green)', fontSize: '16px' }}>₹{remaining.toLocaleString()}</h3>
            <span style={{ fontSize: '10px' }}>Remaining</span>
          </div>
        </div>

        {/* Categories list */}
        {Object.keys(grouped).map(cat => {
          const catItems = grouped[cat];
          const catAllocated = catItems.reduce((acc, curr) => acc + Number(curr.AllocatedAmount), 0);
          const catSpent = catItems.reduce((acc, curr) => acc + Number(curr.SpentAmount), 0);
          const percent = catAllocated > 0 ? Math.min(100, Math.round((catSpent / catAllocated) * 100)) : 0;
          const overBudget = catSpent > catAllocated;

          return (
            <div key={cat} className="card" style={{ marginBottom: '16px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600 }}>{cat}</h3>
                <span style={{ fontSize: '12px', fontWeight: 600, color: overBudget ? 'var(--danger-red)' : 'var(--dark-text)' }}>
                  ₹{catSpent.toLocaleString()} / ₹{catAllocated.toLocaleString()}
                </span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ width: `${percent}%`, height: '100%', background: overBudget ? 'var(--danger-red)' : 'var(--success-green)' }}></div>
              </div>

              {catItems.map(item => (
                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px', marginBottom: '8px', background: 'var(--bg-color)', padding: '8px', borderRadius: '8px' }}>
                  <input 
                    type="text" 
                    value={item.ItemName} 
                    onChange={(e) => handleUpdateItem(item.id, 'ItemName', e.target.value)}
                    style={{ border: 'none', background: 'transparent', fontWeight: 600, fontSize: '12px', color: 'var(--dark-text)', width:'100%' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--light-text)', marginRight: '2px' }}>Alloc</span>
                    <input 
                      type="number" 
                      value={item.AllocatedAmount} 
                      onChange={(e) => handleUpdateItem(item.id, 'AllocatedAmount', e.target.value)}
                      style={{ border: 'none', background: 'transparent', fontSize: '12px', width: '100%', borderBottom: '1px dotted var(--border-color)' }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--light-text)', marginRight: '2px' }}>Spent</span>
                    <input 
                      type="number" 
                      value={item.SpentAmount} 
                      onChange={(e) => handleUpdateItem(item.id, 'SpentAmount', e.target.value)}
                      style={{ border: 'none', background: 'transparent', fontSize: '12px', width: '100%', borderBottom: '1px dotted var(--border-color)', color: Number(item.SpentAmount) > Number(item.AllocatedAmount) ? 'var(--danger-red)' : 'var(--dark-text)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )
        })}
        
        {eventBudget.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--light-text)', marginTop: '40px' }}>No expenses logged yet.</p>
        )}
      </div>

      {showForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Log Expense</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Item Name *</label>
                <input required type="text" className="form-control" value={formData.ItemName} onChange={(e) => setFormData({...formData, ItemName: e.target.value})} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={formData.Category} onChange={(e) => setFormData({...formData, Category: e.target.value})}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Vendor (Optional)</label>
                  <select className="form-control" value={formData.Vendor} onChange={(e) => setFormData({...formData, Vendor: e.target.value})}>
                    <option value="">None</option>
                    {vendors.filter(v => v.eventId === id || v.Status === 'Selected').map(v => <option key={v.id} value={v.id}>{v.VendorName}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Allocated (₹) *</label>
                  <input required type="number" className="form-control" value={formData.AllocatedAmount} onChange={(e) => setFormData({...formData, AllocatedAmount: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Spent (₹)</label>
                  <input type="number" className="form-control" value={formData.SpentAmount} onChange={(e) => setFormData({...formData, SpentAmount: e.target.value})} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Payment Status</label>
                  <select className="form-control" value={formData.PaymentStatus} onChange={(e) => setFormData({...formData, PaymentStatus: e.target.value})}>
                    {['Unpaid', 'Advance Paid', 'Partially Paid', 'Fully Paid'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Date</label>
                  <input type="date" className="form-control" value={formData.PaymentDate} onChange={(e) => setFormData({...formData, PaymentDate: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <button className="fab" onClick={() => setShowForm(true)} style={{ bottom: '90px' }}>
        <Plus size={28} />
      </button>
    </>
  );
}
