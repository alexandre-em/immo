import { Alert } from 'react-native';
import { renderHook, waitFor } from '@testing-library/react-native';
import { pick } from '@react-native-documents/picker';
import { useDocumentImport } from './useDocumentImport';
import { useAppStore } from '../store/useAppStore';

jest.mock('@react-native-documents/picker', () => ({ pick: jest.fn() }));

const mockPick = pick as jest.Mock;
const initialState = useAppStore.getState();

function seedProperty() {
  const property = useAppStore.getState().addProperty({
    address: '1 rue Test',
    kind: 'apartment',
    transaction: 'buy',
    price: 200000,
    surface: 50,
    rooms: 2,
  });
  useAppStore.setState({ properties: [property] });
  return property;
}

beforeEach(() => {
  useAppStore.setState(initialState, true);
  mockPick.mockReset();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  // jest.spyOn on an already-spied method reuses the same mock instance, so its
  // call history must be reset between tests or assertions leak across `it`s.
  jest.restoreAllMocks();
});

describe('useDocumentImport', () => {
  it('shows the Premium upsell and never opens the picker when not premium', async () => {
    useAppStore.setState({ isPremium: false });
    const property = seedProperty();
    const { result } = renderHook(() => useDocumentImport(property.id));

    await result.current.requestImport(property.documents[0].id);

    expect(mockPick).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Fonctionnalité Premium',
      "L'import de documents directement dans l'app est réservé à Premium.",
    );
    expect(useAppStore.getState().properties[0].documents[0].status).not.toBe(
      'received',
    );
  });

  it('imports the picked file and marks the document received when premium', async () => {
    useAppStore.setState({ isPremium: true });
    const property = seedProperty();
    const documentId = property.documents[0].id;
    mockPick.mockResolvedValue([{ uri: 'file:///doc.pdf' }]);

    const { result } = renderHook(() => useDocumentImport(property.id));
    await result.current.requestImport(documentId);

    await waitFor(() => {
      expect(useAppStore.getState().properties[0].documents[0].status).toBe(
        'received',
      );
    });
    expect(useAppStore.getState().properties[0].documents[0].localFileUri).toBe(
      'file:///doc.pdf',
    );
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('stays silent when the user cancels the picker', async () => {
    useAppStore.setState({ isPremium: true });
    const property = seedProperty();
    mockPick.mockRejectedValue({ code: 'OPERATION_CANCELED' });

    const { result } = renderHook(() => useDocumentImport(property.id));
    await result.current.requestImport(property.documents[0].id);

    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('shows an error alert when the picker fails for a reason other than cancellation', async () => {
    useAppStore.setState({ isPremium: true });
    const property = seedProperty();
    mockPick.mockRejectedValue(new Error('disk error'));

    const { result } = renderHook(() => useDocumentImport(property.id));
    await result.current.requestImport(property.documents[0].id);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Erreur',
      "Impossible d'importer ce document.",
    );
  });
});
