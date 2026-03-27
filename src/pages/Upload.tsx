import { useState, useRef } from 'react';
import { useApp } from '../App';
import { motion } from 'motion/react';
import { Upload as UploadIcon, ArrowLeft, CheckCircle2, Film, Image as ImageIcon, FileVideo, Plus } from 'lucide-react';
import { db, storage, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function Upload() {
  const { setCurrentPage } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [type, setType] = useState<'image' | 'video'>('image');
  const [memoryText, setMemoryText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File) => {
    if (selectedFile) {
      setFile(selectedFile);
      const isVideo = selectedFile.type.startsWith('video/');
      setType(isVideo ? 'video' : 'image');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const onDragOver = (e: any) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: any) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileChange(droppedFile);
    }
  };

  const handleUpload = async (e: any) => {
    e.preventDefault();
    if (!file || !memoryText) return;

    setIsUploading(true);
    try {
      // 1. Upload to Firebase Storage
      const storageRef = ref(storage, `memories/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);

      // 2. Save to Firestore
      await addDoc(collection(db, 'memories'), {
        url: downloadUrl,
        type,
        memoryText,
        viewCount: 0,
        isFaded: false,
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'memories');
    } finally {
      setIsUploading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black/90 px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full p-12 bg-white/5 border border-white/10 rounded-3xl text-center space-y-8"
        >
          <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-green-500/20 text-green-500">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-serif text-white/90">记忆已上传</h2>
          <p className="text-white/40 tracking-widest leading-relaxed">
            您的影像已成功存入时间库，它将随着每一次注视而逐渐消逝。
          </p>
          <div className="flex flex-col gap-4 pt-4">
            <button
              onClick={() => setCurrentPage('home')}
              className="w-full py-4 bg-white text-black font-bold tracking-[0.2em] rounded-2xl hover:scale-105 active:scale-95 transition-all"
            >
              返回首页
            </button>
            <button
              onClick={() => {
                setIsSuccess(false);
                setFile(null);
                setPreviewUrl(null);
                setMemoryText('');
              }}
              className="w-full py-4 border border-white/10 text-white/60 font-medium tracking-[0.2em] rounded-2xl hover:bg-white/5 transition-all"
            >
              继续上传
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black/90 p-6 overflow-y-auto">
      {/* Background: Old Film Strip */}
      <div className="absolute inset-0 z-0 opacity-20 grayscale pointer-events-none">
        <img 
          src="https://picsum.photos/seed/film-strip/1920/1080?blur=10" 
          alt="Film Strip" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12 bg-black/60 backdrop-blur-3xl border border-white/10 p-12 rounded-[40px] shadow-2xl"
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-white/40">
              <Film size={28} />
            </div>
            <h2 className="text-4xl font-serif tracking-tight text-white/90">
              上传作品
            </h2>
            <p className="text-white/40 tracking-widest leading-relaxed">
              在这里上传您的影像。请记住，每一次被观看，它都会变得更加模糊。
            </p>
          </div>

          <div className="space-y-6">
            <div 
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative aspect-video w-full border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-all overflow-hidden ${isDragging ? 'border-white bg-white/10' : 'border-white/10 hover:border-white/20 bg-white/5'}`}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                className="hidden"
                accept="image/*,video/*"
              />

              {previewUrl ? (
                <>
                  {type === 'image' ? (
                    <img src={previewUrl} className="w-full h-full object-cover opacity-60" alt="Preview" />
                  ) : (
                    <video src={previewUrl} className="w-full h-full object-cover opacity-60" muted />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                    <Plus size={32} className="text-white/80" />
                    <span className="text-[10px] uppercase tracking-[0.3em] text-white/60 mt-2">更换文件</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-4">
                    <ImageIcon size={32} className="text-white/20" />
                    <FileVideo size={32} className="text-white/20" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-white/60 font-medium tracking-widest">点击或拖拽上传</p>
                    <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] mt-1">支持照片与视频</p>
                  </div>
                </>
              )}
            </div>
            
            {file && (
              <div className="flex items-center justify-between px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                <span className="text-[10px] text-white/40 truncate max-w-[200px]">{file.name}</span>
                <span className="text-[10px] text-white/20 uppercase tracking-widest">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-8 flex flex-col justify-between">
          <div className="space-y-2 flex-1">
            <label className="text-[10px] uppercase tracking-[0.3em] text-white/30 ml-2">作品记忆 (Memory Text)</label>
            <textarea
              value={memoryText}
              onChange={(e) => setMemoryText(e.target.value)}
              placeholder="写下关于这个瞬间的记忆..."
              className="w-full h-full min-h-[200px] px-6 py-6 bg-white/5 border border-white/10 rounded-3xl focus:outline-none focus:border-white/30 transition-all text-white/80 placeholder:text-white/10 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-4">
            <button
              type="submit"
              disabled={isUploading || !file || !memoryText}
              className="w-full py-5 bg-white text-black font-bold tracking-[0.3em] rounded-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-xl shadow-white/5 flex items-center justify-center gap-3"
            >
              {isUploading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
              ) : (
                <>
                  <UploadIcon size={20} />
                  <span>上传记忆</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('home')}
              className="w-full py-4 text-xs text-white/30 hover:text-white/60 transition-colors uppercase tracking-[0.3em] flex items-center justify-center gap-2"
            >
              <ArrowLeft size={12} />
              <span>放弃并返回</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
