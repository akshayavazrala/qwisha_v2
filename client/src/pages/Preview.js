import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'react-toastify';
import './Preview.css';

export default function Preview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`/api/surprise/${id}`).then(res => setData(res.data.surprise));
  }, [id]);

  if (!data) return <div className="preview-loading">Loading... 💫</div>;

  const copyLink = () => {
    navigator.clipboard.writeText(data.shareUrl);
    toast.success('Link copied! 🔗');
  };

  return (
    <div className="preview-page">
      <div className="preview-topbar">
        <button onClick={() => navigate(`/editor/${id}`)} className="prev-back">← Back to Editor</button>
        <h2>Your Surprise is Ready! 🎊</h2>
        <button onClick={() => navigate('/dashboard')} className="prev-dashboard">Dashboard</button>
      </div>

      <div className="preview-layout">
        <div className="preview-main">
          <iframe
            src={data.shareUrl.replace(window.location.origin, '')}
            title="Surprise Preview"
            className="preview-iframe"
          />
        </div>
        <div className="preview-sidebar">
          <div className="prev-card">
            <h3>🔗 Share Link</h3>
            <div className="prev-url">{data.shareUrl}</div>
            <button className="btn-primary" onClick={copyLink}>Copy Link</button>
          </div>
          <div className="prev-card">
            <h3>📱 QR Code</h3>
            <div className="prev-qr">
              <QRCodeSVG value={data.shareUrl} size={180} includeMargin fgColor="#1a1a2e" />
            </div>
            <p className="prev-hint">Right-click to save QR code image</p>
          </div>
          <div className="prev-card">
            <h3>📊 Stats</h3>
            <div className="prev-stat">
              <span>Views</span>
              <strong>{data.viewCount}</strong>
            </div>
            <div className="prev-stat">
              <span>Photos</span>
              <strong>{data.photos?.length || 0}</strong>
            </div>
            <div className="prev-stat">
              <span>Effects</span>
              <strong>{Object.values(data.effects || {}).filter(Boolean).length}</strong>
            </div>
          </div>
          <button className="btn-secondary" onClick={() => navigate(`/editor/${id}`)}>✏️ Edit More</button>
        </div>
      </div>
    </div>
  );
}
