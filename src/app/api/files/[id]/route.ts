import { NextRequest, NextResponse } from 'next/server';
import { container, FileMetadata } from '@/lib/azure';

function formatTimeRemaining(milliseconds: number): string {
  if (milliseconds <= 0) return 'Expired';

  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const { searchParams } = new URL(req.url);
    const stats = searchParams.get('stats');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid file ID' },
        { status: 400 }
      );
    }

    // Get file metadata from Cosmos DB
    const { resource: fileMetadata } = await container
      .item(id, id)   // ✅ second param is partition key value
      .read<FileMetadata>();

    if (!fileMetadata) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }

    const now = new Date();
    const expiryTime = new Date(fileMetadata.expiryTime);
    const isExpired = expiryTime < now;
    const timeRemaining = isExpired
      ? 'Expired'
      : formatTimeRemaining(expiryTime.getTime() - now.getTime());
    const downloadsRemaining = Math.max(
      0,
      fileMetadata.maxDownloads - fileMetadata.currentDownloads
    );

    // If requesting detailed stats
    if (stats === 'true') {
      const uniqueIPs = new Set(fileMetadata.accessLog.map((log) => log.ip)).size;

      return NextResponse.json({
        success: true,
        stats: {
          totalAccess: fileMetadata.accessLog.length,
          uniqueIPs,
          accessLog: fileMetadata.accessLog.map((log) => ({
            timestamp: log.timestamp.toString(),
            userAgent: log.userAgent,
          })),
          downloadProgress: {
            current: fileMetadata.currentDownloads,
            max: fileMetadata.maxDownloads,
            percentage: Math.round(
              (fileMetadata.currentDownloads / fileMetadata.maxDownloads)   * 100
            ),
          },
          timeStats: {
            uploadTime: fileMetadata.uploadTime.toString(),
            expiryTime: fileMetadata.expiryTime.toString(),
            timeRemaining,
            isExpired,
          },
        },
      });
    }

    // Return basic file info
    return NextResponse.json({
      success: true,
      fileInfo: {
        id: fileMetadata.id,
        originalName: fileMetadata.originalName,
        size: fileMetadata.size,
        uploadTime: fileMetadata.uploadTime.toString(),
        expiryTime: fileMetadata.expiryTime.toString(),
        maxDownloads: fileMetadata.maxDownloads,
        currentDownloads: fileMetadata.currentDownloads,
        mimeType: fileMetadata.mimeType,
        isExpired,
        timeRemaining,
        downloadsRemaining,
        accessCount: fileMetadata.accessLog.length,
      },
    });
  } catch (error) {
    console.error('File info error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
