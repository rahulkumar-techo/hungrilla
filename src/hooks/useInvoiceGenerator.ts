import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

// Keep legacy bindings for clean Expo 54-57 routing compatibility
import * as FileSystem from 'expo-file-system/legacy';
import { StorageAccessFramework } from 'expo-file-system/legacy';
import { generateInvoiceHtml } from '@/utils/invoice-template';

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  amount: number;
}

export interface InvoiceRestaurant {
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface InvoiceCustomer {
  name: string;
  phone: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface Invoice {
  id: string;
  date: string;
  time?: string;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus?: 'Paid' | 'Pending' | 'Failed';
  restaurant?: InvoiceRestaurant;
  customer: InvoiceCustomer;
  items: InvoiceItem[];
  subtotal: number;
  deliveryCharge: number;
  tax: number;
  total: number;
  fssai: string;
  gstin: string;
}

export type DownloadResult =
  | { status: 'saved'; uri: string }
  | { status: 'shared'; uri: string }
  | { status: 'cancelled' };

// Define literal types for specific running operations
export type InvoiceActionType = 'download' | 'share' | 'print' | null;

export function useInvoiceGenerator() {
  // Fix: Track the literal name of the running operation instead of a global boolean flag
  const [activeAction, setActiveAction] = useState<InvoiceActionType>(null);

  /**
   * Generates a clean PDF invoice using a strict sanitized filename 
   * to guarantee shared files open without corruption.
   */
  const generate = useCallback(async (invoice: any) => {
    const html = generateInvoiceHtml(invoice);
    
    // Generate fresh Base64 data from raw HTML markup
    const { base64, uri: cacheUri } = await Print.printToFileAsync({
      html,
      base64: true,
    });

    if (!base64) {
      throw new Error('Failed to generate PDF base64 string.');
    }

    // Fix 1: Sanitize order string entirely. Strip hashes or spaces to stop cross-app sharing corruption
    const cleanOrderNumber = String(invoice.orderNumber).replace(/[^a-zA-Z0-9-_]/g, '');
    
    // Fix 2: Use cache directory specifically for shared targets to avoid sandboxed permission rules
    const targetDir = FileSystem.cacheDirectory || '';
    const permanentUri = `${targetDir}invoice-${cleanOrderNumber}.pdf`;
    
    // Overwrite safely every single runtime generation pass
    await FileSystem.writeAsStringAsync(permanentUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Silently remove native layout system print logs
    FileSystem.deleteAsync(cacheUri, { idempotent: true }).catch(() => {});

    return permanentUri;
  }, []);

  /**
   * Generates a clean PDF invoice and opens the platform's native share dialog.
   */
  const share = useCallback(
    async (invoice: Invoice) => {
      // Set operational state to identify sharing is currently active
      setActiveAction('share');
      try {
        const uri = await generate(invoice);
        const available = await Sharing.isAvailableAsync();

        if (!available) {
          throw new Error('Sharing is not available on this device.');
        }

        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Invoice ${invoice.orderNumber}`,
          UTI: 'com.adobe.pdf',
        });

        return uri;
      } finally {
        // Clear operational state when code resolves or falls into error block
        setActiveAction(null);
      }
    },
    [generate],
  );

  /**
   * Opens the system print dialog for the invoice.
   */
  const print = useCallback(async (invoice: Invoice) => {
    // Set operational state to identify printing is currently active
    setActiveAction('print');
    try {
      await Print.printAsync({
        html: generateInvoiceHtml(invoice),
      });
    } finally {
      // Clear operational state upon finish
      setActiveAction(null);
    }
  }, []);

  /**
   * Saves the invoice PDF safely across Android and iOS using storage access frames.
   */
  const download = useCallback(
    async (invoice: Invoice): Promise<DownloadResult> => {
      // Set operational state to identify saving/downloading is active
      setActiveAction('download');
      try {
        const uri = await generate(invoice);

        if (Platform.OS === 'android') {
          if (!StorageAccessFramework) {
            throw new Error('Storage Access Framework sub-namespace is unavailable.');
          }

          const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();

          if (!permissions.granted) {
            return { status: 'cancelled' };
          }

          const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          const cleanOrderNumber = String(invoice.orderNumber).replace(/[^a-zA-Z0-9-_]/g, '');

          const destUri = await StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            `invoice-${cleanOrderNumber}`,
            'application/pdf',
          );

          await FileSystem.writeAsStringAsync(destUri, base64, {
            encoding: FileSystem.EncodingType.Base64,
          });

          return { status: 'saved', uri: destUri };
        }

        const available = await Sharing.isAvailableAsync();
        if (!available) {
          throw new Error('Saving is not available on this device.');
        }

        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Save Invoice ${invoice.orderNumber}`,
          UTI: 'com.adobe.pdf',
        });

        return { status: 'shared', uri };
      } finally {
        // Clear operational state upon termination
        setActiveAction(null);
      }
    },
    [generate],
  );

  return {
    generate,
    share,
    print,
    download,
    activeAction, // Export the granular state token to match specific layout buttons
    loading: activeAction !== null, // Fallback boolean flag for backward compatibility
  };
}
