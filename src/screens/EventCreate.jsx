import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { initialTasks } from '../data/db';

export default function EventCreate({ db }) {
  const navigate = useNavigate();
  const { events, setEvents, tasks, setTasks, budget, setBudget, user } = db;

  const [formData, setFormData] = useState({
    EventName: '',
    Type: 'Corporate Conference',
    Date: '',
    EndDate: '',
    Location: '',
    ExpectedSize: 'Medium 50–150',
    Duration: 'Full Day',
    TotalBudget: '',
    BudgetRange: 'Standard',
    Description: '',
    Status: 'Planning'
  });

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEventId = 'evt_' + Date.now().toString(36);
    const newEvent = { ...formData, id: newEventId, CreatedBy: user.email, CreatedAt: new Date().toISOString() };
    
    // Save Event
    setEvents([...events, newEvent]);

    // Pre-populate tasks
    const eventTasks = initialTasks.map((t, idx) => ({
      ...t,
      id: `t_${Date.now().toString(36)}_${idx}`,
      eventId: newEventId,
      Status: 'Pending',
      DueDate: formData.Date // default to event start date
    }));
    setTasks([...tasks, ...eventTasks]);

    // Auto-load Budget Template
    // Categories: Venue (30%), Catering (25%), AV/Tech (15%), Marketing (10%), Logistics (10%), Contingency (10%)
    const total = Number(formData.TotalBudget || 0);
    const budgetTemplate = [
      { Category: 'Venue', pct: 0.30 },
      { Category: 'Catering', pct: 0.25 },
      { Category: 'AV/Tech', pct: 0.15 },
      { Category: 'Marketing', pct: 0.10 },
      { Category: 'Logistics', pct: 0.10 },
      { Category: 'Contingency', pct: 0.10 },
    ].map((b, idx) => ({
      id: `b_${Date.now().toString(36)}_${idx}`,
      eventId: newEventId,
      ItemName: `${b.Category} Allocation`,
      Category: b.Category,
      AllocatedAmount: total * b.pct,
      SpentAmount: 0,
      PaymentStatus: 'Unpaid',
      PaymentDate: '',
      Vendor: null,
      Notes: ''
    }));
    setBudget([...budget, ...budgetTemplate]);

    navigate(`/event/${newEventId}`);
  };

  return (
    <>
      <div className="top-header flat">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--white)', marginRight: '12px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1>Create New Event</h1>
      </div>

      <div className="screen-container">
        <form onSubmit={handleSubmit} className="card">
          <div className="form-group">
            <label className="form-label">Event Name *</label>
            <input required type="text" name="EventName" className="form-control" value={formData.EventName} onChange={handleChange} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Event Type</label>
              <select name="Type" className="form-control" value={formData.Type} onChange={handleChange}>
                {['Corporate Conference', 'Wedding', 'Product Launch', 'Birthday', 'Workshop', 'Festival', 'Meetup'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Expected Size</label>
              <select name="ExpectedSize" className="form-control" value={formData.ExpectedSize} onChange={handleChange}>
                {['Small <50', 'Medium 50–150', 'Large 150–500', 'Very Large 500+'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input required type="date" name="Date" className="form-control" value={formData.Date} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input required type="date" name="EndDate" className="form-control" value={formData.EndDate} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Location (City/Area) *</label>
            <input required type="text" name="Location" className="form-control" value={formData.Location} onChange={handleChange} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Duration</label>
              <select name="Duration" className="form-control" value={formData.Duration} onChange={handleChange}>
                {['Half Day', 'Full Day', '2 Days', '3+ Days'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Budget Range</label>
              <select name="BudgetRange" className="form-control" value={formData.BudgetRange} onChange={handleChange}>
                {['Economy', 'Standard', 'Premium', 'Luxury'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Total Budget (₹) *</label>
              <input required type="number" name="TotalBudget" className="form-control" value={formData.TotalBudget} onChange={handleChange} min="0" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="Description" className="form-control" value={formData.Description} onChange={handleChange}></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select name="Status" className="form-control" value={formData.Status} onChange={handleChange}>
              {['Planning', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '16px', fontSize: '16px', padding: '14px' }}>
            Create Event
          </button>
        </form>
      </div>
    </>
  );
}
