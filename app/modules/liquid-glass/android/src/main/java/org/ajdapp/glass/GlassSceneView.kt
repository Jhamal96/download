package org.ajdapp.glass

import android.content.Context
import android.graphics.Canvas
import android.graphics.RenderNode
import android.os.Build
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView
import java.lang.ref.WeakReference

/** Records its children once so any glass pane above can draw the same pixels, bent, without a screenshot. */
class GlassSceneView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  var scene: String = ""
    set(value) {
      if (scenes[field]?.get() === this) scenes.remove(field)
      field = value
      if (isAttachedToWindow) scenes[value] = WeakReference(this)
    }

  internal val node: RenderNode? = if (Build.VERSION.SDK_INT >= 31) RenderNode("GlassScene") else null

  /** ExpoView is a LinearLayout, which would stack the children again. React Native has already placed them. */
  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    scenes[scene] = WeakReference(this)
  }

  override fun onDetachedFromWindow() {
    if (scenes[scene]?.get() === this) scenes.remove(scene)
    super.onDetachedFromWindow()
  }

  override fun dispatchDraw(canvas: Canvas) {
    val node = node
    if (Build.VERSION.SDK_INT < 31 || node == null || !canvas.isHardwareAccelerated || width == 0 || height == 0) {
      super.dispatchDraw(canvas)
      return
    }
    node.setPosition(0, 0, width, height)
    val recording = node.beginRecording(width, height)
    try {
      super.dispatchDraw(recording)
    } finally {
      node.endRecording()
    }
    canvas.drawRenderNode(node)
  }

  companion object {
    internal val scenes = HashMap<String, WeakReference<GlassSceneView>>()
  }
}
