import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'react-toastify';
import './QwishaAI.css';

export default function QwishaAI() {
  const navigate = useNavigate();

  const [messages, setMessages]     = useState([]);
  const [stepIndex, setStepIndex]   = useState(0);
  const [collected, setCollected]   = useState({});
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [generating, setGenerating] = useState(false);
  const [result, setResult]         = useState(null);

  const chatEndRef = useRef();
  const inputRef   = useRef();

  // Kick off first question on mount
  useEffect(() => {
    startChat();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, generating]);

  const startChat = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/ai/chat', { message: '', stepIndex: 0, collected: {} });
      setMessages([{ role: 'ai', text: res.data.reply }]);
      setStepIndex(res.data.stepIndex);
      setCollected(res.data.collected);
    } catch (err) {
      toast.error('Failed to start chat');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || generating) return;
    setInput('');

    // Show user message
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const res = await axios.post('/api/ai/chat', {
        message: text,
        stepIndex,
        collected
      });

      const { reply, stepIndex: nextStep, collected: newData, readyToGenerate } = res.data;
      setStepIndex(nextStep);
      setCollected(newData);
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);

      if (readyToGenerate) {
        await generatePage(newData);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const generatePage = async (data) => {
    setGenerating(true);
    setMessages(prev => [...prev, {
      role: 'ai', isStatus: true,
      text: '🎨 Building your surprise page... just a moment! ✨'
    }]);

    try {
      const res = await axios.post('/api/ai/generate', { collected: data });
      const { shareUrl, qrCode, surprise } = res.data;
      setResult({ shareUrl, qrCode, surpriseId: surprise._id });
      setMessages(prev => [...prev, {
        role: 'ai', isResult: true,
        text: `🎊 Done! Your surprise page for **${data.recipientName}** is live!\n\nShare the link or scan the QR code below. 💕`
      }]);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
      setMessages(prev => [...prev, { role: 'ai', text: '❌ Something went wrong. Please try again.' }]);
    } finally {
      setGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const copyLink  = () => { navigator.clipboard.writeText(result.shareUrl); toast.success('Link copied! 🔗'); };
  const openPage  = () => window.open(result.shareUrl, '_blank');

  // Progress bar
  const totalSteps = 12;
  const progress   = Math.min(100, Math.round((stepIndex / totalSteps) * 100));

  const formatText = (text) =>
    text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <p key={i}>
          {parts.map((p, k) => k % 2 === 1 ? <strong key={k}>{p}</strong> : p)}
        </p>
      );
    });

  return (
    <div className="ai-page">
      {/* Header */}
      <div className="ai-header">
        <button className="ai-back" onClick={() => navigate('/dashboard')}>← Dashboard</button>
        <div className="ai-title">
          <span className="logo-q">Q</span>wisha AI
          <span className="ai-badge">✨ No API key needed</span>
        </div>
      </div>

      {/* Progress bar */}
      {!result && (
        <div className="progress-bar-wrap">
          <div className="progress-bar-fill" style={{ width: progress + '%' }} />
          <span className="progress-label">{progress < 100 ? `Step ${stepIndex} of ${totalSteps}` : 'Generating...'}</span>
        </div>
      )}

      <div className="chat-layout">
        {/* Chat */}
        <div className="chat-col">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble-wrap ${m.role}`}>
                {m.role === 'ai' && <div className="ai-avatar-sm">Q</div>}
                <div className={`chat-bubble ${m.role} ${m.isStatus ? 'status' : ''} ${m.isResult ? 'result' : ''}`}>
                  {formatText(m.text)}
                  {m.isResult && result && (
                    <div className="result-actions">
                      <button className="btn-primary result-btn" onClick={openPage}>👁 Open Surprise</button>
                      <button className="btn-secondary result-btn" onClick={copyLink}>🔗 Copy Link</button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(loading || generating) && (
              <div className="chat-bubble-wrap ai">
                <div className="ai-avatar-sm">Q</div>
                <div className="chat-bubble ai">
                  <div className="typing-dots"><span /><span /><span /></div>
                  {generating && <p className="generating-label">✨ Building your page...</p>}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* QR strip */}
          {result && (
            <div className="result-qr-inline">
              <div className="qr-box">
                <QRCodeSVG value={result.shareUrl} size={130} includeMargin fgColor="#1a1a2e" />
              </div>
              <div className="qr-info">
                <p className="qr-label">Surprise is live! 🎊</p>
                <p className="qr-url">{result.shareUrl}</p>
                <div className="qr-btns">
                  <button className="btn-primary qr-action" onClick={openPage}>Open 👁</button>
                  <button className="btn-secondary qr-action" onClick={copyLink}>Copy 🔗</button>
                </div>
              </div>
            </div>
          )}

          {/* Input or Done bar */}
          {!result ? (
            <div className="chat-input-area">
              <div className="input-row">
                <textarea
                  ref={inputRef}
                  className="chat-input"
                  rows={2}
                  placeholder="Type your answer… (Enter to send)"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading || generating}
                />
                <button
                  className="send-btn"
                  onClick={sendMessage}
                  disabled={loading || generating || !input.trim()}
                >
                  {loading || generating ? '…' : '✨'}
                </button>
              </div>
            </div>
          ) : (
            <div className="chat-done-bar">
              <span>🎉 Surprise created!</span>
              <button className="btn-primary" onClick={() => navigate('/dashboard')}>My Dashboard</button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="ai-sidebar">
          {!result ? (
            <>
              <div className="sidebar-card">
                <h3>💡 How it works</h3>
                <div className="how-steps">
                  {[
                    ['Answer the questions', 'I\'ll ask you about the person, memories, and preferences — one at a time'],
                    ['Page is built for you', 'I use your answers to write the letter, timeline and design the page'],
                    ['Get Link + QR Code', 'Share it or hide a QR code in their birthday card 🎁'],
                  ].map(([title, desc], i) => (
                    <div key={i} className={`how-step ${i === 0 ? 'active' : ''}`}>
                      <span className="how-n">{i + 1}</span>
                      <div><strong>{title}</strong><p>{desc}</p></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sidebar-card tips">
                <h3>✍️ For best results</h3>
                <ul>
                  <li>Answer honestly — the more detail, the more personal the letter</li>
                  <li>Share real memories, not generic ones</li>
                  <li>Describe your feelings in your own words</li>
                  <li>Pick effects that match the vibe 🎈</li>
                </ul>
              </div>

              {stepIndex > 0 && (
                <div className="sidebar-card progress-card">
                  <h3>📋 Progress</h3>
                  <div className="prog-bar-big">
                    <div className="prog-fill-big" style={{ width: progress + '%' }} />
                  </div>
                  <p className="prog-text">{progress}% complete</p>
                  {collected.recipientName && <p className="prog-detail">For: <strong>{collected.recipientName}</strong></p>}
                  {collected.occasion      && <p className="prog-detail">Occasion: <strong>{collected.occasion}</strong></p>}
                </div>
              )}
            </>
          ) : (
            <div className="sidebar-card result-sidebar">
              <h3>🎊 Your Surprise is Live!</h3>
              <div className="qr-large">
                <QRCodeSVG value={result.shareUrl} size={200} includeMargin fgColor="#1a1a2e" />
              </div>
              <p className="qr-hint">Print this QR and hide it in a birthday card! 🎁</p>
              <div className="result-url">{result.shareUrl}</div>
              <button className="btn-primary full-btn" onClick={openPage}>👁 Preview Page</button>
              <button className="btn-secondary full-btn" onClick={copyLink}>🔗 Copy Link</button>
              <button className="btn-secondary full-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
