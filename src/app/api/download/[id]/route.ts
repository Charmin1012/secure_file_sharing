import { NextRequest, NextResponse } from 'next/server';
import { getContainerClient, container, FileMetadata } from '@/lib/azure';
import { decryptFile, hashIP, isValidKey } from '@/lib/crypto';

function streamToBuffer(readableStream: NodeJS.ReadableStream): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    readableStream.on('data', (data) => {
      chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
    });
    readableStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on('error', reject);
  });
}

async function cleanupExpiredFile(fileId: string, fileName: string) {
  try {
    const containerClient = getContainerClient();
    const blobName = `${fileId}_${fileName}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Delete from blob storage
    await blockBlobClient.deleteIfExists();

    // Delete from Cosmos DB
    await container.item(fileId, fileId).delete();

    console.log(`Cleaned up file: ${fileId}`);
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const key = req.nextUrl.searchParams.get('key');

    if (!id || !key) {
      return NextResponse.json(
        { success: false, error: 'Missing file ID or encryption key' },
        { status: 400 }
      );
    }

    // Validate encryption key format
    if (!isValidKey(key)) {
      return NextResponse.json(
        { success: false, error: 'Invalid encryption key format' },
        { status: 400 }
      );
    }

    // Get file metadata from Cosmos DB
    const { resource: fileMetadata } = await container
      .item(id, id) // partition key assumed to be "id"
      .read<FileMetadata>();

    if (!fileMetadata) {
      return NextResponse.json(
        { success: false, error: 'File not found or has expired' },
        { status: 404 }
      );
    }

    // Check if file has expired
    if (new Date(fileMetadata.expiryTime) < new Date()) {
      await cleanupExpiredFile(id, fileMetadata.originalName);
      return NextResponse.json(
        { success: false, error: 'File has expired and been deleted' },
        { status: 410 }
      );
    }

    // Check download limit
    if (fileMetadata.currentDownloads >= fileMetadata.maxDownloads) {
      return NextResponse.json(
        { success: false, error: 'Download limit exceeded' },
        { status: 403 }
      );
    }

    // Verify encryption key
    if (fileMetadata.encryptionKey !== key) {
      return NextResponse.json(
        { success: false, error: 'Invalid encryption key' },
        { status: 401 }
      );
    }

    // Get file from Azure Blob Storage
    const containerClient = getContainerClient();
    const blobName = `${id}_${fileMetadata.originalName}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    const exists = await blockBlobClient.exists();
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'File data not found in storage' },
        { status: 404 }
      );
    }

    // Download encrypted file
    const downloadResponse = await blockBlobClient.download();
    const encryptedData = await streamToBuffer(downloadResponse.readableStreamBody!);

    // Decrypt the file
    let decryptedBase64: string;
    try {
      const encryptedString = encryptedData.toString('base64');
      const decryptedBuffer = decryptFile(encryptedString, key);
      decryptedBase64 = Buffer.from(decryptedBuffer).toString('base64');
    } catch (decryptError) {
      console.error('Decryption error:', decryptError);
      return NextResponse.json(
        { success: false, error: 'Failed to decrypt file - invalid key' },
        { status: 400 }
      );
    }

    // Log access
    const clientIP =
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const hashedIP = hashIP(clientIP.toString());
    const userAgent = req.headers.get('user-agent') || 'unknown';

    const updatedMetadata = {
      ...fileMetadata,
      currentDownloads: fileMetadata.currentDownloads + 1,
      accessLog: [
        ...fileMetadata.accessLog,
        {
          timestamp: new Date(),
          ip: hashedIP,
          userAgent: userAgent
        }
      ]
    };

    await container.item(id, id).replace(updatedMetadata);

    // Cleanup if download limit reached
    if (updatedMetadata.currentDownloads >= fileMetadata.maxDownloads) {
      setTimeout(() => cleanupExpiredFile(id, fileMetadata.originalName), 5000);
    }

    console.log(
      `File downloaded: ${id} - Downloads: ${updatedMetadata.currentDownloads}/${fileMetadata.maxDownloads}`
    );

    return NextResponse.json({
      success: true,
      fileName: fileMetadata.originalName,
      mimeType: fileMetadata.mimeType,
      data: decryptedBase64
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during download' },
      { status: 500 }
    );
  }
}
