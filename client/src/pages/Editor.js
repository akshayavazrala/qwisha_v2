import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { QRCodeSVG } from 'qrcode.react';
import './Editor.css';

const FONTS = ["'Playfair Display', serif", "'Dancing Script', cursive", "'DM Sans', sans-serif", "Georgia, serif", "'Courier New', monospace"];
const FONT_SIZES = ['14px','15px','16px','18px','20px','22px'];
const TITLE_SIZES = ['1.8rem','2rem','2.5rem','3rem','3.5rem','4rem'];

const EFFECTS_LIST = [
  { key: 'balloons', emoji: '🎈', label: 'Balloons' },
  { key: 'confetti', emoji: '🎊', label: 'Confetti' },
  { key: 'sparkles', emoji: '✨', label: 'Sparkles' },
  { key: 'fireworks', emoji: '🎆', label: 'Fireworks' },
  { key: 'cake', emoji: '🎂', label: 'Cake' },
  { key: 'hearts', emoji: '💕', label: 'Hearts' },
  { key: 'stars', emoji: '⭐', label: 'Stars' },
  { key: 'snow', emoji: '❄️', label: 'Snow' }
];

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('text');
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    if (id) {
      axios.get(`/api/surprise/${id}`).then(res => setData(res.data.surprise));
    }
  }, [id]);

  const update = (path, value) => {
    setData(prev => {
      const keys = path.split('.');
      const next = { ...prev };
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...obj[keys[i]] };
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`/api/surprise/${id}`, data);
      toast.success('Saved! ✨');
    } catch {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoAdd = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        setData(prev => ({
          ...prev,
          photos: [...prev.photos, { url: ev.target.result, caption: '', order: prev.photos.length }]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  if (!data && id) return <div className="editor-loading">Loading editor... 💫</div>;
  if (!id) return <div className="editor-loading">Create a surprise via Qwisha AI first ✨</div>;

  return (
    <div className="editor-page">
      {/* Top bar */}
      <div className="editor-topbar">
        <button onClick={() => navigate('/dashboard')} className="ed-back">← Dashboard</button>
        <h2 className="ed-title">✏️ Editing: {data?.title}</h2>
        <div className="ed-actions">
          <button className="btn-secondary" onClick={() => navigate(`/preview/${id}`)}>👁 Preview</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? '...' : '💾 Save'}</button>
        </div>
      </div>

      <div className="editor-layout">
        {/* Left panel - tools */}
        <aside className="editor-panel">
          <div className="panel-tabs">
            {['text','photos','effects','style','share'].map(t => (
              <button key={t} className={`panel-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t === 'text' ? '📝' : t === 'photos' ? '📸' : t === 'effects' ? '✨' : t === 'style' ? '🎨' : '🔗'}
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="panel-content">
            {/* TEXT TAB */}
            {tab === 'text' && (
              <div className="tool-section">
                <div className="form-group">
                  <label>Page Title</label>
                  <input className="input-field" value={data.title} onChange={e => update('title', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Recipient Name</label>
                  <input className="input-field" value={data.recipientName} onChange={e => update('recipientName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Occasion</label>
                  <input className="input-field" value={data.occasion} onChange={e => update('occasion', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Your Letter / Message</label>
                  <textarea className="textarea-field" rows={10} value={data.letter} onChange={e => update('letter', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Letter Font</label>
                  <select className="input-field" value={data.customStyles?.letterFontFamily} onChange={e => update('customStyles.letterFontFamily', e.target.value)}>
                    {FONTS.map(f => <option key={f} value={f}>{f.split("'")[1] || f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Letter Font Size</label>
                  <select className="input-field" value={data.customStyles?.letterFontSize} onChange={e => update('customStyles.letterFontSize', e.target.value)}>
                    {FONT_SIZES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Title Size</label>
                  <select className="input-field" value={data.customStyles?.titleFontSize} onChange={e => update('customStyles.titleFontSize', e.target.value)}>
                    {TITLE_SIZES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* PHOTOS TAB */}
            {tab === 'photos' && (
              <div className="tool-section">
                <div className="form-group">
                  <label>Add Photos</label>
                  <input type="file" accept="image/*" multiple onChange={handlePhotoAdd} id="ed-photo" hidden />
                  <label htmlFor="ed-photo" className="photo-drop-label">+ Add Photos</label>
                </div>
                <div className="photo-list">
                  {data.photos?.map((p, i) => (
                    <div key={i} className="photo-list-item">
                      <img src={p.url} alt="" />
                      <div className="photo-list-info">
                        <input
                          className="input-field"
                          placeholder="Caption..."
                          value={p.caption}
                          onChange={e => {
                            const photos = [...data.photos];
                            photos[i] = { ...photos[i], caption: e.target.value };
                            update('photos', photos);
                          }}
                        />
                        <button className="remove-photo" onClick={() => update('photos', data.photos.filter((_,j) => j !== i))}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EFFECTS TAB */}
            {tab === 'effects' && (
              <div className="tool-section">
                <p className="tool-desc">Toggle animations for your surprise page:</p>
                <div className="effects-toggle-list">
                  {EFFECTS_LIST.map(ef => (
                    <div key={ef.key} className="effect-toggle">
                      <span>{ef.emoji} {ef.label}</span>
                      <button
                        className={`toggle-btn ${data.effects?.[ef.key] ? 'on' : 'off'}`}
                        onClick={() => update(`effects.${ef.key}`, !data.effects?.[ef.key])}
                      >
                        {data.effects?.[ef.key] ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STYLE TAB */}
            {tab === 'style' && (
              <div className="tool-section">
                <div className="form-group">
                  <label>Primary Color</label>
                  <div className="color-row">
                    <input type="color" value={data.template?.primaryColor || '#FF6B9D'} onChange={e => update('template.primaryColor', e.target.value)} />
                    <input className="input-field" value={data.template?.primaryColor || '#FF6B9D'} onChange={e => update('template.primaryColor', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Secondary Color</label>
                  <div className="color-row">
                    <input type="color" value={data.template?.secondaryColor || '#C44569'} onChange={e => update('template.secondaryColor', e.target.value)} />
                    <input className="input-field" value={data.template?.secondaryColor || '#C44569'} onChange={e => update('template.secondaryColor', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Background Color</label>
                  <div className="color-row">
                    <input type="color" value={data.template?.bgColor || '#fff5f8'} onChange={e => update('template.bgColor', e.target.value)} />
                    <input className="input-field" value={data.template?.bgColor || '#fff5f8'} onChange={e => update('template.bgColor', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Accent Color</label>
                  <div className="color-row">
                    <input type="color" value={data.template?.accentColor || '#FDCB6E'} onChange={e => update('template.accentColor', e.target.value)} />
                    <input className="input-field" value={data.template?.accentColor || '#FDCB6E'} onChange={e => update('template.accentColor', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Font Family</label>
                  <select className="input-field" value={data.template?.fontFamily} onChange={e => update('template.fontFamily', e.target.value)}>
                    {FONTS.map(f => <option key={f} value={f}>{f.split("'")[1] || f}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* SHARE TAB */}
            {tab === 'share' && (
              <div className="tool-section">
                <div className="share-info">
                  <div className="share-label">🔗 Share Link</div>
                  <div className="share-url">{data.shareUrl}</div>
                  <button className="btn-primary share-copy" onClick={() => { navigator.clipboard.writeText(data.shareUrl); toast.success('Copied!'); }}>
                    Copy Link
                  </button>
                </div>
                <div className="qr-section">
                  <div className="share-label">📱 QR Code</div>
                  {data.shareUrl && (
                    <div className="qr-display">
                      <QRCodeSVG value={data.shareUrl} size={200} includeMargin fgColor="#1a1a2e" />
                    </div>
                  )}
                  <p className="qr-hint">Print this QR code and hide it in a card, gift, or balloon! 🎈</p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right - live preview */}
        <div className="editor-preview-area">
          <div className="preview-label">Live Preview</div>
          <div className="live-preview" style={{ background: data?.template?.bgColor || '#fff5f8' }}>
            <div className="lp-header" style={{ background: `linear-gradient(135deg, ${data?.template?.primaryColor || '#FF6B9D'}, ${data?.template?.secondaryColor || '#C44569'})` }}>
              <h1 style={{ fontFamily: data?.template?.fontFamily, fontSize: data?.customStyles?.titleFontSize || '2.5rem', color: 'white' }}>
                {data?.title || 'Your Title Here'}
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.9)' }}>For {data?.recipientName || 'Someone Special'} · {data?.occasion}</p>
            </div>
            <div className="lp-body">
              {data?.photos?.length > 0 && (
                <div className="lp-photos">
                  {data.photos.slice(0,3).map((p, i) => (
                    <div key={i} className="lp-photo">
                      <img src={p.url} alt={p.caption} />
                      {p.caption && <p>{p.caption}</p>}
                    </div>
                  ))}
                </div>
              )}
              <div className="lp-letter" style={{ fontFamily: data?.customStyles?.letterFontFamily, fontSize: data?.customStyles?.letterFontSize || '16px' }}>
                {data?.letter?.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
              <div className="lp-effects">
                {EFFECTS_LIST.filter(ef => data?.effects?.[ef.key]).map(ef => (
                  <span key={ef.key} className="lp-effect">{ef.emoji}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
