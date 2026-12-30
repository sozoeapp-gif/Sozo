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

export async function pickSupportPhoto() {
  const result = await picker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    exif: false,
    quality: 1,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (
    (asset.fileSize ?? 0) > 5 * 1024 * 1024 ||
    (asset.mimeType && !["image/jpeg", "image/png"].includes(asset.mimeType))
  )
    throw Error("Choose a JPEG or PNG up to 5 MB.");
  const ctx = image.ImageManipulator.manipulate(asset.uri);
  try {
    if (Math.max(asset.width, asset.height) > 1024)
      ctx.resize(
        asset.width > asset.height ? { width: 1024 } : { height: 1024 },
      );
    const picture = await ctx.renderAsync();
    try {
      const jpeg = await picture.saveAsync({
        format: image.SaveFormat.JPEG,
        compress: 0.66,
        base64: true,
      });
      if (!jpeg.base64 || jpeg.base64.length > 524288)
        throw Error("Choose a smaller photo.");
      return jpeg.base64;
    } finally {
      picture.release();
    }
  } finally {
    ctx.release();
  }
}
