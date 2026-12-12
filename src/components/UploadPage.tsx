import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { VideoUploader } from './VideoUploader';
import { Layout } from './Layout';

export const UploadPage: React.FC = () => {
  const navigate = useNavigate();

  const handleUploadSuccess = (videoId: string) => {
    navigate(`/review/${videoId}`);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-slate-950 py-12 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">上传视频</h1>
            <p className="text-slate-400">上传您的视频文件开始协同审阅</p>
          </div>
          <VideoUploader
            onUploadSuccess={handleUploadSuccess}
            onCancel={() => navigate('/')}
          />
        </motion.div>
      </div>
    </Layout>
  );
};
