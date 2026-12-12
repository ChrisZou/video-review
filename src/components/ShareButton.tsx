import React, { useState, useEffect } from 'react';
import { Share2, Link2, Check, X, Clock } from 'lucide-react';
import { useVideoShare } from '../hooks/useVideoShare';

interface ShareButtonProps {
  videoId: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({ videoId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expiresInDays, setExpiresInDays] = useState<number | null>(null);
  const { createShareLink, generateShareUrl, loading } = useVideoShare();
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleCreateShare = async () => {
    const share = await createShareLink(videoId, expiresInDays || undefined);
    if (share) {
      const url = generateShareUrl(share.token);
      setShareUrl(url);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setShareUrl(null);
    setCopied(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Share2 size={16} />
        分享
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Share2 size={16} />
        分享
      </button>

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={handleClose}
        />
        <div
          style={{
            position: 'relative',
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '448px',
            margin: '0 24px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Share2 size={20} color="#3b82f6" />
              分享视频
            </h3>
            <button
              onClick={handleClose}
              style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>

          {!shareUrl ? (
            <>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
                创建分享链接，任何人都可以通过链接查看和评论此视频
              </p>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: 500, marginBottom: '8px', display: 'block' }}>
                  链接有效期
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { label: '永久', value: null },
                    { label: '7天', value: 7 },
                    { label: '30天', value: 30 },
                  ].map((option) => (
                    <button
                      key={option.label}
                      onClick={() => setExpiresInDays(option.value)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 500,
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        backgroundColor: expiresInDays === option.value ? '#3b82f6' : '#334155',
                        color: expiresInDays === option.value ? '#fff' : '#cbd5e1',
                      }}
                    >
                      {option.value && <Clock size={14} />}
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateShare}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: loading ? '#334155' : '#3b82f6',
                  color: '#fff',
                  fontWeight: 500,
                  borderRadius: '8px',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                {loading ? (
                  <div style={{ width: '20px', height: '20px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                ) : (
                  <>
                    <Link2 size={18} />
                    生成分享链接
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: 500, marginBottom: '8px', display: 'block' }}>
                  分享链接
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#94a3b8',
                      fontSize: '14px',
                    }}
                  />
                  <button
                    onClick={handleCopy}
                    style={{
                      padding: '12px 16px',
                      backgroundColor: copied ? '#22c55e' : '#3b82f6',
                      color: '#fff',
                      fontWeight: 500,
                      borderRadius: '8px',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    {copied ? <Check size={18} /> : <Link2 size={18} />}
                    {copied ? '已复制' : '复制'}
                  </button>
                </div>
              </div>

              <p style={{ color: '#64748b', fontSize: '12px' }}>
                任何人都可以通过此链接访问视频并发表评论
              </p>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};
