import React, { useState, useEffect } from 'react';
import { Home, IndianRupee, MapPin, Tag, Trash2, Edit, Plus, X, AlertCircle, RefreshCw, Lock, User, LogOut } from 'lucide-react';

// --- MOCK DATA FOR DEMO MODE (Chennai Context) ---
const MOCK_DATA = [
  { id: 1, address: "Plot 42, 2nd Avenue, Anna Nagar", price: 25000000, type: "Buy", description: "Luxurious 4-BHK independent villa with ample parking and terrace garden.", imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" },
  { id: 2, address: "Sea Breeze Apts, ECR, Thiruvanmiyur", price: 35000, type: "Rent", description: "Sea-facing 2-BHK apartment, fully furnished with modular kitchen.", imageUrl: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" },
  { id: 3, address: "Flat 4B, Harmony Towers, T. Nagar", price: 8500000, type: "Buy", description: "Centrally located 2-BHK flat near Pondy Bazaar. Great connectivity.", imageUrl: "https://images.unsplash.com/photo-1600596542815-e32c630bd138?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" },
];

const API_URL = "http://localhost:8080/api/houses";

export default function App() {
  // --- AUTH STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // --- APP STATE ---
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  // Toggle for this preview environment
  const [demoMode, setDemoMode] = useState(true);

  // Form State
  const initialFormState = { id: null, address: '', price: '', type: 'Buy', description: '', imageUrl: '' };
  const [formData, setFormData] = useState(initialFormState);

  // --- API OPERATIONS ---
  const fetchHouses = async () => {
    setLoading(true);
    setError(null);
    
    if (demoMode) {
      setTimeout(() => {
        setHouses(MOCK_DATA);
        setLoading(false);
      }, 600);
      return;
    }

    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch houses");
      const data = await response.json();
      setHouses(data);
    } catch (err) {
      setError("Could not connect to Backend. Ensure Spring Boot is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;

    if (demoMode) {
      setHouses(houses.filter(h => h.id !== id));
      return;
    }

    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchHouses();
    } catch (err) {
      alert("Error deleting house");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.address || !formData.price) {
      alert("Please fill in required fields");
      return;
    }

    if (demoMode) {
      if (isEditing) {
        setHouses(houses.map(h => h.id === formData.id ? { ...formData, id: formData.id } : h));
      } else {
        const newHouse = { ...formData, id: Date.now() }; 
        setHouses([...houses, newHouse]);
      }
      closeForm();
      return;
    }

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `${API_URL}/${formData.id}` : API_URL;

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Operation failed");
      
      fetchHouses();
      closeForm();
    } catch (err) {
      alert("Error saving data: " + err.message);
    }
  };

  // --- UI HANDLERS ---
  useEffect(() => {
    if (isAuthenticated) {
      fetchHouses();
    }
  }, [demoMode, isAuthenticated]);

  const openEditForm = (house) => {
    setFormData(house);
    setIsEditing(true);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setIsEditing(false);
    setFormData(initialFormState);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setHouses([]);
  };

  // --- LOGIN COMPONENT ---
  const LoginScreen = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const onLogin = (e) => {
      e.preventDefault();
      // Basic validation for demo
      if (username === 'admin' && password === 'password') {
        setIsAuthenticated(true);
        setCurrentUser(username);
      } else {
        setLoginError('Invalid credentials. Try admin/password');
      }
    };

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full border border-yellow-100">
          <div className="text-center mb-8">
            <div className="bg-yellow-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
               <Home className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Welcome to Housy</h2>
            <p className="text-slate-500">Sign in to manage your Chennai properties</p>
          </div>

          {loginError && (
            <div className="mb-4 bg-red-50 text-red-700 p-3 rounded-md text-sm flex items-center border border-red-100">
              <AlertCircle className="h-4 w-4 mr-2" />
              {loginError}
            </div>
          )}

          <form onSubmit={onLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-yellow-600" />
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 w-full rounded-lg border border-slate-300 py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-yellow-600" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 w-full rounded-lg border border-slate-300 py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 rounded-lg transition duration-200 shadow-md">
              Sign In
            </button>
          </form>
          
          <div className="mt-6 text-center text-xs text-slate-400">
            <p>Demo Credentials: admin / password</p>
          </div>
        </div>
      </div>
    );
  };

  // --- RENDER ---
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Navbar - White & Gold */}
      <nav className="bg-white border-b border-yellow-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-yellow-100 p-1.5 rounded-lg">
                <Home className="h-6 w-6 text-yellow-600" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">Housy <span className="text-yellow-600">Chennai</span></span>
            </div>
            
            <div className="flex items-center space-x-4">
               {/* Demo Toggle */}
              <button 
                onClick={() => setDemoMode(!demoMode)}
                className={`hidden md:block text-xs px-3 py-1 rounded-full font-semibold transition-colors ${demoMode ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-gray-200 text-gray-600'}`}
              >
                {demoMode ? "Demo Mode: ON" : "Live API Mode"}
              </button>

              <button 
                onClick={() => { closeForm(); setShowForm(!showForm); }}
                className="bg-yellow-600 text-white hover:bg-yellow-700 px-4 py-2 rounded-md text-sm font-medium transition shadow-sm flex items-center"
              >
                {showForm ? <X className="h-4 w-4 mr-1"/> : <Plus className="h-4 w-4 mr-1"/>}
                {showForm ? "Cancel" : "Add Property"}
              </button>

              <button 
                onClick={handleLogout}
                className="text-slate-400 hover:text-yellow-600 p-2 rounded-full transition"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="mb-8 border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">Welcome, <span className="text-yellow-600">{currentUser}</span></h1>
          <p className="text-slate-500">Manage your Housy premium listings.</p>
        </div>

        {/* Error Banner */}
        {error && !demoMode && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button onClick={fetchHouses} className="text-red-700 hover:text-red-900 text-sm font-medium flex items-center">
              <RefreshCw className="h-4 w-4 mr-1"/> Retry
            </button>
          </div>
        )}

        {/* Input Form */}
        {showForm && (
          <div className="mb-8 bg-white rounded-xl shadow-lg border border-yellow-100 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="bg-slate-50 px-6 py-4 border-b border-yellow-100 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-700">{isEditing ? "Edit Property" : "List New Property"}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-yellow-600" />
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="pl-10 w-full rounded-md border border-slate-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                    placeholder="e.g. Plot 42, 2nd Avenue, Anna Nagar"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Price (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-yellow-600" />
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="pl-10 w-full rounded-md border border-slate-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                    placeholder="2500000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Type</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-3 h-5 w-5 text-yellow-600" />
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="pl-10 w-full rounded-md border border-slate-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition bg-white"
                  >
                    <option value="Buy">For Sale</option>
                    <option value="Rent">For Rent</option>
                  </select>
                </div>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1">Image URL (Optional)</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                  className="w-full rounded-md border border-slate-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                  placeholder="https://example.com/house.jpg"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  className="w-full rounded-md border border-slate-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                  placeholder="Tell us about the property..."
                ></textarea>
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end space-x-3 pt-2">
                <button type="button" onClick={closeForm} className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 shadow-sm transition">
                  {isEditing ? "Update Property" : "Publish Listing"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Listings Grid */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
             <h2 className="text-xl font-bold text-slate-800">Current Listings</h2>
             <span className="text-slate-500 text-sm">{houses.length} properties found</span>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
            </div>
          ) : houses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-yellow-100 border-dashed">
              <Home className="h-12 w-12 text-yellow-300 mx-auto mb-4" />
              <p className="text-slate-500">No properties found. Add one to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {houses.map(house => (
                <div key={house.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition duration-200 border border-slate-100 overflow-hidden flex flex-col group">
                  {/* Image Area */}
                  <div className="h-48 bg-slate-200 relative overflow-hidden">
                    {house.imageUrl ? (
                      <img src={house.imageUrl} alt={house.address} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" onError={(e) => {e.target.src='https://via.placeholder.com/400x300?text=No+Image'}} />
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-400">
                        <Home className="h-12 w-12" />
                      </div>
                    )}
                    <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                      house.type === 'Rent' ? 'bg-white text-slate-800 border border-slate-200' : 'bg-yellow-600 text-white'
                    }`}>
                      {house.type === 'Buy' ? 'For Sale' : 'For Rent'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-slate-800 leading-tight truncate pr-2">{house.address}</h3>
                    </div>
                    
                    <p className="text-2xl font-bold text-yellow-600 mb-3">
                      ₹{Number(house.price).toLocaleString('en-IN')}
                      {house.type === 'Rent' && <span className="text-sm text-slate-500 font-normal">/mo</span>}
                    </p>

                    <p className="text-slate-600 text-sm mb-4 line-clamp-2 flex-1">{house.description || "No description provided."}</p>

                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center mt-auto">
                      <button 
                        onClick={() => openEditForm(house)}
                        className="flex items-center text-slate-500 hover:text-yellow-600 text-sm font-medium transition"
                      >
                        <Edit className="h-4 w-4 mr-1.5" /> Edit
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(house.id)}
                        className="flex items-center text-slate-500 hover:text-red-600 text-sm font-medium transition"
                      >
                        <Trash2 className="h-4 w-4 mr-1.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}