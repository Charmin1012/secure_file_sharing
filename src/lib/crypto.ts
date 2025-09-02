import CryptoJS from 'crypto-js';

// Generate a random encryption key
export const generateEncryptionKey = (): string => {
  return CryptoJS.lib.WordArray.random(32).toString();
};

// Encrypt file data
export const encryptFile = (fileData: ArrayBuffer, key: string): string => {
  const wordArray = CryptoJS.lib.WordArray.create(fileData);
  const encrypted = CryptoJS.AES.encrypt(wordArray.toString(CryptoJS.enc.Base64), key).toString();
  return encrypted;
};

// Decrypt file data
export const decryptFile = (encryptedData: string, key: string): ArrayBuffer => {
  const decrypted = CryptoJS.AES.decrypt(encryptedData, key);
  const decryptedString = decrypted.toString(CryptoJS.enc.Base64);
  
  // Convert base64 to ArrayBuffer
  const binaryString = atob(decryptedString);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};

// Client-side file encryption (for browser)
export const encryptFileClient = async (file: File, key: string): Promise<{
  encryptedData: string;
  originalName: string;
  size: number;
  mimeType: string;
}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const encryptedData = encryptFile(arrayBuffer, key);
        
        resolve({
          encryptedData,
          originalName: file.name,
          size: file.size,
          mimeType: file.type
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

// Generate secure share URL
export const generateShareUrl = (fileId: string, key: string): string => {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}/share/${fileId}?key=${encodeURIComponent(key)}`;
};

// Validate encryption key format
export const isValidKey = (key: string): boolean => {
  return key.length >= 32 && /^[a-f0-9]+$/i.test(key);
};

// Hash IP address for privacy
export const hashIP = (ip: string): string => {
  return CryptoJS.SHA256(ip + process.env.IP_SALT || 'default_salt').toString();
};

// Generate file integrity hash
export const generateFileHash = (data: string): string => {
  return CryptoJS.SHA256(data).toString();
};

// Security utilities
export const sanitizeFileName = (fileName: string): string => {
  return fileName.replace(/[^a-zA-Z0-9.-]/g, '_').substring(0, 255);
};

export const isAllowedFileType = (mimeType: string): boolean => {
  const allowedTypes = [
    'image/', 'video/', 'audio/', 'text/', 'application/pdf',
    'application/msword', 'application/vnd.openxmlformats-officedocument',
    'application/zip', 'application/x-zip-compressed'
  ];
  
  return allowedTypes.some(type => mimeType.startsWith(type));
};

export const getFileSizeLimit = (): number => {
  return 100 * 1024 * 1024; // 100MB limit
};