import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Film, Play, MessageSquare, Users, Clock, Shield, Zap, ArrowRight, CheckCircle, Star, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const GlitchText: React.FC<{ children: string; className?: string }> = ({ children, className }) => {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <span 
        className="absolute top-0 left-0 -z-10 text-[#00ffc8] opacity-70"
        style={{
          animation: 'glitch-cyan 3s infinite linear',
          clipPath: 'inset(0 0 50% 0)',
          transform: 'translateX(-2px)'
        }}
      >
        {children}
      </span>
      <span 
        className="absolute top-0 left-0 -z-10 text-[#7000ff] opacity-70"
        style={{
          animation: 'glitch-purple 3s infinite linear',
          clipPath: 'inset(50% 0 0 0)',
          transform: 'translateX(2px)'
        }}
      >
        {children}
      </span>
      <style>{`
        @keyframes glitch-cyan {
          0%, 90%, 100% { transform: translateX(0); }
          92% { transform: translateX(-3px); }
          94% { transform: translateX(2px); }
          96% { transform: translateX(-1px); }
        }
        @keyframes glitch-purple {
          0%, 90%, 100% { transform: translateX(0); }
          91% { transform: translateX(3px); }
          93% { transform: translateX(-2px); }
          95% { transform: translateX(1px); }
        }
      `}</style>
    </span>
  );
};

const NeonBorder: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  return (
    <div 
      className={`relative ${className}`}
      style={{
        border: '2px solid #7000ff',
        boxShadow: '0 0 15px rgba(112,0,255,0.4), inset 0 0 15px rgba(112,0,255,0.2)'
      }}
    >
      {children}
    </div>
  );
};

