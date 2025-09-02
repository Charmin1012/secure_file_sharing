import { NextRequest, NextResponse } from 'next/server';
import { getContainerClient, container, generateSecureId, calculateExpiryTime, FileMetadata } from '@/lib/azure';
import { generateEncryptionKey, hashIP, sanitizeFileName, isAllowedFileType, getFileSizeLimit } from '@/lib/crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      encryptedData,
      originalName,
      size,
      mimeType,
      expiryHours = 24,
      maxDownloads = 10
    } = body;

    // Validation
    if (!encryptedData || !originalName || !size || !mimeType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // File size check
    if (size > getFileSizeLimit()) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds limit (100MB)' },
        { status: 400 }
      );
    }

    // File type check
    if (!isAllowedFileType(mimeType)) {
      return NextResponse.json(
        { success: false, error: 'File type not allowed' },
        { status: 400 }
      );
    }

    // Generate unique file ID and encryption key
    const fileId = generateSecureId();
    const encryptionKey = generateEncryptionKey();
    const sanitizedName = sanitizeFileName(originalName);

    // Calculate expiry time
    const expiryTime = calculateExpiryTime(expiryHours);

    // Get client IP
    const clientIP =
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const hashedIP = hashIP(clientIP.toString());

    // Upload to Azure Blob Storage
    const containerClient = getContainerClient();
    const blobName = `${fileId}_${sanitizedName}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    const buffer = Buffer.from(encryptedData, 'base64');

    await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: mimeType },
      metadata: {
        originalName: sanitizedName,
        fileId: fileId,
        encrypted: 'true',
        uploadTime: new Date().toISOString(),
        expiryTime: expiryTime.toISOString(),
      },
    });

    // Store metadata in Cosmos DB
    const fileMetadata: FileMetadata = {
      id: fileId,
      originalName: sanitizedName,
      size: size,
      uploadTime: new Date(),
      expiryTime: expiryTime,
      maxDownloads: maxDownloads,
      currentDownloads: 0,
      mimeType: mimeType,
      encryptionKey: encryptionKey, // should be moved to Key Vault in production
      uploadIP: hashedIP,
      accessLog: [],
    };

    await container.items.create(fileMetadata);

    const origin = req.headers.get('origin') || 'http://localhost:3000';
    const shareUrl = `${origin}/share/${fileId}?key=${encodeURIComponent(
      encryptionKey
    )}`;

    return NextResponse.json({
      success: true,
      fileId,
      shareUrl,
      expiryTime: expiryTime.toISOString(),
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during upload' },
      { status: 500 }
    );
  }
}
