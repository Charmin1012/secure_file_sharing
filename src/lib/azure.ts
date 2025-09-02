import { BlobServiceClient, StorageSharedKeyCredential } from '@azure/storage-blob';
import { CosmosClient } from '@azure/cosmos';
import { SecretClient } from '@azure/keyvault-secrets';
import { DefaultAzureCredential } from '@azure/identity';

// Azure Storage configuration
const AZURE_STORAGE_ACCOUNT_NAME = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const AZURE_STORAGE_ACCOUNT_KEY = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const AZURE_STORAGE_CONTAINER_NAME = process.env.AZURE_STORAGE_CONTAINER_NAME || 'securevault';

// Cosmos DB configuration
const COSMOS_ENDPOINT = process.env.COSMOS_ENDPOINT!;
const COSMOS_KEY = process.env.COSMOS_KEY!;
const COSMOS_DATABASE_NAME = process.env.COSMOS_DATABASE_NAME || 'SecureVaultDB';
const COSMOS_CONTAINER_NAME = process.env.COSMOS_CONTAINER_NAME || 'Files';

// Key Vault configuration
const KEY_VAULT_URL = process.env.KEY_VAULT_URL!;

// Initialize Azure Blob Storage
const sharedKeyCredential = new StorageSharedKeyCredential(
  AZURE_STORAGE_ACCOUNT_NAME,
  AZURE_STORAGE_ACCOUNT_KEY
);

export const blobServiceClient = new BlobServiceClient(
  `https://${AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
  sharedKeyCredential
);

// Initialize Cosmos DB
export const cosmosClient = new CosmosClient({
  endpoint: COSMOS_ENDPOINT,
  key: COSMOS_KEY,
});

export const database = cosmosClient.database(COSMOS_DATABASE_NAME);
export const container = database.container(COSMOS_CONTAINER_NAME);

// Initialize Key Vault
export const keyVaultClient = new SecretClient(
  KEY_VAULT_URL,
  new DefaultAzureCredential()
);

// Utility functions
export const getContainerClient = () => {
  return blobServiceClient.getContainerClient(AZURE_STORAGE_CONTAINER_NAME);
};

export const generateSecureId = (): string => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

export const calculateExpiryTime = (hours: number): Date => {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hours);
  return expiry;
};

// File metadata interface
export interface FileMetadata {
  id: string;
  originalName: string;
  size: number;
  uploadTime: Date;
  expiryTime: Date;
  maxDownloads: number;
  currentDownloads: number;
  mimeType: string;
  encryptionKey?: string;
  uploadIP?: string;
  accessLog: Array<{
    timestamp: Date;
    ip: string;
    userAgent: string;
  }>;
}

// Initialize containers if they don't exist
export const initializeAzureResources = async () => {
  try {
    // Create blob container if it doesn't exist
    const containerClient = getContainerClient();
    await containerClient.createIfNotExists({
      access: 'blob'
    });

    // Create Cosmos DB database and container if they don't exist
    await cosmosClient.databases.createIfNotExists({
      id: COSMOS_DATABASE_NAME
    });
    
    await database.containers.createIfNotExists({
      id: COSMOS_CONTAINER_NAME,
      partitionKey: { paths: ['/id'] }
    });

    console.log('Azure resources initialized successfully');
  } catch (error) {
    console.error('Error initializing Azure resources:', error);
    throw error;
  }
};