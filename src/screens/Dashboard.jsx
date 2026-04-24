import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Users, DollarSign, Search, CheckSquare, Calendar } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

export default function Dashboard({ db }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { events, tasks, user } = db;
  
  // If id is provided in URL, show that event. Else show first event created by user, else show empty state
  const userEvents = events.filter(e => e.CreatedBy === user.email);
  const activeEvent = id ? userEvents.find(e => e.id === id) : userEvents[0];

  const quickActions = [
    { label: 'My Events', icon: Calendar, path: '/', color: 'var(--primary-navy)', bg: 'rgba(26,58,92,0.1)' },
    { label: 'Vendors', icon: Search, path: activeEvent ? `/event/${activeEvent.id}/vendors` : '/vendors', color: 'var(--success-green)', bg: 'rgba(78,202,136,0.1)' },
    { label: 'Budget', icon: DollarSign, path: activeEvent ? `/event/${activeEvent.id}/budget` : '/budget', color: 'var(--warning-yellow)', bg: 'rgba(240,160,80,0.1)' },
    { label: 'Attendees', icon: Users, path: activeEvent ? `/event/${activeEvent.id}/attendees` : '/attendees', color: 'var(--danger-red)', bg: 'rgba(224,92,106,0.1)' }
  ];

  return (
    <>
      <div className="top-header">
        <h1>EventCraft</h1>
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <div style={{width:'32px', height:'32px', borderRadius:'50%', background:'var(--white)', color:'var(--primary-navy)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>
            {user.email[0].toUpperCase()}
          </div>
        </div>
      </div>

      <div className="screen-container">
        <h2 style={{ marginBottom: '16px' }}>Dashboard</h2>
        
        <div className="grid-2" style={{ marginBottom: '24px' }}>
          {quickActions.map((action, idx) => (
            <Link to={action.path} key={idx} className="card" style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom: '0', padding: '12px' }}>
              <div style={{ width:'40px', height:'40px', borderRadius:'8px', background: action.bg, color: action.color, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <action.icon size={20} />
              </div>
              <span style={{ fontWeight: 600, color: 'var(--dark-text)' }}>{action.label}</span>
            </Link>
          ))}
        </div>

        <h2 style={{ marginBottom: '16px' }}>Featured Event</h2>
        {activeEvent ? (
          <div className="card" style={{ borderLeft: '4px solid var(--gold-accent)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 600 }}>{activeEvent.EventName}</h3>
                <p style={{ color: 'var(--light-text)' }}>{format(new Date(activeEvent.Date), 'MMM dd, yyyy')} • {activeEvent.Location}</p>
              </div>
              <span className={`badge badge-${activeEvent.Status === 'Completed' ? 'green' : activeEvent.Status === 'Cancelled' ? 'red' : 'yellow'}`}>
                {activeEvent.Status}
              </span>
            </div>
            
            {/* Quick Stats for Event */}
            {(() => {
               const eventTasks = db.tasks ? db.tasks.filter(t => t.eventId === activeEvent.id) : [];
               const doneTasks = eventTasks.filter(t => t.Status === 'Done').length;
               
               const eventBudget = db.budget ? db.budget.filter(b => b.eventId === activeEvent.id) : [];
               const paidCount = eventBudget.filter(b => b.PaymentStatus === 'Paid').length;
               
               const eventAttendees = db.attendees ? db.attendees.filter(a => a.eventId === activeEvent.id) : [];
               const confirmedCount = eventAttendees.filter(a => a.RSVP === 'Attending').length;

               let score = 0;
               let maxScore = 0;

               if (eventTasks.length) { maxScore += 50; score += (doneTasks / eventTasks.length) * 50; }
               if (eventBudget.length) { maxScore += 25; score += (paidCount / eventBudget.length) * 25; }
               if (eventAttendees.length) { maxScore += 25; score += (confirmedCount / eventAttendees.length) * 25; }

               const progress = maxScore ? Math.round((score / maxScore) * 100) : 0;
               const daysLeft = Math.max(0, differenceInDays(new Date(activeEvent.Date), new Date()));
               
               return (
                  <div 
                    onClick={() => navigate(`/event/${activeEvent.id}`)}
                    style={{ marginTop: '16px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                     <span style={{ fontSize: '13px', fontWeight: 600 }}>Event Readiness</span>
                     <span style={{ fontSize: '13px', fontWeight: 600, color: progress === 100 ? 'var(--success-green)' : 'var(--white)' }}>{progress}%</span>
                   </div>
                   <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden', marginBottom:'12px' }}>
                     <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary-navy), var(--success-green))', borderRadius: '4px', transition: 'width 0.5s ease-out' }}></div>
                   </div>
                    <p style={{ fontSize: '12px', color: 'var(--light-text)', display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                      <span>Based on tasks, budget & RSVPs</span>
                      <span>{daysLeft} {daysLeft === 1 ? 'day' : 'days'} until event</span>
                    </p>
                 </div>
               );
            })()}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
            <Calendar size={48} color="var(--light-text)" style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3>No events found</h3>
            <p style={{ color: 'var(--light-text)', marginBottom: '16px' }}>You haven't created any events yet.</p>
            <button className="btn btn-primary" onClick={() => navigate('/create-event')} style={{ maxWidth: '200px' }}>
              Create Event
            </button>
          </div>
        )}
        
        {userEvents.length > 1 && (
          <div style={{ marginTop: '24px' }}>
            <h2 style={{ marginBottom: '16px' }}>All Planned Events</h2>
            {userEvents.filter(e => e.id !== activeEvent?.id).map(evt => {
              const evtTasks = db.tasks ? db.tasks.filter(t => t.eventId === evt.id) : [];
              const evtDone = evtTasks.filter(t => t.Status === 'Done').length;
              
              const evtBudget = db.budget ? db.budget.filter(b => b.eventId === evt.id) : [];
              const evtPaid = evtBudget.filter(b => b.PaymentStatus === 'Paid').length;
              
              const evtAttendees = db.attendees ? db.attendees.filter(a => a.eventId === evt.id) : [];
              const evtConfirmed = evtAttendees.filter(a => a.RSVP === 'Attending').length;

              let evtScore = 0;
              let evtMaxScore = 0;

              if (evtTasks.length) { evtMaxScore += 50; evtScore += (evtDone / evtTasks.length) * 50; }
              if (evtBudget.length) { evtMaxScore += 25; evtScore += (evtPaid / evtBudget.length) * 25; }
              if (evtAttendees.length) { evtMaxScore += 25; evtScore += (evtConfirmed / evtAttendees.length) * 25; }

              const evtProgress = evtMaxScore ? Math.round((evtScore / evtMaxScore) * 100) : 0;
              
              return (
                <div key={evt.id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/event/${evt.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '2px' }}>{evt.EventName}</h3>
                      <p style={{ color: 'var(--light-text)', fontSize: '12px' }}>{format(new Date(evt.Date), 'MMM dd, yyyy')}</p>
                    </div>
                    <span className={`badge badge-${evt.Status === 'Completed' ? 'green' : evt.Status === 'Cancelled' ? 'red' : 'yellow'}`}>
                      {evt.Status}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1, height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${evtProgress}%`, height: '100%', background: 'var(--success-green)' }}></div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--light-text)', minWidth: '24px', textAlign: 'right' }}>{evtProgress}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button className="fab" onClick={() => navigate('/create-event')}>
        <Plus size={28} />
      </button>
    </>
  );
}
