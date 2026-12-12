import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Layout } from './Layout';
import { supabase } from '../supabase/client';
import { Mail, Plus, Trash2, UserPlus } from 'lucide-react';

interface Reviewer {
  id: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  color: string;
  created_at: string;
}

export const CollaboratorsPage: React.FC = () => {
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newReviewer, setNewReviewer] = useState({ name: '', email: '' });

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  useEffect(() => {
    fetchReviewers();
  }, []);

  const fetchReviewers = async () => {
    try {
      const { data, error } = await supabase
        .from('reviewers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviewers(data || []);
    } catch (error) {
      console.error('获取协作者失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddReviewer = async () => {
    if (!newReviewer.name.trim()) return;

    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    try {
      const { data, error } = await supabase
        .from('reviewers')
        .insert({
          name: newReviewer.name.trim(),
          email: newReviewer.email.trim() || null,
          color: randomColor,
          avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`
        })
        .select()
        .single();

      if (error) throw error;

      setReviewers([data, ...reviewers]);
      setNewReviewer({ name: '', email: '' });
      setShowAddForm(false);
    } catch (error) {
      console.error('添加协作者失败:', error);
      alert('添加失败，请重试');
    }
  };

  const handleDeleteReviewer = async (id: string) => {
    if (!confirm('确定要删除这个协作者吗？')) return;

    try {
      const { error } = await supabase
        .from('reviewers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setReviewers(reviewers.filter(r => r.id !== id));
    } catch (error) {
      console.error('删除协作者失败:', error);
      alert('删除失败，请重试');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-slate-950 py-8 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">协作者</h1>
              <p className="text-slate-400">管理参与视频审阅的团队成员</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <UserPlus size={20} />
              添加协作者
            </motion.button>
          </div>

          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-6"
            >
              <h3 className="text-lg font-semibold text-white mb-4">添加新协作者</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    姓名 *
                  </label>
                  <input
                    type="text"
                    value={newReviewer.name}
                    onChange={(e) => setNewReviewer({ ...newReviewer, name: e.target.value })}
                    placeholder="输入姓名"
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    邮箱
                  </label>
                  <input
                    type="email"
                    value={newReviewer.email}
                    onChange={(e) => setNewReviewer({ ...newReviewer, email: e.target.value })}
                    placeholder="输入邮箱（可选）"
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors"
                >
                  取消
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddReviewer}
                  disabled={!newReviewer.name.trim()}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  <Plus size={18} />
                  确认添加
                </motion.button>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviewers.map((reviewer, index) => (
              <motion.div
                key={reviewer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex items-center gap-4 group hover:border-slate-700 transition-colors"
              >
                <img
                  src={reviewer.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reviewer.id}`}
                  alt={reviewer.name}
                  className="w-14 h-14 rounded-full border-2"
                  style={{ borderColor: reviewer.color }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-white truncate">{reviewer.name}</h3>
                  {reviewer.email && (
                    <div className="flex items-center gap-1 text-sm text-slate-500">
                      <Mail size={14} />
                      <span className="truncate">{reviewer.email}</span>
                    </div>
                  )}
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDeleteReviewer(reviewer.id)}
                  className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </motion.button>
              </motion.div>
            ))}
          </div>

          {reviewers.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus size={40} className="text-slate-600" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">还没有协作者</h3>
              <p className="text-slate-400 mb-4">添加团队成员一起审阅视频</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                添加协作者
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};
