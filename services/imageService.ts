import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { ImagePickerAsset } from "expo-image-picker";
import { storage } from "./firebase";

export async function uploadImage(
  image: ImagePickerAsset,
  storagePath: string
): Promise<string> {
  const response = await fetch(image.uri);
  const blob = await response.blob();

  if (blob.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, blob, {
    contentType: image.mimeType || "image/jpeg",
  });

  return await getDownloadURL(storageRef);
}