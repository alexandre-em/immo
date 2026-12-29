export interface PickedFile {
  uri: string;
  mimeType: string;
  fileName: string;
}

type ImagePickerResponse = {
  didCancel?: boolean;
  assets?: Array<{
    uri?: string;
    type?: string;
    fileName?: string;
  }>;
};

function toPickedPhoto(result: ImagePickerResponse): PickedFile | null {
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
 * Ouvre l'appareil photo natif pour photographier le bien pendant la visite.
 */
export async function takePhoto(): Promise<PickedFile | null> {
  const { launchCamera } = await import('react-native-image-picker');
  const result = await launchCamera({
    mediaType: 'photo',
    saveToPhotos: false,
  });
  return toPickedPhoto(result);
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
  return toPickedPhoto(result);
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
