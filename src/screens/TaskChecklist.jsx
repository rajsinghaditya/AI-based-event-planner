import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Clock, List as ListIcon, Calendar as CalIcon } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

export default function TaskChecklist({ db }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, setTasks, user } = db;
  
  const [view, setView] = useState('list'); // 'list' or 'timeline'
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    TaskName: '', Category: 'General', AssignedTo: '', DueDate: '', Status: 'Pending', Priority: 'Medium', Notes: ''
  });

  const categories = ['All', 'Venue', 'Logistics', 'Invites', 'Catering', 'AV', 'Marketing', 'General'];
  
  const eventTasks = tasks.filter(t => t.eventId === id);
  const filteredTasks = eventTasks.filter(t => filter === 'All' || t.Category === filter)
    .sort((a,b) => new Date(a.DueDate) - new Date(b.DueDate));

  const total = eventTasks.length;
  const done = eventTasks.filter(t => t.Status === 'Done').length;
  const pending = total - done;

  const toggleStatus = (taskId, current) => {
    const updated = tasks.map(t => t.id === taskId ? { ...t, Status: current === 'Done' ? 'Pending' : 'Done' } : t);
    setTasks(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newTask = {
      ...formData,
      id: 't_' + Date.now().toString(36),
      eventId: id
    };
    setTasks([...tasks, newTask]);
    setShowForm(false);
    setFormData({ TaskName: '', Category: 'General', AssignedTo: '', DueDate: '', Status: 'Pending', Priority: 'Medium', Notes: '' });
  };

  const getStatusColor = (t) => {
    if (t.Status === 'Done') return 'green';
    const daysLeft = differenceInDays(new Date(t.DueDate), new Date());
    if (daysLeft < 0) return 'red';
    return 'yellow';
  };

  return (
    <>
      <div className="top-header flat">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--white)', marginRight: '12px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1>Tasks & Timeline</h1>
      </div>

      <div className="screen-container">
        {/* Stat Pills */}
        <div className="grid-3" style={{ marginBottom: '16px' }}>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--primary-navy)' }}>{total}</h3>
            <span>Total</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--success-green)' }}>{done}</h3>
            <span>Done</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--warning-yellow)' }}>{pending}</h3>
            <span>Pending</span>
          </div>
        </div>

        {/* View Toggle & Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', overflowX: 'auto', paddingBottom: '8px', gap: '8px', flex: 1, marginRight: '12px' }} className="hide-scrollbar">
            {categories.map(c => (
              <button 
                key={c} 
                onClick={() => setFilter(c)}
                className={`badge ${filter === c ? 'badge-navy' : 'badge-grey'}`}
                style={{ whiteSpace: 'nowrap', border: 'none' }}
              >
                {c}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '4px', background: 'var(--white)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <button onClick={() => setView('list')} style={{ padding: '4px 8px', borderRadius: '4px', background: view === 'list' ? 'var(--primary-navy)' : 'transparent', color: view === 'list' ? 'var(--white)' : 'var(--light-text)' }}>
              <ListIcon size={16} />
            </button>
            <button onClick={() => setView('timeline')} style={{ padding: '4px 8px', borderRadius: '4px', background: view === 'timeline' ? 'var(--primary-navy)' : 'transparent', color: view === 'timeline' ? 'var(--white)' : 'var(--light-text)' }}>
              <CalIcon size={16} />
            </button>
          </div>
        </div>

        {/* Tasks List */}
        {view === 'list' ? (
          <div>
            {filteredTasks.map(t => (
              <div key={t.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', marginBottom: '8px' }}>
                <button onClick={() => toggleStatus(t.id, t.Status)} style={{ width: '24px', height: '24px', borderRadius: '4px', border: `2px solid ${t.Status === 'Done' ? 'var(--success-green)' : 'var(--border-color)'}`, background: t.Status === 'Done' ? 'var(--success-green)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--white)' }}>
                  {t.Status === 'Done' && <Check size={16} />}
                </button>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, textDecoration: t.Status === 'Done' ? 'line-through' : 'none', color: t.Status === 'Done' ? 'var(--light-text)' : 'var(--dark-text)', marginBottom:'4px' }}>
                    {t.TaskName}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', alignItems:'center' }}>
                    <span className="badge badge-grey">{t.Category}</span>
                    <span style={{ fontSize: '11px', color: 'var(--light-text)', display: 'flex', alignItems: 'center', gap:'4px' }}>
                      <Clock size={12} />
                      {t.DueDate ? format(new Date(t.DueDate), 'MMM dd') : 'No Date'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ position: 'relative', paddingLeft: '20px', borderLeft: '2px solid var(--border-color)' }}>
            {filteredTasks.map(t => {
              const statusColor = getStatusColor(t);
              const daysLeft = t.DueDate ? differenceInDays(new Date(t.DueDate), new Date()) : null;
              return (
                <div key={t.id} className="card" style={{ position: 'relative', marginBottom: '16px' }}>
                  <div style={{ position: 'absolute', left: '-30px', top: '20px', width: '16px', height: '16px', borderRadius: '50%', background: `var(--${statusColor === 'green' ? 'success-green' : statusColor === 'red' ? 'danger-red' : 'warning-yellow'})`, border: '3px solid var(--bg-color)' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className={`badge badge-${statusColor}`} style={{ textTransform: 'capitalize' }}>
                      {statusColor === 'red' ? 'Overdue' : statusColor === 'green' ? 'Done' : 'Pending'}
                    </span>
                    {daysLeft !== null && (
                      <span style={{ fontSize: '11px', fontWeight: 600, color: statusColor === 'red' ? 'var(--danger-red)' : 'var(--light-text)' }}>
                        {daysLeft < 0 ? `${Math.abs(daysLeft)} days ago` : `${daysLeft} days left`}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>{t.TaskName}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '12px', color: 'var(--light-text)' }}>{t.Category}</p>
                    <p style={{ fontSize: '12px', color: 'var(--light-text)' }}>{t.DueDate ? format(new Date(t.DueDate), 'MMM dd, yyyy') : ''}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Add New Task</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Task Name *</label>
                <input required type="text" className="form-control" value={formData.TaskName} onChange={(e) => setFormData({...formData, TaskName: e.target.value})} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={formData.Category} onChange={(e) => setFormData({...formData, Category: e.target.value})}>
                    {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-control" value={formData.Priority} onChange={(e) => setFormData({...formData, Priority: e.target.value})}>
                    {['Low', 'Medium', 'High', 'Critical'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Due Date *</label>
                  <input required type="date" className="form-control" value={formData.DueDate} onChange={(e) => setFormData({...formData, DueDate: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned To</label>
                  <input type="text" className="form-control" value={formData.AssignedTo} onChange={(e) => setFormData({...formData, AssignedTo: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-control" value={formData.Notes} onChange={(e) => setFormData({...formData, Notes: e.target.value})} style={{ minHeight: '60px' }}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <button className="fab" onClick={() => setShowForm(true)} style={{ bottom: '90px' }}>
        <Plus size={28} />
      </button>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
}
