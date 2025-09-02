'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Shield, Clock, AlertTriangle, Eye, FileText, Image, Video, Music } from 'lucide-react';

interface FileInfo {
  id: string;
  originalName: string;
  size: number;
  uploadTime: string;
  expiryTime: string;
  maxDownloads: number;
  currentDownloads: number;
  mimeType: string;
  isExpired: boolean;
  timeRemaining: string;
  downloadsRemaining: number;
  accessCount: number;
}

export default function SharePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const fileId = params.id as string;
  const encryptionKey = searchParams.get('key');

  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (fileId) {
      fetchFileInfo();
    }
  }, [fileId]);

  const fetchFileInfo = async () => {
    try {
      const response = await fetch(`/api/files/${fileId}`);
      const data = await response.json();

      if (data.success) {
        setFileInfo(data.fileInfo);
      } else {
        setError(data.error || 'File not found');
      }
    } catch (err) {
      setError('Failed to fetch file information');
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = async () => {
    if (!encryptionKey) {
      setError('Encryption key missing from URL');
      return;
    }

    setDownloading(true);
    setDownloadProgress(0);

    try {
      // Simulate download progress
      const progressInterval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch(`/api/download/${fileId}?key=${encodeURIComponent(encryptionKey)}`);
      const data = await response.json();

      clearInterval(progressInterval);
      setDownloadProgress(100);

      if (data.success) {
        // Convert base64 to blob and download
        const binaryString = atob(data.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const blob = new Blob([bytes], { type: data.mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = data.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Refresh file info to update download count
        setTimeout(fetchFileInfo, 1000);
        
      } else {
        setError(data.error || 'Download failed');
      }
    } catch (err) {
      setError('Download failed. Please try again.');
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.startsWith('video/')) return Video;
    if (mimeType.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 border border-gray-700"
        >
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-white text-lg">Loading file information...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-purple-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 border border-red-700 text-center"
        >
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">File Not Available</h1>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Upload New File
          </button>
        </motion.div>
      </div>
    );
  }

  if (!fileInfo) return null;

  const FileIcon = getFileIcon(fileInfo.mimeType);
  const canDownload = !fileInfo.isExpired && fileInfo.downloadsRemaining > 0 && encryptionKey;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Secure File Access
            </h1>
            <p className="text-gray-300">Encrypted with military-grade security</p>
          </div>

          {/* File Info Card */}
          <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 border border-gray-700 mb-6">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                <FileIcon className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold truncate">{fileInfo.originalName}</h2>
                <p className="text-gray-400">{formatFileSize(fileInfo.size)} • {fileInfo.mimeType.split('/')[1].toUpperCase()}</p>
              </div>
            </div>

            {/* File Status */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-gray-400">Time Remaining</span>
                </div>
                <p className={`font-semibold ${fileInfo.isExpired ? 'text-red-400' : 'text-white'}`}>
                  {fileInfo.timeRemaining}
                </p>
              </div>

              <div className="bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Download className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-gray-400">Downloads Left</span>
                </div>
                <p className={`font-semibold ${fileInfo.downloadsRemaining === 0 ? 'text-red-400' : 'text-white'}`}>
                  {fileInfo.downloadsRemaining} / {fileInfo.maxDownloads}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Download Progress</span>
                <span>{fileInfo.currentDownloads} / {fileInfo.maxDownloads}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(fileInfo.currentDownloads / fileInfo.maxDownloads) * 100}%` }}
                />
              </div>
            </div>

            {/* Security Info */}
            <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <span className="font-semibold text-blue-400">Security Information</span>
              </div>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• File encrypted with AES-256 encryption</li>
                <li>• Zero-knowledge architecture - we cannot access your data</li>
                <li>• Automatic deletion after expiry or download limit</li>
                <li>• No permanent storage - files are temporarily cached</li>
              </ul>
            </div>

            {/* Download Section */}
            <AnimatePresence>
              {downloading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center space-y-4"
                >
                  <div className="w-16 h-16 mx-auto bg-blue-600 rounded-full flex items-center justify-center animate-pulse">
                    <Shield className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">Decrypting & Downloading...</p>
                    <p className="text-gray-400">Preparing your secure file</p>
                  </div>
                  
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${downloadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-sm text-gray-400">{downloadProgress}% Complete</p>
                </motion.div>
              ) : canDownload ? (
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadFile}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Securely</span>
                </motion.button>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-red-600/20 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-red-400">File Unavailable</p>
                    <p className="text-gray-400">
                      {fileInfo.isExpired ? 'This file has expired' : 
                       fileInfo.downloadsRemaining === 0 ? 'Download limit reached' :
                       'Invalid or missing encryption key'}
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* File Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Eye className="w-5 h-5 text-blue-400" />
              <span>File Details</span>
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Uploaded:</span>
                <p className="text-white mt-1">
                  {new Date(fileInfo.uploadTime).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Expires:</span>
                <p className="text-white mt-1">
                  {new Date(fileInfo.expiryTime).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Total Access:</span>
                <p className="text-white mt-1">{fileInfo.accessCount} views</p>
              </div>
              <div>
                <span className="text-gray-400">File Type:</span>
                <p className="text-white mt-1">{fileInfo.mimeType}</p>
              </div>
            </div>
          </motion.div>

          {/* Warning Message */}
          {canDownload && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-4"
            >
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-400">
                  <p className="font-semibold mb-1">Important Security Notice</p>
                  <ul className="space-y-1 text-yellow-300">
                    <li>• This file will be permanently deleted after download or expiry</li>
                    <li>• Download link cannot be regenerated once file is deleted</li>
                    <li>• Ensure you save the file to a secure location</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* Back to Upload */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center mt-8"
          >
            <button
              onClick={() => window.location.href = '/'}
              className="text-gray-400 hover:text-white transition-colors underline"
            >
              Upload your own secure file
            </button>
          </motion.div>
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
      `}</style>
    </div>
  );
}