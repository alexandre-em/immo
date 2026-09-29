import { Alert } from 'react-native';
import { pick } from '@react-native-documents/picker';
import { useAppStore } from '../store/useAppStore';

const CANCEL_CODES = new Set([
  'OPERATION_CANCELED',
  'DOCUMENT_PICKER_CANCELED',
]);

export function useDocumentImport(propertyId: string) {
  const importDocument = useAppStore(s => s.importDocument);

  const requestImport = async (documentId: string) => {
    try {
      const [result] = await pick({ type: ['application/pdf', 'image/*'] });
      if (result?.uri) {
        importDocument(
          propertyId,
          documentId,
          result.uri,
          result.type ?? 'application/pdf',
        );
      }
    } catch (err: unknown) {
      const code = (err as { code?: string } | undefined)?.code;
      if (!code || !CANCEL_CODES.has(code)) {
        Alert.alert('Erreur', "Impossible d'importer ce document.");
      }
    }
  };

  return { requestImport };
}
