import { Alert } from 'react-native';
import { pick } from '@react-native-documents/picker';
import { useAppStore } from '../store/useAppStore';

const CANCEL_CODES = new Set([
  'OPERATION_CANCELED',
  'DOCUMENT_PICKER_CANCELED',
]);

export function useDocumentImport(propertyId: string) {
  const isPremium = useAppStore(s => s.isPremium);
  const importDocument = useAppStore(s => s.importDocument);

  const requestImport = async (documentId: string) => {
    if (!isPremium) {
      Alert.alert(
        'Fonctionnalité Premium',
        "L'import de documents directement dans l'app est réservé à Premium.",
      );
      return;
    }
    try {
      const [result] = await pick({ type: ['application/pdf', 'image/*'] });
      if (result?.uri) {
        importDocument(propertyId, documentId, result.uri);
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
