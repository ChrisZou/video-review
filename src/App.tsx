import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from './components/Layout';
import { VideoList } from './components/VideoList';
import { VideoUploader } from './components/VideoUploader';
import { VideoReview } from './components/VideoReview';
import { SharedVideoReview } from './components/SharedVideoReview';
import { UploadPage } from './components/UploadPage';
import { CollaboratorsPage } from './components/CollaboratorsPage';
import { SettingsPage } from './components/SettingsPage';
import { AuthPage } from './components/AuthPage';
import { LandingPage } from './components/LandingPage';
import { Film, Plus } from 'lucide-react';

function HomePage() {
  const [showUploader, setShowUploader] = useState(false);

  return (
    <Layout requireAuth={false}>
      <div className="relative">
        <VideoList
          onSelectVideo={(videoId) => {
            window.location.hash = `/review/${videoId}`;
          }}
          onUploadClick={() => setShowUploader(true)}
        />
        {showUploader && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <VideoUploader
              onUploadSuccess={(videoId) => {
                setShowUploader(false);
                window.location.hash = `/review/${videoId}`;
              }}
              onCancel={() => setShowUploader(false)}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}

function LandingPageWrapper() {
  return <LandingPage />;
}

function NotFoundPage() {
  return (
    <Layout requireAuth={false}>
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Film size={48} className="text-slate-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">404</h1>
          <p className="text-slate-400 mb-6">页面不存在</p>
          <a
            href="#/"
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-colors inline-flex items-center gap-2"
          >
            <Plus size={20} />
            返回首页
          </a>
        </motion.div>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPageWrapper />} />
        <Route path="/dashboard" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/review/:videoId" element={<VideoReview />} />
        <Route path="/share/:shareToken" element={<SharedVideoReview />} />
        <Route path="/collaborators" element={<CollaboratorsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
