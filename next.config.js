// next.config.js
/** @type {import('next').NextConfig} */
module.exports = {
  experimental: {
    serverActions: {
      // Increase the default 1MB limit for Server Actions
      bodySizeLimit: '10mb',  // — set according to your needs
      // Optionally, define allowed origins if you wish to prevent CSRF
      // allowedOrigins: ['yourdomain.com'],
    },
  },
};
