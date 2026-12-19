import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

/** Copies the picked image into the app's document dir so the OS can't purge it from cache. */
const persist = (uri: string): string => {
  const dir = new Directory(Paths.document, 'visit-photos');
  if (!dir.exists) dir.create();
  const dest = new File(dir, `${Date.now()}.jpg`);
  new File(uri).copy(dest);
  return dest.uri;
};

const OPTS: ImagePicker.ImagePickerOptions = { quality: 0.5, allowsEditing: false };

const toLocalUri = (res: ImagePicker.ImagePickerResult): string | null =>
  res.canceled || !res.assets?.[0]?.uri ? null : persist(res.assets[0].uri);

/** Opens the camera. Returns a local uri, or null if cancelled or permission denied. */
export const takeShopPhoto = async (): Promise<string | null> => {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return null;
  return toLocalUri(await ImagePicker.launchCameraAsync(OPTS));
};

/** Opens the photo gallery. Returns a local uri, or null if cancelled. */
export const pickShopPhotoFromGallery = async (): Promise<string | null> =>
  toLocalUri(await ImagePicker.launchImageLibraryAsync({ ...OPTS, mediaTypes: ['images'] }));
