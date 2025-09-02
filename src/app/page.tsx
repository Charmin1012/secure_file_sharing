'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Shield, Clock, Download, Eye, EyeOff, Copy, Check } from 'lucide-react';
import { encryptFileClient, generateEncryptionKey } from '../lib/crypto';

interface UploadResult {
  fileId: string;
  shareUrl: string;
  expiryTime: string;
}

export default function HomePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [expiryHours, setExpiryHours] = useState(24);
  const [maxDownloads, setMaxDownloads] = useState(5);
  const [copied, setCopied] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setCurrentFile(file);
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate encryption progress
      setUploadProgress(20);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Generate encryption key and encrypt file
      const encryptionKey = generateEncryptionKey();
      setUploadProgress(40);

      const encryptedFile = await encryptFileClient(file, encryptionKey);
      setUploadProgress(70);

      // Upload to server
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...encryptedFile,
          expiryHours,
          maxDownloads,
        }),
      });

      const result = await response.json();
      setUploadProgress(100);

      if (result.success) {
        setUploadResult(result);
      } else {
        alert('Upload failed: ' + result.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [expiryHours, maxDownloads]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 100 * 1024 * 1024, // 100MB
    disabled: isUploading,
  });

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetUpload = () => {
    setUploadResult(null);
    setCurrentFile(null);
    setUploadProgress(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            SecureVault
          </h1>
          <p className="text-xl text-gray-300 mb-6">
            Private Encrypted file sharing with auto-destruction
          </p>
          
          {/* Security Features */}
          <div className="flex justify-center space-x-8 text-sm text-gray-400">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-green-400" />
              <span>AES-256 Encryption</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Auto-Delete</span>
            </div>
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <span>Zero-Knowledge</span>
            </div>
          </div>
        </motion.div>

        {/* Upload Result */}
        <AnimatePresence>
          {uploadResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-2xl mx-auto mb-8 bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-green-400">Upload Successful!</h3>
                <button
                  onClick={resetUpload}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Secure Share URL:</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={uploadResult.shareUrl}
                      readOnly
                      className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(uploadResult.shareUrl)}
                      className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition-colors flex items-center space-x-1"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span className="text-sm">{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Expires:</span>
                    <span className="ml-2 text-white">
                      {new Date(uploadResult.expiryTime).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Max Downloads:</span>
                    <span className="ml-2 text-white">{maxDownloads}</span>
                  </div>
                </div>

                <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3">
                  <p className="text-yellow-400 text-sm">
                    ⚠️ Save this URL now! The file will auto-delete after expiry or download limit.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl mx-auto"
        >
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed border-gray-600 rounded-2xl p-12 text-center cursor-pointer
              transition-all duration-300 bg-gray-800/30 backdrop-blur-sm
              ${isDragActive ? 'border-blue-400 bg-blue-900/20' : 'hover:border-gray-500 hover:bg-gray-800/50'}
              ${isUploading ? 'pointer-events-none' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            {isUploading ? (
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto bg-blue-600 rounded-full flex items-center justify-center animate-pulse">
                  <Shield className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-lg font-semibold">Encrypting & Uploading...</p>
                  <p className="text-gray-400">Securing your file with AES-256 encryption</p>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <motion.div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-sm text-gray-400">{uploadProgress}% Complete</p>
              </div>
            ) : (
              <div className="space-y-4">
                <motion.div
                  animate={{ y: isDragActive ? -10 : 0 }}
                  className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center"
                >
                  <Upload className="w-8 h-8" />
                </motion.div>
                
                <div>
                  <p className="text-xl font-semibold">
                    {isDragActive ? 'Drop your file here' : 'Drag & drop your file here'}
                  </p>
                  <p className="text-gray-400">or click to browse • Max 100MB</p>
                </div>
                
                <div className="flex justify-center space-x-4 text-xs text-gray-500">
                  <span>PDF</span>
                  <span>•</span>
                  <span>Images</span>
                  <span>•</span>
                  <span>Videos</span>
                  <span>•</span>
                  <span>Documents</span>
                </div>
              </div>
            )}
          </div>

          {/* Settings */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6"
          >
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors mx-auto"
            >
              {showSettings ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showSettings ? 'Hide' : 'Show'} Advanced Settings</span>
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Auto-Delete After</label>
                      <select
                        value={expiryHours}
                        onChange={(e) => setExpiryHours(Number(e.target.value))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm"
                      >
                        <option value={1}>1 Hour</option>
                        <option value={6}>6 Hours</option>
                        <option value={24}>24 Hours</option>
                        <option value={72}>3 Days</option>
                        <option value={168}>1 Week</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Download Limit</label>
                      <select
                        value={maxDownloads}
                        onChange={(e) => setMaxDownloads(Number(e.target.value))}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm"
                      >
                        <option value={1}>1 Download</option>
                        <option value={3}>3 Downloads</option>
                        <option value={5}>5 Downloads</option>
                        <option value={10}>10 Downloads</option>
                        <option value={25}>25 Downloads</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="max-w-6xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            {
              icon: Shield,
              title: 'Zero-Knowledge Encryption',
              description: 'Files are encrypted on your device before upload. We never see your data.',
            },
            {
              icon: Clock,
              title: 'Auto-Destruction',
              description: 'Files automatically delete after time limit or download count is reached.',
            },
            {
              icon: Download,
              title: 'Secure Sharing',
              description: 'Share files via encrypted URLs. No accounts required for recipients.',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="bg-gray-800/30 backdrop-blur-lg rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300"
            >
              <feature.icon className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}