export interface PickedFile {
  uri: string;
  mimeType: string;
  fileName: string;
}

/**
 * Ouvre la galerie photo native pour sélectionner une image du bien.
 */
export async function pickPhoto(): Promise<PickedFile | null> {
  const { launchImageLibrary } = await import('react-native-image-picker');
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
  });
  const asset = result.assets?.[0];
  if (result.didCancel || !asset?.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    mimeType: asset.type ?? 'image/jpeg',
    fileName: asset.fileName ?? 'photo.jpg',
  };
}

/**
 * Ouvre le sélecteur de fichiers natif pour importer un document PDF ou image.
 */
export async function pickDocument(): Promise<PickedFile | null> {
  const { pick, types } = await import('@react-native-documents/picker');
  try {
    const [file] = await pick({
      type: [types.pdf, types.images],
    });
    if (!file?.uri) {
      return null;
    }
    return {
      uri: file.uri,
      mimeType: file.type ?? 'application/pdf',
      fileName: file.name ?? 'document.pdf',
    };
  } catch {
    return null;
  }
}
