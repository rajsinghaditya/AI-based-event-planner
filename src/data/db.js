import { useState, useEffect } from 'react';

// Pre-populated vendors (10 across 5 categories)
export const initialVendors = [
  // VENUE
  { id: 'v1', VendorName: 'Community Hall', Category: 'Venue', ContactPerson: 'Jane Doe', Phone: '555-0101', Email: 'info@community.com', Location: 'Downtown', PriceRange: '₹10,000 (Economy)', Rating: 4.0, type: 'Economy' },
  { id: 'v2', VendorName: 'Sunset Gardens', Category: 'Venue', ContactPerson: 'Mark Smith', Phone: '555-0102', Email: 'events@sunset.com', Location: 'Uptown', PriceRange: '₹50,000 (Standard)', Rating: 4.2, type: 'Standard' },
  { id: 'v3', VendorName: 'Grand Hyatt', Category: 'Venue', ContactPerson: 'Admin', Phone: '555-0103', Email: 'sales@grandhyatt.com', Location: 'City Center', PriceRange: '₹2,00,000 (Premium)', Rating: 4.8, type: 'Premium' },
  { id: 'v4', VendorName: 'Taj Palace', Category: 'Venue', ContactPerson: 'Rajesh', Phone: '555-0104', Email: 'rajesh@taj.com', Location: 'Riverside', PriceRange: '₹8,00,000 (Luxury)', Rating: 5.0, type: 'Luxury' },
  { id: 'v5', VendorName: 'Green Grove Estate', Category: 'Venue', ContactPerson: 'Alice', Phone: '555-0105', Email: 'alice@greengrove.com', Location: 'Outskirts', PriceRange: '₹15,000 (Economy)', Rating: 4.1, type: 'Economy' },
  { id: 'v6', VendorName: 'Heritage Banquet', Category: 'Venue', ContactPerson: 'Rahul', Phone: '555-0106', Email: 'rahul@heritage.com', Location: 'Old City', PriceRange: '₹75,000 (Standard)', Rating: 4.4, type: 'Standard' },
  { id: 'v7', VendorName: 'Platinum Convention', Category: 'Venue', ContactPerson: 'Sneha', Phone: '555-0107', Email: 'sneha@platinumcd.com', Location: 'Tech Park', PriceRange: '₹3,00,000 (Premium)', Rating: 4.7, type: 'Premium' },
  { id: 'v8', VendorName: 'The Royal Resort', Category: 'Venue', ContactPerson: 'Vikram', Phone: '555-0108', Email: 'vikram@royalresort.com', Location: 'Hilltop', PriceRange: '₹10,00,000 (Luxury)', Rating: 4.9, type: 'Luxury' },

  // CATERING
  { id: 'c1', VendorName: 'Fresh Bites', Category: 'Catering', ContactPerson: 'Sarah Lin', Phone: '555-0201', Email: 'sarah@freshbites.com', Location: 'Westside', PriceRange: '₹300/plate (Economy)', Rating: 4.1, type: 'Economy' },
  { id: 'c2', VendorName: 'Delhi Kitchen', Category: 'Catering', ContactPerson: 'Vikram', Phone: '555-0202', Email: 'vikram@delhikitchen.com', Location: 'Eastside', PriceRange: '₹800/plate (Standard)', Rating: 4.4, type: 'Standard' },
  { id: 'c3', VendorName: 'Elite Catering', Category: 'Catering', ContactPerson: 'Chef Gordon', Phone: '555-0203', Email: 'gordon@elite.com', Location: 'City Center', PriceRange: '₹2,000/plate (Premium)', Rating: 4.9, type: 'Premium' },
  { id: 'c4', VendorName: 'Michelin Star Feast', Category: 'Catering', ContactPerson: 'Gaston', Phone: '555-0204', Email: 'gaston@feast.com', Location: 'Downtown', PriceRange: '₹5,000/plate (Luxury)', Rating: 5.0, type: 'Luxury' },
  { id: 'c5', VendorName: 'Simple Meals', Category: 'Catering', ContactPerson: 'Ajay', Phone: '555-0205', Email: 'ajay@simplemeals.com', Location: 'Suburb', PriceRange: '₹250/plate (Economy)', Rating: 3.9, type: 'Economy' },
  { id: 'c6', VendorName: 'Spice Route', Category: 'Catering', ContactPerson: 'Meera', Phone: '555-0206', Email: 'meera@spiceroute.com', Location: 'Midtown', PriceRange: '₹950/plate (Standard)', Rating: 4.6, type: 'Standard' },
  { id: 'c7', VendorName: 'Global Flavours', Category: 'Catering', ContactPerson: 'John', Phone: '555-0207', Email: 'john@global.com', Location: 'Westside', PriceRange: '₹2,500/plate (Premium)', Rating: 4.8, type: 'Premium' },
  { id: 'c8', VendorName: 'Imperial Dining', Category: 'Catering', ContactPerson: 'Victor', Phone: '555-0208', Email: 'victor@imperial.com', Location: 'Riverside', PriceRange: '₹6,500/plate (Luxury)', Rating: 5.0, type: 'Luxury' },

  // AV/TECH
  { id: 'a1', VendorName: 'Basic Sound Rentals', Category: 'AV/Tech', ContactPerson: 'Mike', Phone: '555-0301', Email: 'mike@basicsound.com', Location: 'Industrial Park', PriceRange: '₹5,000 (Economy)', Rating: 4.0, type: 'Economy' },
  { id: 'a2', VendorName: 'Pro Sound AV', Category: 'AV/Tech', ContactPerson: 'Mike Johnson', Phone: '555-0302', Email: 'info@prosound.com', Location: 'Midtown', PriceRange: '₹25,000 (Standard)', Rating: 4.5, type: 'Standard' },
  { id: 'a3', VendorName: 'Lumen Heights', Category: 'AV/Tech', ContactPerson: 'Alan Ray', Phone: '555-0303', Email: 'alan@lumen.com', Location: 'Eastside', PriceRange: '₹80,000 (Premium)', Rating: 4.7, type: 'Premium' },
  { id: 'a4', VendorName: 'Hologram & FX Pro', Category: 'AV/Tech', ContactPerson: 'Cypher', Phone: '555-0304', Email: 'fx@hologram.com', Location: 'Tech Park', PriceRange: '₹3,00,000 (Luxury)', Rating: 4.9, type: 'Luxury' },

  // PHOTOGRAPHY
  { id: 'p1', VendorName: 'Snap It', Category: 'Photography', ContactPerson: 'Tom Snaps', Phone: '555-0401', Email: 'tom@snapit.com', Location: 'Uptown', PriceRange: '₹10,000 (Economy)', Rating: 4.1, type: 'Economy' },
  { id: 'p2', VendorName: 'Candid Smiles', Category: 'Photography', ContactPerson: 'Anjali', Phone: '555-0402', Email: 'anjali@candid.com', Location: 'Downtown', PriceRange: '₹40,000 (Standard)', Rating: 4.5, type: 'Standard' },
  { id: 'p3', VendorName: 'Memories Photography', Category: 'Photography', ContactPerson: 'Lisa Cuddy', Phone: '555-0403', Email: 'lisa@memories.com', Location: 'City Center', PriceRange: '₹1,20,000 (Premium)', Rating: 4.8, type: 'Premium' },
  { id: 'p4', VendorName: 'Vogue Lens', Category: 'Photography', ContactPerson: 'Aman', Phone: '555-0404', Email: 'aman@vogue.com', Location: 'Westside', PriceRange: '₹3,00,000 (Luxury)', Rating: 5.0, type: 'Luxury' },

  // DECOR
  { id: 'd1', VendorName: 'DIY Party Props', Category: 'Decor', ContactPerson: 'Sam', Phone: '555-0501', Email: 'sam@diy props.com', Location: 'Eastside', PriceRange: '₹5,000 (Economy)', Rating: 4.0, type: 'Economy' },
  { id: 'd2', VendorName: 'Elegant Events', Category: 'Decor', ContactPerson: 'Nina', Phone: '555-0502', Email: 'nina@elegant.com', Location: 'Midtown', PriceRange: '₹30,000 (Standard)', Rating: 4.4, type: 'Standard' },
  { id: 'd3', VendorName: 'Floral Aesthetics', Category: 'Decor', ContactPerson: 'Emma Blossom', Phone: '555-0503', Email: 'emma@floral.com', Location: 'Downtown', PriceRange: '₹1,00,000 (Premium)', Rating: 4.6, type: 'Premium' },
  { id: 'd4', VendorName: 'The Royal Canvas', Category: 'Decor', ContactPerson: 'Priya', Phone: '555-0504', Email: 'priya@royalcanvas.com', Location: 'Uptown', PriceRange: '₹5,00,000 (Luxury)', Rating: 4.9, type: 'Luxury' },

  // TRANSPORT
  { id: 'tr1', VendorName: 'City Cabs', Category: 'Transport', ContactPerson: 'Driver Ali', Phone: '555-0601', Email: 'ali@citycabs.com', Location: 'Anywhere', PriceRange: '₹2,000 (Economy)', Rating: 4.0, type: 'Economy' },
  { id: 'tr2', VendorName: 'Prime Shuttles', Category: 'Transport', ContactPerson: 'Suresh', Phone: '555-0602', Email: 'suresh@primeshuttles.com', Location: 'Westside', PriceRange: '₹12,000 (Standard)', Rating: 4.3, type: 'Standard' },
  { id: 'tr3', VendorName: 'Luxe Limousines', Category: 'Transport', ContactPerson: 'David', Phone: '555-0603', Email: 'david@luxelimo.com', Location: 'City Center', PriceRange: '₹40,000 (Premium)', Rating: 4.8, type: 'Premium' },
  { id: 'tr4', VendorName: 'Heli Charter C.', Category: 'Transport', ContactPerson: 'Captain Roy', Phone: '555-0604', Email: 'roy@helicharter.com', Location: 'Airport', PriceRange: '₹2,50,000 (Luxury)', Rating: 5.0, type: 'Luxury' },

  // SECURITY
  { id: 's1', VendorName: 'Night Watch', Category: 'Security', ContactPerson: 'Ram', Phone: '555-0701', Email: 'ram@nightwatch.com', Location: 'Eastside', PriceRange: '₹3,000 (Economy)', Rating: 4.1, type: 'Economy' },
  { id: 's2', VendorName: 'SafeGuard', Category: 'Security', ContactPerson: 'John Shield', Phone: '555-0702', Email: 'john@safeguard.com', Location: 'Downtown', PriceRange: '₹15,000 (Standard)', Rating: 4.5, type: 'Standard' },
  { id: 's3', VendorName: 'Armored Elite', Category: 'Security', ContactPerson: 'Max', Phone: '555-0703', Email: 'max@armored.com', Location: 'Midtown', PriceRange: '₹50,000 (Premium)', Rating: 4.7, type: 'Premium' },
  { id: 's4', VendorName: 'VIP Protection Force', Category: 'Security', ContactPerson: 'Commander', Phone: '555-0704', Email: 'cmd@vipforce.com', Location: 'Uptown', PriceRange: '₹1,50,000 (Luxury)', Rating: 4.9, type: 'Luxury' }
];

