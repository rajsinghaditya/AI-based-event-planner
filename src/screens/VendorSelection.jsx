import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, CheckCircle, Search } from 'lucide-react';
import { initialVendors } from '../data/db';

export default function VendorSelection({ db }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { vendors, setVendors } = db;
  
  const [filter, setFilter] = useState('All');
  const [selectedVendor, setSelectedVendor] = useState(null);

  // Initialize prepopulated vendors if empty or outdated
  useEffect(() => {
    if (vendors.length < initialVendors.length) {
      setVendors(initialVendors);
    }
  }, [vendors, setVendors]);

  const categories = ['All', 'Venue', 'Catering', 'AV', 'Photography', 'Decor', 'Transport', 'Security'];
  
  // A vendor gets linked to the event when selected
  // So the db.vendors can track Status='Selected' and eventId=id
  // We'll show all available vendors. Wait, initial vendors don't have eventId. 
  // Let's copy initial vendors for this specific event if they don't exist yet, 
  // OR just mark `SelectedEvents: [id1, id2]` on vendors so they are global but selection is per event.
  // The simplest is to modify the vendor's Status for this event, we can store selections separately or inside a new object list.
  // Let's store VendorSelections array: { vendorId, eventId }
  const [selections, setSelections] = useState(() => {
     try { return JSON.parse(window.localStorage.getItem('eventcraft_vendor_selections') || '[]'); } catch(e) { return [];}
  });

  const saveSelection = (vendorId) => {
    const isSelected = selections.some(s => s.vendorId === vendorId && s.eventId === id);
    let newSels;
    if (isSelected) {
      newSels = selections.filter(s => !(s.vendorId === vendorId && s.eventId === id));
    } else {
      newSels = [...selections, { vendorId, eventId: id }];
    }
    setSelections(newSels);
    window.localStorage.setItem('eventcraft_vendor_selections', JSON.stringify(newSels));
    setSelectedVendor(null);
  };

  const filtered = (vendors.length ? vendors : initialVendors).filter(v => {
    if (filter !== 'All') {
      if (filter === 'AV') return v.Category === 'AV/Tech';
      return v.Category === filter;
    }
    return true;
  });

  const renderVendorCard = (v) => {
    const isSelected = selections.some(s => s.vendorId === v.id && s.eventId === id);
    return (
      <div key={v.id} className="card" style={{ padding: '12px', cursor: 'pointer', position: 'relative', border: isSelected ? '2px solid var(--gold-accent)' : '1px solid var(--border-color)' }} onClick={() => setSelectedVendor(v)}>
        {isSelected && <div style={{ position: 'absolute', top: '-8px', right: '-8px', background: 'var(--primary-navy)', borderRadius: '50%' }}><CheckCircle size={20} color="var(--gold-accent)" /></div>}
        
        <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.VendorName}</h3>
        
        <div style={{ marginBottom: '8px' }}>
          <span className="badge badge-grey" style={{ fontSize: '10px' }}>{v.Category}</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ color: 'var(--gold-accent)', fontWeight: 700, fontSize: '12px' }}>{v.PriceRange}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--warning-yellow)', fontSize: '12px', fontWeight: 600 }}>
            <Star size={12} fill="currentColor" /> {v.Rating}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--light-text)', fontSize: '11px' }}>
          <MapPin size={12} /> {v.Location}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="top-header flat">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--dark-text)', marginRight: '12px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1>Vendors</h1>
      </div>

      <div className="screen-container">
        {/* Filters */}
        <div style={{ display: 'flex', overflowX: 'auto', paddingBottom: '16px', gap: '8px', marginBottom: '8px' }} className="hide-scrollbar">
          {categories.map(s => (
            <button 
              key={s} 
              onClick={() => setFilter(s)}
              className={`badge ${filter === s ? 'badge-navy' : 'badge-grey'}`}
              style={{ whiteSpace: 'nowrap', border: 'none', padding: '8px 12px' }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Selected Vendors Summary */}
        {(() => {
          const selected = selections.filter(s => s.eventId === id).map(s => vendors.find(v => v.id === s.vendorId)).filter(Boolean);
          if (selected.length === 0) return null;
          return (
             <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '8px' }}>Selected ({selected.length})</h3>
                <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', paddingBottom: '8px' }}>
                  {selected.map(v => (
                    <div key={v.id} style={{ background: 'var(--white)', padding: '8px', borderRadius: '8px', minWidth: '120px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle size={16} color="var(--gold-accent)" />
                      <span style={{ fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.VendorName}</span>
                    </div>
                  ))}
                </div>
             </div>
          );
        })()}

        {/* Sections or Grid */}
        {filter === 'All' ? categories.filter(c => c !== 'All').map(cat => {
            const catVendors = filtered.filter(v => (cat === 'AV' ? v.Category === 'AV/Tech' : v.Category === cat));
            if(catVendors.length === 0) return null;
            return (
              <div key={cat} style={{ marginBottom: '24px' }}>
                <h2 style={{ marginBottom: '12px', fontSize: '16px', color: 'var(--gold-accent)' }}>{cat} Options</h2>
                <div className="grid-2">
                  {catVendors.map(v => renderVendorCard(v))}
                </div>
              </div>
            )
        }) : (
          <div className="grid-2">
            {filtered.map(v => renderVendorCard(v))}
          </div>
        )}
      </div>

      {/* Detail Screen Modal */}
      {selectedVendor && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>{selectedVendor.VendorName}</h2>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="badge badge-grey">{selectedVendor.Category}</span>
                  <span style={{ color: 'var(--gold-accent)', fontWeight: 700 }}>{selectedVendor.PriceRange}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--warning-yellow)', fontSize: '12px', fontWeight: 600 }}>
                    <Star size={12} fill="currentColor" /> {selectedVendor.Rating}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedVendor(null)} style={{ alignSelf: 'flex-start' }}><ArrowLeft size={24} color="var(--light-text)"/></button>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <p style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--dark-text)', fontWeight: 600 }}>
                <MapPin size={16} /> {selectedVendor.Location}
              </p>
              <p style={{ fontSize: '13px', color: 'var(--light-text)', marginBottom: '4px' }}>Contact: {selectedVendor.ContactPerson}</p>
              <p style={{ fontSize: '13px', color: 'var(--light-text)', marginBottom: '4px' }}>Phone: {selectedVendor.Phone}</p>
              <p style={{ fontSize: '13px', color: 'var(--light-text)', marginBottom: '4px' }}>Email: {selectedVendor.Email}</p>
              <p style={{ fontSize: '13px', color: 'var(--light-text)', marginTop: '8px' }}>Type: {selectedVendor.type}</p>
            </div>

            <button 
               className={`btn ${selections.some(s => s.vendorId === selectedVendor.id && s.eventId === id) ? 'btn-outline' : 'btn-primary'}`} 
               onClick={() => saveSelection(selectedVendor.id)}
            >
              {selections.some(s => s.vendorId === selectedVendor.id && s.eventId === id) ? 'Remove Vendor' : 'Select Vendor'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
}
