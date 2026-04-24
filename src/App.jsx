import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Home, Users, DollarSign, CheckSquare, PlusCircle, Search } from 'lucide-react';
import { useLocalStorage } from './data/db';

import Login from './screens/Login';
import Dashboard from './screens/Dashboard';
import EventCreate from './screens/EventCreate';
import TaskChecklist from './screens/TaskChecklist';
import BudgetTracker from './screens/BudgetTracker';
import Attendees from './screens/Attendees';
import VendorSelection from './screens/VendorSelection';
import Chatbot from './components/Chatbot';

const AppLayout = ({ children, onLogout, events, user }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  
  // Very simplistic check to extract eventId or default to the most recent one
  const pathParts = currentPath.split('/');
  const eventIdFromPath = currentPath.includes('/event/') ? pathParts[2] : null;
  
  // If user is not created an event, bottom nav links shouldn't really exist or they just point to dashboard
  // We'll construct base path using active route or default to latest user event
  const userEvents = events.filter(e => e.CreatedBy === user?.email);
  const activeEventId = eventIdFromPath || (userEvents.length > 0 ? userEvents[0].id : null);
  const basePath = activeEventId ? `/event/${activeEventId}` : '';
  const navItems = [
    { label: 'Events', path: '/', icon: Home, exact: true },
    { label: 'Vendors', path: basePath ? `${basePath}/vendors` : '/vendors', icon: Search, requiresEvent: true },
    { label: 'Budget', path: basePath ? `${basePath}/budget` : '/budget', icon: DollarSign, requiresEvent: true },
    { label: 'Tasks', path: basePath ? `${basePath}/tasks` : '/tasks', icon: CheckSquare, requiresEvent: true },
    { label: 'Attendees', path: basePath ? `${basePath}/attendees` : '/attendees', icon: Users, requiresEvent: true },
  ];

  return (
    <div className="app-container">
      {children}

      <div className="bottom-nav">
        {navItems.map((item, idx) => {
          if (item.requiresEvent && !events.length) return null;
          
          let isActive = false;
          if (item.exact) isActive = currentPath === item.path || currentPath === `/event/${eventIdFromPath}`;
          else isActive = currentPath.includes(item.path) && item.path !== '/';

          return (
            <Link to={item.path} key={idx} className={`nav-item ${isActive ? 'active' : ''}`}>
              <item.icon size={24} color={isActive ? 'var(--primary-navy)' : 'var(--light-text)'} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
      <Chatbot />
    </div>
  );
};

export default function App() {
  const [user, setUser] = useLocalStorage('eventcraft_user', null);
  const [events, setEvents] = useLocalStorage('eventcraft_events', []);
  const [vendors, setVendors] = useLocalStorage('eventcraft_vendors', []);
  const [budget, setBudget] = useLocalStorage('eventcraft_budget', []);
  const [attendees, setAttendees] = useLocalStorage('eventcraft_attendees', []);
  const [tasks, setTasks] = useLocalStorage('eventcraft_tasks', []);

  // Generic DB store passed to screens
  const db = {
    events, setEvents,
    vendors, setVendors,
    budget, setBudget,
    attendees, setAttendees,
    tasks, setTasks,
    user
  };

  if (!user) {
    return <Login onLogin={(email) => setUser({ email })} />;
  }

  return (
    <BrowserRouter>
      <AppLayout onLogout={() => setUser(null)} events={events} user={user}>
        <Routes>
          <Route path="/" element={<Dashboard db={db} />} />
          <Route path="/create-event" element={<EventCreate db={db} />} />
          <Route path="/event/:id" element={<Dashboard db={db} />} />
          <Route path="/event/:id/tasks" element={<TaskChecklist db={db} />} />
          <Route path="/event/:id/budget" element={<BudgetTracker db={db} />} />
          <Route path="/event/:id/attendees" element={<Attendees db={db} />} />
          <Route path="/event/:id/vendors" element={<VendorSelection db={db} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
