import { Platform } from "react-native";
import * as picker from "expo-image-picker";
import * as image from "expo-image-manipulator";

export async function pickProfilePhoto() {
  if (typeof picker.launchImageLibraryAsync !== "function")
    throw Error("Photo library unavailable");
  const result = await picker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: Platform.OS !== "web",
    aspect: [1, 1],
    quality: 1,
    exif: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const ctx = image.ImageManipulator.manipulate(asset.uri);
  try {
    const { width, height } = asset;
    if (width && height && width !== height) {
      const side = Math.min(width, height);
      ctx.crop({
        originX: Math.floor((width - side) / 2),
        originY: Math.floor((height - side) / 2),
        width: side,
        height: side,
      });
    }
    ctx.resize({ width: 320, height: 320 });
    const rendered = await ctx.renderAsync();
    try {
      const jpeg = await rendered.saveAsync({
        format: image.SaveFormat.JPEG,
        compress: 0.76,
        base64: true,
      });
      if (!jpeg.base64 || jpeg.base64.length > 131072)
        throw Error("Invalid photo");
      return jpeg.base64;
    } finally {
      rendered.release();
    }
  } finally {
    ctx.release();
  }
}
