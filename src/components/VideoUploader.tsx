import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Film, CheckCircle, AlertCircle, Link } from 'lucide-react';
import { supabase } from '../supabase/client';

interface VideoUploaderProps {
  onUploadSuccess?: (videoId: string) => void;
  onCancel?: () => void;
}

interface UploadState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  progress: number;
  message: string;
  uploadedBytes: number;
  totalBytes: number;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  onUploadSuccess,
  onCancel
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [useExternalUrl, setUseExternalUrl] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
    message: '',
    uploadedBytes: 0,
    totalBytes: 0
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const validateFile = (file: File): boolean => {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'];
    if (!allowedTypes.includes(file.type)) {
      setUploadState({
        status: 'error',
        progress: 0,
        message: '不支持的文件格式，请上传 MP4、WebM 或 MOV 格式的视频',
        uploadedBytes: 0,
        totalBytes: 0
      });
      return false;
    }
    if (file.size > 5 * 1024 * 1024 * 1024) {
      setUploadState({
        status: 'error',
        progress: 0,
        message: '文件大小超过 5GB 限制',
        uploadedBytes: 0,
        totalBytes: 0
      });
      return false;
    }
    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
        setUploadState({ status: 'idle', progress: 0, message: '', uploadedBytes: 0, totalBytes: 0 });
      }
    }
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
        setUploadState({ status: 'idle', progress: 0, message: '', uploadedBytes: 0, totalBytes: 0 });
      }
    }
  }, []);

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        resolve(Math.round(video.duration));
      };
      video.onerror = () => {
        resolve(0);
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const generateThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      video.preload = 'metadata';
      video.crossOrigin = 'anonymous';

      video.onloadedmetadata = () => {
        video.currentTime = Math.min(video.duration * 0.1, 1);
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.8);
        URL.revokeObjectURL(video.src);
        resolve(thumbnailUrl);
      };

      video.onerror = () => {
        resolve('');
      };

      video.src = URL.createObjectURL(file);
    });
  };

  const uploadWithProgress = async (
    file: File,
    fileName: string,
    onProgress: (progress: number, uploadedBytes: number, totalBytes: number) => void
  ): Promise<{ url: string; duration: number; thumbnail: string }> => {
    const filePath = `${fileName}`;

    try {
      onProgress(5, 0, file.size);

      const duration = await getVideoDuration(file);
      onProgress(15, file.size * 0.1, file.size);

      const thumbnail = await generateThumbnail(file);
      onProgress(25, file.size * 0.2, file.size);

      const reader = new FileReader();
      const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(new Error('读取文件失败'));
        reader.readAsArrayBuffer(file);
      });

      onProgress(40, file.size * 0.4, file.size);

      const { data, error: uploadError } = await supabase.storage
        .from('videos')
        .upload(filePath, arrayBuffer, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        throw new Error(`存储上传失败: ${uploadError.message || '未知错误'}`);
      }

      onProgress(90, file.size * 0.9, file.size);

      const { data: urlData } = supabase.storage
        .from('videos')
        .getPublicUrl(filePath);

      onProgress(100, file.size, file.size);

      return { url: urlData?.publicUrl || '', duration, thumbnail };
    } catch (err: any) {
      throw new Error(`上传异常: ${err.message}`);
    }
  };

  const handleSaveVideo = async () => {
    if (!title.trim()) return;

    try {
      if (useExternalUrl) {
        if (!videoUrl.trim()) {
          setUploadState({
            status: 'error',
            progress: 0,
            message: '请输入视频链接',
            uploadedBytes: 0,
            totalBytes: 0
          });
          return;
        }

        setUploadState({ status: 'processing', progress: 50, message: '正在保存视频信息...', uploadedBytes: 0, totalBytes: 0 });

        const { data: { user } } = await supabase.auth.getUser();
        const { data: videoData, error: dbError } = await supabase
          .from('videos')
          .insert({
            title: title.trim(),
            url: videoUrl.trim(),
            duration: 0,
            thumbnail_url: '',
            status: 'ready',
            user_id: user?.id
          })
          .select()
          .single();

        if (dbError) throw dbError;

        setUploadState({ status: 'success', progress: 100, message: '上传成功！', uploadedBytes: 0, totalBytes: 0 });
        setTimeout(() => {
          onUploadSuccess?.(videoData.id);
        }, 800);
      } else {
        if (!selectedFile) {
          setUploadState({
            status: 'error',
            progress: 0,
            message: '请选择视频文件',
            uploadedBytes: 0,
            totalBytes: 0
          });
          return;
        }

        setUploadState({
          status: 'uploading',
          progress: 0,
          message: '准备上传...',
          uploadedBytes: 0,
          totalBytes: selectedFile.size
        });

        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

        const result = await uploadWithProgress(
          selectedFile,
          fileName,
          (progress, uploadedBytes, totalBytes) => {
            setUploadState(prev => ({
              ...prev,
              progress,
              uploadedBytes,
              totalBytes,
              message: `正在上传... ${progress}%`
            }));
          }
        );

        setUploadState({ status: 'processing', progress: 95, message: '正在保存视频信息...', uploadedBytes: selectedFile.size, totalBytes: selectedFile.size });

        const { data: { user } } = await supabase.auth.getUser();
        const { data: videoData, error: dbError } = await supabase
          .from('videos')
          .insert({
            title: title.trim(),
            url: result.url,
            duration: result.duration,
            thumbnail_url: result.thumbnail,
            status: 'ready',
            user_id: user?.id
          })
          .select()
          .single();

        if (dbError) throw dbError;

        setUploadState({ status: 'success', progress: 100, message: '上传成功！', uploadedBytes: selectedFile.size, totalBytes: selectedFile.size });
        setTimeout(() => {
          onUploadSuccess?.(videoData.id);
        }, 800);
      }
    } catch (error: any) {
      console.error('Save error:', error);
      setUploadState({
        status: 'error',
        progress: 0,
        message: error.message || '保存失败，请重试',
        uploadedBytes: 0,
        totalBytes: 0
      });
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setVideoUrl('');
    setTitle('');
    setUploadState({ status: 'idle', progress: 0, message: '', uploadedBytes: 0, totalBytes: 0 });
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatSpeed = (bytesPerSecond: number): string => {
    if (bytesPerSecond === 0) return '0 KB/s';
    const k = 1024;
    if (bytesPerSecond < k) return bytesPerSecond + ' B/s';
    if (bytesPerSecond < k * k) return (bytesPerSecond / k).toFixed(1) + ' KB/s';
    return (bytesPerSecond / (k * k)).toFixed(1) + ' MB/s';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-slate-900 rounded-2xl border border-slate-800 p-8 max-w-2xl mx-auto"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Film className="text-blue-500" size={28} />
          上传视频
        </h2>
        {onCancel && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onCancel}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </motion.button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => {
            setUseExternalUrl(false);
            clearSelection();
          }}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
            !useExternalUrl
              ? 'bg-blue-500 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          上传文件
        </button>
        <button
          onClick={() => {
            setUseExternalUrl(true);
            clearSelection();
          }}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
            useExternalUrl
              ? 'bg-blue-500 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          外部链接
        </button>
      </div>

      <AnimatePresence mode="wait">
        {uploadState.status === 'success' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center py-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle size={40} className="text-green-500" />
            </motion.div>
            <h3 className="text-xl font-semibold text-white mb-2">上传成功！</h3>
            <p className="text-slate-400">视频已保存，正在跳转...</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {useExternalUrl ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    视频链接
                  </label>
                  <div className="flex items-center gap-2">
                    <Link size={18} className="text-slate-500" />
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://example.com/video.mp4"
                      className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    支持直接输入视频文件 URL
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    视频标题 *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="输入视频标题"
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {!selectedFile ? (
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                    className={`
                      relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
                      transition-all duration-200
                      ${dragActive
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/50'
                      }
                    `}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                      onChange={handleChange}
                      className="hidden"
                    />
                    <motion.div
                      animate={{ y: dragActive ? -5 : 0 }}
                      className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                      <Upload size={32} className="text-blue-500" />
                    </motion.div>
                    <p className="text-lg font-medium text-white mb-2">
                      拖拽视频文件到此处，或点击选择
                    </p>
                    <p className="text-sm text-slate-500">
                      支持 MP4、WebM、MOV 格式，最大 5GB
                    </p>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-slate-800/50 rounded-xl p-4 flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                        <Film size={24} className="text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">{selectedFile.name}</p>
                        <p className="text-sm text-slate-500">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={clearSelection}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        <X size={20} />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    视频标题 *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="输入视频标题"
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>
            )}

            {uploadState.status !== 'idle' && uploadState.status !== 'error' && (
              <div className="space-y-3 mt-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">{uploadState.message}</span>
                  <span className="text-blue-500 font-medium">{uploadState.progress}%</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadState.progress}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  />
                </div>
                {uploadState.totalBytes > 0 && (
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {formatFileSize(uploadState.uploadedBytes)} / {formatFileSize(uploadState.totalBytes)}
                    </span>
                    <span>
                      {uploadState.progress < 100 && uploadState.uploadedBytes > 0
                        ? `${formatSpeed(uploadState.uploadedBytes / Math.max(uploadState.progress / 100, 0.1))}`
                        : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            {uploadState.status === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 mt-4"
              >
                <AlertCircle size={20} />
                <span>{uploadState.message}</span>
              </motion.div>
            )}

            <div className="flex gap-3 pt-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onCancel}
                className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
              >
                取消
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveVideo}
                disabled={!title.trim() || (!useExternalUrl && !selectedFile) || (useExternalUrl && !videoUrl.trim()) || uploadState.status === 'uploading'}
                className="flex-1 px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Upload size={20} />
                {uploadState.status === 'uploading' ? '上传中...' : '保存视频'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
