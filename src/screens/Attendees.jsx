import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Search, Check, X } from 'lucide-react';

export default function Attendees({ db }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { attendees, setAttendees } = db;

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState(null);

  const [formData, setFormData] = useState({
    FullName: '', Email: '', Phone: '', Type: 'Delegate', RSVPStatus: 'Pending', DietaryPreference: 'No Preference', Notes: ''
  });

  const statuses = ['All', 'Confirmed', 'Pending', 'Declined', 'Waitlisted'];
  
  const eventAttendees = attendees.filter(a => a.eventId === id);
  
  const filtered = eventAttendees.filter(a => {
    if (filter !== 'All' && a.RSVPStatus !== filter) return false;
    if (search && !a.FullName.toLowerCase().includes(search.toLowerCase()) && !a.Email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const total = eventAttendees.length;
  const confirmed = eventAttendees.filter(a => a.RSVPStatus === 'Confirmed').length;
  const pending = eventAttendees.filter(a => a.RSVPStatus === 'Pending').length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newAtt = {
      ...formData,
      id: 'a_' + Date.now().toString(36),
      eventId: id,
      BadgePrinted: false,
      CheckInStatus: false,
      InviteSentOn: new Date().toISOString()
    };
    setAttendees([...attendees, newAtt]);
    setShowForm(false);
    setFormData({ FullName: '', Email: '', Phone: '', Type: 'Delegate', RSVPStatus: 'Pending', DietaryPreference: 'No Preference', Notes: '' });
  };

  const handleUpdate = (attId, field, value) => {
    setAttendees(attendees.map(a => a.id === attId ? { ...a, [field]: value } : a));
    if (selectedAttendee && selectedAttendee.id === attId) {
      setSelectedAttendee({ ...selectedAttendee, [field]: value });
    }
  };

  const getRSVPColor = (status) => {
    if (status === 'Confirmed') return 'green';
    if (status === 'Declined') return 'red';
    return 'yellow';
  };

  return (
    <>
      <div className="top-header flat">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--white)', marginRight: '12px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1>Attendees</h1>
      </div>

      <div className="screen-container">
        {/* Stat Tiles */}
        <div className="grid-3" style={{ marginBottom: '16px' }}>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--primary-navy)' }}>{total}</h3>
            <span>Invited</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--success-green)' }}>{confirmed}</h3>
            <span>Confirmed</span>
          </div>
          <div className="stat-card" style={{ padding: '12px 8px' }}>
            <h3 style={{ color: 'var(--warning-yellow)' }}>{pending}</h3>
            <span>Pending</span>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search size={18} color="var(--light-text)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="form-control" 
            style={{ paddingLeft: '36px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', overflowX: 'auto', paddingBottom: '8px', gap: '8px', marginBottom: '16px' }} className="hide-scrollbar">
          {statuses.map(s => (
            <button 
              key={s} 
              onClick={() => setFilter(s)}
              className={`badge ${filter === s ? 'badge-navy' : 'badge-grey'}`}
              style={{ whiteSpace: 'nowrap', border: 'none' }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* List */}
        <div>
          {filtered.map(a => (
            <div key={a.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', marginBottom: '12px', cursor: 'pointer' }} onClick={() => setSelectedAttendee(a)}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gold-accent)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
                {a.FullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, color: 'var(--dark-text)' }}>{a.FullName}</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <span className="badge badge-grey">{a.Type}</span>
                </div>
              </div>
              <div>
                <span className={`badge badge-${getRSVPColor(a.RSVPStatus)}`}>{a.RSVPStatus}</span>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p style={{ textAlign: 'center', color: 'var(--light-text)', marginTop: '20px' }}>No attendees found.</p>}
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px' }}>Add Attendee</h3>
              <button onClick={() => setShowForm(false)}><X size={20} color="var(--light-text)"/></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input required type="text" className="form-control" value={formData.FullName} onChange={(e) => setFormData({...formData, FullName: e.target.value})} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={formData.Email} onChange={(e) => setFormData({...formData, Email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="text" className="form-control" value={formData.Phone} onChange={(e) => setFormData({...formData, Phone: e.target.value})} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={formData.Type} onChange={(e) => setFormData({...formData, Type: e.target.value})}>
                    {['VIP', 'Speaker', 'Delegate', 'Sponsor', 'Media', 'Staff'].map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">RSVP Status</label>
                  <select className="form-control" value={formData.RSVPStatus} onChange={(e) => setFormData({...formData, RSVPStatus: e.target.value})}>
                    {['Pending', 'Confirmed', 'Declined', 'Waitlisted'].map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Dietary Preference</label>
                <select className="form-control" value={formData.DietaryPreference} onChange={(e) => setFormData({...formData, DietaryPreference: e.target.value})}>
                  {['No Preference', 'Vegetarian', 'Non-Veg', 'Vegan', 'Jain'].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Attendee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Screen Modal */}
      {selectedAttendee && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--gold-accent)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '18px' }}>
                  {selectedAttendee.FullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{selectedAttendee.FullName}</h3>
                  <p style={{ color: 'var(--light-text)', fontSize: '12px' }}>{selectedAttendee.Email || 'No email'}</p>
                </div>
              </div>
              <button onClick={() => setSelectedAttendee(null)} style={{ alignSelf: 'flex-start' }}><X size={24} color="var(--light-text)"/></button>
            </div>

            <div className="form-group">
              <label className="form-label">RSVP Status</label>
              <select className="form-control" value={selectedAttendee.RSVPStatus} onChange={(e) => handleUpdate(selectedAttendee.id, 'RSVPStatus', e.target.value)}>
                {['Pending', 'Confirmed', 'Declined', 'Waitlisted'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '12px', cursor: 'pointer' }}>
              <input type="checkbox" checked={selectedAttendee.BadgePrinted} onChange={(e) => handleUpdate(selectedAttendee.id, 'BadgePrinted', e.target.checked)} style={{ width: '18px', height: '18px' }} />
              <span style={{ fontWeight: 600 }}>Badge Printed</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '24px', cursor: 'pointer', background: selectedAttendee.CheckInStatus ? 'rgba(78,202,136,0.1)' : 'transparent' }}>
              <input type="checkbox" checked={selectedAttendee.CheckInStatus} onChange={(e) => handleUpdate(selectedAttendee.id, 'CheckInStatus', e.target.checked)} style={{ width: '18px', height: '18px' }} />
              <span style={{ fontWeight: 600, color: selectedAttendee.CheckInStatus ? 'var(--success-green)' : 'var(--dark-text)' }}>Check-in Status</span>
            </label>
            
            <button className="btn btn-outline" onClick={() => setSelectedAttendee(null)}>Close</button>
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
