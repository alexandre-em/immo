export interface PickedFile {
  uri: string;
  mimeType: string;
  fileName: string;
}

export async function takePhoto(): Promise<PickedFile | null> {
  return null;
}

export async function pickPhoto(): Promise<PickedFile | null> {
  return null;
}

export async function pickDocument(): Promise<PickedFile | null> {
  return null;
}
