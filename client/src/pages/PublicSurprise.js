import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

// For AI-generated pages, the server serves the HTML directly at /s/:slug
// So this React component only handles non-AI (manual) pages via JSON API
// When user scans QR or visits the link, they hit the Express route directly

export default function PublicSurprise() {
  const { slug } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    // Try to fetch as JSON first (manual surprise)
    axios.get(`/s/${slug}`, { headers: { Accept: 'application/json' } })
      .then(res => {
        if (res.data?.surprise) {
          // Manual surprise — render it
          setStatus('manual');
          window.__surpriseData = res.data.surprise;
          renderManual(res.data.surprise);
        }
      })
      .catch(err => {
        if (err.response?.status === 404) setStatus('notfound');
        else {
          // If server returned HTML directly (AI page), redirect to server URL
          const serverUrl = window.location.href.replace(':3000', ':5000');
          window.location.href = serverUrl;
        }
      });
  }, [slug]);

  const renderManual = (data) => {
    // For non-AI pages, redirect to server which returns JSON rendered by React
    // The QR link points to :5000/s/:slug which serves content appropriately
    setStatus('ready');
  };

  if (status === 'loading') return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontFamily:'serif', color:'#999', flexDirection:'column', gap:16 }}>
      <div style={{ fontSize: 48, animation: 'spin 2s linear infinite' }}>✨</div>
      <p>Opening your surprise...</p>
      <style>{`@keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );

  if (status === 'notfound') return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontFamily:'serif', color:'#999', flexDirection:'column', gap:12 }}>
      <div style={{ fontSize: 52 }}>💔</div>
      <p>This surprise page was not found or is private.</p>
    </div>
  );

  return null;
}