const SectionLabel: React.FC<{ children: string; color?: 'cyan' | 'purple' | 'magenta' }> = ({ children, color = 'purple' }) => {
  const colorMap = {
    cyan: '#00ffc8',
    purple: '#7000ff',
    magenta: '#ff007f'
  };
  return (
    <span 
      className="text-sm uppercase tracking-[4px] font-semibold"
      style={{ color: colorMap[color] }}
    >
      {children}
    </span>
  );
};

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut, loading } = useAuth();
  const [activeSection, setActiveSection] = useState(0);

  const sections = ['hero', 'features', 'workflow', 'stats', 'access'];

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const newSection = Math.round(scrollY / windowHeight);
      setActiveSection(Math.min(newSection, sections.length - 1));
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (index: number) => {
    window.scrollTo({
      top: index * window.innerHeight,
      behavior: 'smooth'
    });
  };

  const features = [
    {
      icon: Play,
      label: 'STAGE 01 // TIMESTAMP',
      title: '精准时间戳评论',
      description: '在视频的任意时间点添加评论，精准定位反馈位置'
    },
    {
      icon: Users,
      label: 'STAGE 02 // SYNC',
      title: '多人协同审阅',
      description: '邀请团队成员一起审阅，实时同步每个人的意见'
    },
    {
      icon: MessageSquare,
      label: 'STAGE 03 // TRACK',
      title: ' threaded 讨论',
      description: '支持回复和讨论，让沟通更有条理'
    },
    {
      icon: Clock,
      label: 'STAGE 04 // STATUS',
      title: '审阅状态追踪',
      description: '标记评论状态：待处理 // 已修改 // 已确认'
    },
    {
      icon: Shield,
      label: 'STAGE 05 // SECURE',
      title: '安全分享',
      description: '生成分享链接，控制访问权限和有效期'
    },
    {
      icon: Zap,
      label: 'STAGE 06 // REALTIME',
      title: '实时同步',
      description: '所有评论和状态实时同步，无需刷新页面'
    }
  ];

  const testimonials = [
    {
      name: '张导演',
      role: '影视制作人',
      content: 'VideoReview 让我们的后期审片效率提升了 3 倍，再也不用反复导出视频发微信了。',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang'
    },
    {
      name: '李剪辑',
      role: '视频剪辑师',
      content: '时间戳评论功能太棒了，客户可以直接在画面上标注修改意见，沟通零误差。',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li'
    },
    {
      name: '王监制',
      role: '广告监制',
      content: '多人协同功能让我们的团队配合更默契，项目进度一目了然。',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wang'
    }
  ];

  const workflow = [
    { step: '01', label: 'UPLOAD // 上传', title: '上传视频', desc: '支持 MP4、WebM、MOV 等主流格式，最大支持 5GB' },
    { step: '02', label: 'SHARE // 分享', title: '邀请协作者', desc: '生成分享链接或邀请团队成员加入审阅' },
    { step: '03', label: 'REVIEW // 审阅', title: '开始审阅', desc: '在时间轴上添加评论，实时同步讨论进度' }
  ];

  return (
    <div 
      className="min-h-screen overflow-y-auto"
      style={{ 
        backgroundColor: '#0a0a0c',
        scrollSnapType: 'y mandatory'
      }}
    >
      {/* Background Grid & Gradient Mesh */}
      <div className="fixed inset-0 pointer-events-none">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />
        <div 
          className="absolute w-[600px] h-[600px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(112,0,255,0.25) 0%, transparent 50%)',
            top: '20%',
            left: '80%'
          }}
        />
        <div 
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0,255,200,0.15) 0%, transparent 50%)',
            top: '80%',
            left: '20%'
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-8 py-6">
        <div className="flex items-center justify-between">
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div 
              className="w-10 h-10 flex items-center justify-center"
              style={{ 
                border: '2px solid #7000ff',
                boxShadow: '0 0 15px rgba(112,0,255,0.4)'
              }}
            >
              <Film size={24} className="text-white" />
            </div>
            <span 
              className="text-xl font-bold uppercase tracking-wider"
              style={{ 
                color: '#ffffff',
                textShadow: '0 0 10px #00ffc8, 0 0 20px #00ffc8'
              }}
            >
              VIDEOREVIEW
            </span>
          </motion.div>
          
          <motion.div
            className="flex items-center gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {!loading && isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ border: '2px solid #00ffc8' }}
                  >
                    <User size={16} style={{ color: '#00ffc8' }} />
                  </div>
                  <span style={{ color: '#ffffff' }} className="text-sm font-medium">
                    {user?.email?.split('@')[0]}
                  </span>
                </div>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-4 py-2 text-white font-semibold text-sm transition-all duration-300"
                  style={{
                    backgroundColor: '#7000ff',
                    boxShadow: '0 0 15px rgba(112,0,255,0.4)'
                  }}
                >
                  进入控制台
                </button>
                <button
                  onClick={() => signOut()}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-white/80 hover:text-white transition-colors uppercase tracking-wider text-sm font-semibold"
                >
                  登录
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-6 py-3 text-white font-semibold uppercase tracking-wider text-sm transition-all duration-300"
                  style={{
                    backgroundColor: '#7000ff',
                    boxShadow: '0 0 20px rgba(112,0,255,0.5)',
                    border: '1px solid #7000ff'
                  }}
                >
                  免费注册
                </button>
              </>
            )}
          </motion.div>
        </div>
      </nav>

      {/* Right Side Nav Dots */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-4">
        {sections.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollToSection(index)}
            className="w-3 h-3 rounded-full transition-all duration-300"
            style={{
              backgroundColor: activeSection === index ? '#00ffc8' : 'rgba(255,255,255,0.3)',
              boxShadow: activeSection === index ? '0 0 10px #00ffc8, 0 0 20px #00ffc8' : 'none'
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <section 
        className="h-screen flex items-center justify-center relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        <div className="max-w-6xl mx-auto px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SectionLabel color="cyan">专业视频协同审阅平台</SectionLabel>
          </motion.div>

          <motion.h1
            className="mt-8 mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span 
              className="block text-5xl sm:text-6xl lg:text-7xl font-bold uppercase leading-none tracking-tight"
              style={{ 
                color: '#ffffff',
                textShadow: '4px 4px 0 #7000ff, 0 0 30px rgba(112,0,255,0.5)'
              }}
            >
              <GlitchText>让视频审阅</GlitchText>
            </span>
            <span 
              className="block text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-none tracking-tight mt-6"
              style={{ color: '#ff007f' }}
            >
              更高效、更精准
            </span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl max-w-2xl mx-auto mb-12"
            style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            告别反复导出、微信传视频的低效沟通方式
            <br />
            使用时间戳评论、多人协同、状态追踪，让视频审阅像文档批注一样简单
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <button 
              onClick={() => navigate('/register')}
              className="group px-10 py-5 font-bold uppercase tracking-wider text-lg transition-all duration-300"
              style={{ 
                backgroundColor: '#00ffc8',
                color: '#0a0a0c',
                boxShadow: '0 0 30px rgba(0,255,200,0.5)'
              }}
            >
              免费开始使用
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="px-10 py-5 text-white font-semibold uppercase tracking-wider text-lg transition-all duration-300"
              style={{ 
                backgroundColor: 'rgba(10,10,12,0.8)',
                border: '1px solid rgba(112,0,255,0.5)',
                backdropFilter: 'blur(10px)'
              }}
            >
              已有账号？登录
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="text-center">
              <div 
                className="text-3xl font-bold"
                style={{ color: '#00ffc8', textShadow: '0 0 10px #00ffc8' }}
              >
                10K+
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm uppercase tracking-wider mt-1">
                活跃用户
              </div>
            </div>
            <div className="text-center">
              <div 
                className="text-3xl font-bold"
                style={{ color: '#00ffc8', textShadow: '0 0 10px #00ffc8' }}
              >
                50K+
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm uppercase tracking-wider mt-1">
                审阅视频
              </div>
            </div>
            <div className="text-center">
              <div 
                className="text-3xl font-bold"
                style={{ color: '#00ffc8', textShadow: '0 0 10px #00ffc8' }}
              >
                1M+
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm uppercase tracking-wider mt-1">
                评论数量
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section 
        className="min-h-screen py-20 flex items-center justify-center relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        <div className="max-w-6xl mx-auto px-8 w-full">
          <motion.div
            className="mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SectionLabel color="magenta">为什么选择 VideoReview？</SectionLabel>
            <h2 
              className="text-5xl sm:text-6xl lg:text-7xl font-bold uppercase mt-4"
              style={{ 
                color: '#ffffff',
                textShadow: '4px 4px 0 #7000ff'
              }}
            >
              核心功能
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <NeonBorder className="p-6 h-full group hover:scale-[1.02] transition-transform duration-300">
                  <div 
                    className="w-12 h-12 flex items-center justify-center mb-4"
                    style={{ 
                      border: '1px solid #00ffc8',
                      boxShadow: '0 0 10px rgba(0,255,200,0.3)'
                    }}
                  >
                    <feature.icon size={24} style={{ color: '#00ffc8' }} />
                  </div>
                  <div 
                    className="text-xs uppercase tracking-[4px] mb-2"
                    style={{ color: '#7000ff' }}
                  >
                    {feature.label}
                  </div>
                  <h3 
                    className="text-xl font-bold uppercase mb-2"
                    style={{ color: '#ffffff' }}
                  >
                    {feature.title}
                  </h3>
                  <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, fontSize: '14px' }}>
                    {feature.description}
                  </p>
                </NeonBorder>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section 
        className="min-h-screen py-20 flex items-center justify-center relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        <div className="max-w-6xl mx-auto px-8 w-full">
          <motion.div
            className="mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SectionLabel color="cyan">三步开始审阅</SectionLabel>
            <h2 
              className="text-5xl sm:text-6xl lg:text-7xl font-bold uppercase mt-4"
              style={{ 
                color: '#ffffff',
                textShadow: '4px 4px 0 #7000ff'
              }}
            >
              简单上手
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {workflow.map((item, index) => (
              <motion.div
                key={item.step}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <div 
                  className="w-20 h-20 mx-auto mb-6 flex items-center justify-center"
                  style={{
                    border: '2px solid #00ffc8',
                    boxShadow: '0 0 20px rgba(0,255,200,0.4)'
                  }}
                >
                  <span 
                    className="text-3xl font-bold"
                    style={{ color: '#00ffc8' }}
                  >
                    {item.step}
                  </span>
                </div>
                <div 
                  className="text-xs uppercase tracking-[4px] mb-2"
                  style={{ color: '#7000ff' }}
                >
                  {item.label}
                </div>
                <h3 
                  className="text-2xl font-bold uppercase mb-2"
                  style={{ color: '#ffffff' }}
                >
                  {item.title}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.8)' }}>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section 
        className="min-h-screen py-20 flex items-center justify-center relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        <div className="max-w-6xl mx-auto px-8 w-full">
          <motion.div
            className="mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SectionLabel color="magenta">用户怎么说</SectionLabel>
            <h2 
              className="text-5xl sm:text-6xl lg:text-7xl font-bold uppercase mt-4"
              style={{ 
                color: '#ffffff',
                textShadow: '4px 4px 0 #7000ff'
              }}
            >
              真实反馈
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <NeonBorder className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <img 
                      src={item.avatar} 
                      alt={item.name} 
                      className="w-12 h-12 rounded-full"
                      style={{ border: '2px solid #7000ff' }}
                    />
                    <div>
                      <div 
                        className="font-bold uppercase"
                        style={{ color: '#ffffff' }}
                      >
                        {item.name}
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>
                        {item.role}
                      </div>
                    </div>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
                    {item.content}
                  </p>
                  <div className="flex gap-1 mt-4">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={16} 
                        style={{ color: '#00ffc8' }} 
                        fill="#00ffc8"
                      />
                    ))}
                  </div>
                </NeonBorder>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="h-screen flex items-center justify-center relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        <div className="max-w-4xl mx-auto px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SectionLabel color="cyan">准备好提升审阅效率了吗？</SectionLabel>
            <h2 
              className="text-5xl sm:text-6xl lg:text-7xl font-bold uppercase mt-4 mb-6"
              style={{ 
                color: '#ffffff',
                textShadow: '4px 4px 0 #7000ff'
              }}
            >
              加入数千个视频制作团队
            </h2>
            <p 
              className="text-lg mb-12 max-w-2xl mx-auto"
              style={{ color: 'rgba(255,255,255,0.8)' }}
            >
              体验更高效的协同审阅方式
            </p>
            <button 
              onClick={() => navigate('/register')}
              className="px-12 py-6 text-white font-bold uppercase tracking-wider text-xl transition-all duration-300"
              style={{ 
                backgroundColor: '#7000ff',
                boxShadow: '0 0 40px rgba(112,0,255,0.6)',
                border: '2px solid #7000ff'
              }}
            >
              免费注册
            </button>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <span className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: '#00ffc8' }} />
                免费试用
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: '#00ffc8' }} />
                无需信用卡
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: '#00ffc8' }} />
                随时取消
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="py-12"
        style={{ 
          borderTop: '1px solid rgba(112,0,255,0.3)',
          backgroundColor: 'rgba(10,10,12,0.8)'
        }}
      >
        <div className="max-w-6xl mx-auto px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 flex items-center justify-center"
                style={{ border: '1px solid #7000ff' }}
              >
                <Film size={18} className="text-white" />
              </div>
              <span 
                className="text-lg font-bold uppercase tracking-wider"
                style={{ color: '#ffffff' }}
              >
                VIDEOREVIEW
              </span>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm">
              © 2026 VideoReview. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <button 
                onClick={() => navigate('/login')} 
                className="text-white/50 hover:text-white transition-colors text-sm"
              >
                登录
              </button>
              <button 
                onClick={() => navigate('/register')} 
                className="text-white/50 hover:text-white transition-colors text-sm"
              >
                注册
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
