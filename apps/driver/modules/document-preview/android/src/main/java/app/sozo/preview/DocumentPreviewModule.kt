package app.sozo.preview

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.util.Base64
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream
import java.io.File

class DocumentPreviewModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SozoDocumentPreview")
    AsyncFunction("render") { encoded: String, index: Int ->
      require(encoded.length <= 5592408)
      val context = requireNotNull(appContext.reactContext)
      val tmp = File.createTempFile("sozo-preview-", ".pdf", context.cacheDir)
      try {
        tmp.writeBytes(Base64.decode(encoded, Base64.DEFAULT))
        ParcelFileDescriptor.open(tmp, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
          tmp.delete()
          PdfRenderer(fd).use { pdf ->
            require(index in 0 until pdf.pageCount)
            pdf.openPage(index).use { page ->
              val scale = 1440.0 / maxOf(page.width, page.height)
              val image = Bitmap.createBitmap((page.width*scale).toInt().coerceAtLeast(1),
                (page.height*scale).toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888)
              try {
                image.eraseColor(Color.WHITE)
                page.render(image, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                val out = ByteArrayOutputStream()
                image.compress(Bitmap.CompressFormat.JPEG, 91, out)
                mapOf("count" to pdf.pageCount, "image" to Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP))
              } finally { image.recycle() }
            }
          }
        }
      } finally { tmp.delete() }
    }
  }
}