export const initialTasks = [
  { id: 't1', TaskName: 'Finalize Guest List', Category: 'Invites', Priority: 'High' },
  { id: 't2', TaskName: 'Send Save the Dates', Category: 'Invites', Priority: 'High' },
  { id: 't3', TaskName: 'Book Venue', Category: 'Venue', Priority: 'Critical' },
  { id: 't4', TaskName: 'Confirm Menu', Category: 'Catering', Priority: 'High' },
  { id: 't5', TaskName: 'Hire Photographer', Category: 'Logistics', Priority: 'Medium' },
  { id: 't6', TaskName: 'Test AV Equipment', Category: 'AV/Tech', Priority: 'High' },
  { id: 't7', TaskName: 'Create Floor Plan', Category: 'Venue', Priority: 'Medium' },
  { id: 't8', TaskName: 'Order Decor', Category: 'Decor', Priority: 'Medium' },
  { id: 't9', TaskName: 'Print Badges', Category: 'Logistics', Priority: 'Low' },
  { id: 't10', TaskName: 'Send Final Reminders', Category: 'Marketing', Priority: 'High' },
  { id: 't11', TaskName: 'Arrange Transportation', Category: 'Logistics', Priority: 'Medium' },
  { id: 't12', TaskName: 'Hire Security', Category: 'Security', Priority: 'Critical' },
  { id: 't13', TaskName: 'Setup Registration Table', Category: 'Logistics', Priority: 'High' },
  { id: 't14', TaskName: 'Final Walkthrough', Category: 'Venue', Priority: 'Critical' },
  { id: 't15', TaskName: 'Pay Vendor Balances', Category: 'General', Priority: 'High' }
];

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}
