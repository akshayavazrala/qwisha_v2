import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [surprises, setSurprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/surprise/my')
      .then(res => setSurprises(res.data.surprises))
      .catch(() => toast.error('Failed to load surprises'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this surprise?')) return;
    try {
      await axios.delete(`/api/surprise/${id}`);
      setSurprises(surprises.filter(s => s._id !== id));
      toast.success('Deleted!');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-q">Q</span>wisha
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">🏠 My Surprises</Link>
          <Link to="/ai" className="sidebar-link">🤖 Create with AI</Link>
          <Link to="/editor" className="sidebar-link">✏️ Quick Create</Link>
        </nav>
        <div className="sidebar-user">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.email}</div>
          </div>
          <button className="logout-btn" onClick={logout} title="Log out">↩</button>
        </div>
      </aside>

      {/* Main */}
      <main className="dash-main">
        <div className="dash-header">
          <div>
            <h1>My Surprises ✨</h1>
            <p>All your magical creations in one place</p>
          </div>
          <Link to="/ai" className="btn-primary">+ Create New</Link>
        </div>

        {loading ? (
          <div className="dash-loading">Loading your surprises... 💫</div>
        ) : surprises.length === 0 ? (
          <div className="dash-empty">
            <div className="empty-icon">🎊</div>
            <h2>No surprises yet!</h2>
            <p>Create your first magical surprise page and make someone's day.</p>
            <Link to="/ai" className="btn-primary">Create Your First Surprise</Link>
          </div>
        ) : (
          <div className="surprises-grid">
            {surprises.map(s => (
              <div key={s._id} className="surprise-card">
                <div className="sc-header" style={{ background: s.template?.primaryColor || '#FF6B9D' }}>
                  <span className="sc-occasion">{s.occasion}</span>
                  <span className="sc-views">👁 {s.viewCount}</span>
                </div>
                <div className="sc-body">
                  <h3>{s.title}</h3>
                  <p>For: <strong>{s.recipientName}</strong></p>
                  <p className="sc-letter">{s.letter?.substring(0, 80)}...</p>
                  <div className="sc-effects">
                    {s.effects?.balloons && <span>🎈</span>}
                    {s.effects?.confetti && <span>🎊</span>}
                    {s.effects?.sparkles && <span>✨</span>}
                    {s.effects?.cake && <span>🎂</span>}
                    {s.effects?.hearts && <span>💕</span>}
                  </div>
                </div>
                <div className="sc-actions">
                  <button onClick={() => navigate(`/editor/${s._id}`)} className="sc-btn edit">Edit</button>
                  <button onClick={() => navigate(`/preview/${s._id}`)} className="sc-btn view">View</button>
                  <button onClick={() => handleDelete(s._id)} className="sc-btn delete">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
