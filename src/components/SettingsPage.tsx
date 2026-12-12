import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from './Layout';
import { Palette, Bell, Shield, Globe } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('appearance');

  const tabs = [
    { id: 'appearance', label: '外观', icon: Palette },
    { id: 'notifications', label: '通知', icon: Bell },
    { id: 'privacy', label: '隐私', icon: Shield },
    { id: 'language', label: '语言', icon: Globe },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-slate-950 py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-6">设置</h1>

          <div className="flex gap-6">
            <div className="w-48 flex-shrink-0">
              <div className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <motion.button
                      key={tab.id}
                      whileHover={{ x: 2 }}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                        ${activeTab === tab.id
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }
                      `}
                    >
                      <Icon size={18} />
                      <span>{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-900 rounded-xl border border-slate-800 p-6"
              >
                {activeTab === 'appearance' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-white">外观设置</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <div>
                          <p className="text-white font-medium">深色模式</p>
                          <p className="text-sm text-slate-500">使用深色主题</p>
                        </div>
                        <div className="w-12 h-6 bg-blue-500 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <div>
                          <p className="text-white font-medium">紧凑模式</p>
                          <p className="text-sm text-slate-500">减小界面元素间距</p>
                        </div>
                        <div className="w-12 h-6 bg-slate-700 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 w-4 h-4 bg-slate-500 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-white">通知设置</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <div>
                          <p className="text-white font-medium">新评论通知</p>
                          <p className="text-sm text-slate-500">当有人添加评论时通知我</p>
                        </div>
                        <div className="w-12 h-6 bg-blue-500 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <div>
                          <p className="text-white font-medium">邮件通知</p>
                          <p className="text-sm text-slate-500">接收邮件摘要</p>
                        </div>
                        <div className="w-12 h-6 bg-slate-700 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 w-4 h-4 bg-slate-500 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'privacy' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-white">隐私设置</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-3 border-b border-slate-800">
                        <div>
                          <p className="text-white font-medium">公开评论</p>
                          <p className="text-sm text-slate-500">允许所有人查看我的评论</p>
                        </div>
                        <div className="w-12 h-6 bg-blue-500 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'language' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-white">语言设置</h2>
                    <div className="space-y-4">
                      <div className="py-3 border-b border-slate-800">
                        <p className="text-white font-medium mb-2">界面语言</p>
                        <select className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500">
                          <option>简体中文</option>
                          <option>繁體中文</option>
                          <option>English</option>
                          <option>日本語</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
