package org.ajdapp.glass

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RenderEffect
import android.graphics.RenderNode
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import android.view.MotionEvent
import android.view.ViewTreeObserver
import android.view.animation.DecelerateInterpolator
import androidx.annotation.RequiresApi
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/**
 * A pane of glass over a [GlassSceneView].
 * Android 13+: blur, refraction at the rim, and light that follows the finger or pointer.
 * Android 12: blur and tint. Older: a nearly solid tint, so text stays readable.
 */
class GlassPaneView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  var scene = ""
  var radius = 0f
  var blur = 8f
  var rim = 16f
  var bend = 12f
  var tint = Color.TRANSPARENT
  var edge = Color.WHITE
  var backdrop = Color.WHITE

  private val density = resources.displayMetrics.density
  private val node = if (Build.VERSION.SDK_INT >= 31) RenderNode("GlassPane") else null
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val outline = Path()
  private var shader: Any? = null
  private var stale = true
  private var touchX = 0f
  private var touchY = 0f
  private var glow = 0f
  private var fade: ValueAnimator? = null
  private val here = IntArray(2)
  private val there = IntArray(2)
  private var offsetX = 0
  private var offsetY = 0

  /** The scene's drawing updates by itself. Only a change of position has to be followed. */
  private val follow = ViewTreeObserver.OnPreDrawListener {
    if (locate()) invalidate()
    true
  }

  init {
    setWillNotDraw(false)
  }

  /** ExpoView is a LinearLayout, which would stack the children again. React Native has already placed them. */
  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  fun refresh() {
    stale = true
    invalidate()
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(follow)
  }

  override fun onDetachedFromWindow() {
    viewTreeObserver.removeOnPreDrawListener(follow)
    fade?.cancel()
    super.onDetachedFromWindow()
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    refresh()
  }

  private fun source() = GlassSceneView.scenes[scene]?.get()

  private fun locate(): Boolean {
    val from = source() ?: return false
    getLocationInWindow(here)
    from.getLocationInWindow(there)
    val x = there[0] - here[0]
    val y = there[1] - here[1]
    if (x == offsetX && y == offsetY) return false
    offsetX = x
    offsetY = y
    return true
  }

  override fun dispatchDraw(canvas: Canvas) {
    if (width > 0 && height > 0) drawGlass(canvas)
    super.dispatchDraw(canvas)
  }

  private fun drawGlass(canvas: Canvas) {
    val corner = minOf(radius * density, minOf(width, height) / 2f)
    val sceneNode = source()?.node
    val node = node
    if (Build.VERSION.SDK_INT < 31 || node == null || sceneNode == null || !sceneNode.hasDisplayList() || !canvas.isHardwareAccelerated) {
      paint.color = Color.argb(maxOf(Color.alpha(tint), 240), Color.red(tint), Color.green(tint), Color.blue(tint))
      canvas.drawRoundRect(0f, 0f, width.toFloat(), height.toFloat(), corner, corner, paint)
      return
    }
    locate()
    node.setPosition(0, 0, width, height)
    val recording = node.beginRecording(width, height)
    try {
      recording.drawColor(backdrop)
      recording.translate(offsetX.toFloat(), offsetY.toFloat())
      recording.drawRenderNode(sceneNode)
    } finally {
      node.endRecording()
    }
    if (Build.VERSION.SDK_INT >= 33) {
      if (stale) {
        node.setRenderEffect(refraction(corner))
        stale = false
      }
      canvas.drawRenderNode(node)
      return
    }
    if (stale) {
      node.setRenderEffect(softened())
      stale = false
    }
    outline.rewind()
    outline.addRoundRect(0f, 0f, width.toFloat(), height.toFloat(), corner, corner, Path.Direction.CW)
    canvas.save()
    canvas.clipPath(outline)
    canvas.drawRenderNode(node)
    canvas.drawColor(tint)
    canvas.restore()
  }

  @RequiresApi(31)
  private fun softened(): RenderEffect? =
    if (blur <= 0f) null else RenderEffect.createBlurEffect(blur * density, blur * density, Shader.TileMode.CLAMP)

  @RequiresApi(33)
  private fun refraction(corner: Float): RenderEffect {
    val glass = shader as? RuntimeShader ?: RuntimeShader(GLASS).also { shader = it }
    glass.setFloatUniform("size", width.toFloat(), height.toFloat())
    glass.setFloatUniform("radius", corner)
    glass.setFloatUniform("rim", maxOf(1f, minOf(rim * density, corner)))
    glass.setFloatUniform("bend", bend * density)
    glass.setFloatUniform("unit", density)
    glass.setFloatUniform("touch", touchX, touchY)
    glass.setFloatUniform("glow", glow)
    // Clear glass keeps the colours behind it. Tinted glass lifts them, or the tint would grey them out.
    glass.setFloatUniform("lift", if (Color.alpha(tint) > 40) 1.35f else 1f)
    // A lens is thick. The bar is a thin sheet, and strong shading would make it look like plastic.
    glass.setFloatUniform("depth", if (blur <= 0f) 1f else 0.2f)
    glass.setColorUniform("tint", tint)
    glass.setColorUniform("edge", edge)
    val bent = RenderEffect.createRuntimeShaderEffect(glass, "content")
    val soft = softened() ?: return bent
    return RenderEffect.createChainEffect(bent, soft)
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> { light(event); shine(1f, 120) }
      MotionEvent.ACTION_MOVE -> light(event)
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> shine(0f, 420)
    }
    return super.dispatchTouchEvent(event)
  }

  /** Mouse and trackpad, for Samsung DeX. */
  override fun dispatchHoverEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_HOVER_ENTER -> { light(event); shine(0.6f, 160) }
      MotionEvent.ACTION_HOVER_MOVE -> light(event)
      MotionEvent.ACTION_HOVER_EXIT -> shine(0f, 300)
    }
    return super.dispatchHoverEvent(event)
  }

  private fun light(event: MotionEvent) {
    touchX = event.x
    touchY = event.y
    refresh()
  }

  private fun shine(to: Float, millis: Long) {
    fade?.cancel()
    fade = ValueAnimator.ofFloat(glow, to).apply {
      duration = millis
      interpolator = DecelerateInterpolator()
      addUpdateListener {
        glow = it.animatedValue as Float
        refresh()
      }
      start()
    }
  }

  private companion object {
    const val GLASS = """
      uniform shader content;
      uniform float2 size;
      uniform float radius;
      uniform float rim;
      uniform float bend;
      uniform float unit;
      uniform float2 touch;
      uniform float glow;
      uniform float lift;
      uniform float depth;
      layout(color) uniform half4 tint;
      layout(color) uniform half4 edge;

      float distanceToEdge(float2 p) {
        float2 q = abs(p - size * 0.5) - (size * 0.5 - radius);
        return length(max(q, float2(0.0))) + min(max(q.x, q.y), 0.0) - radius;
      }

      half4 main(float2 p) {
        float d = distanceToEdge(p);
        if (d > 1.0) return half4(0.0);
        float2 slope = float2(
          distanceToEdge(p + float2(1.0, 0.0)) - distanceToEdge(p - float2(1.0, 0.0)),
          distanceToEdge(p + float2(0.0, 1.0)) - distanceToEdge(p - float2(0.0, 1.0)));
        float2 n = slope / max(length(slope), 0.0001);

        float t = clamp(1.0 + d / rim, 0.0, 1.0);
        float2 pull = n * t * t * bend;
        half3 c = half3(
          content.eval(p - pull * 1.04).r,
          content.eval(p - pull).g,
          content.eval(p - pull * 0.96).b);
        half gray = dot(c, half3(0.213, 0.715, 0.072));
        c = clamp(mix(half3(gray), c, half(lift)), 0.0, 1.0);
        c = mix(c, tint.rgb, tint.a);

        float line = smoothstep(-1.7 * unit, -0.3 * unit, d);
        float facing = abs(dot(n, normalize(float2(-0.45, -1.0))));
        c = mix(c, edge.rgb, half(edge.a * line * (0.25 + 0.75 * facing)));

        // Thickness: light gathers inside the upper rim and falls off inside the lower one.
        float upper = dot(n, normalize(float2(-0.45, -1.0)));
        float inside = exp(min(d, 0.0) / (7.0 * unit)) * edge.a * depth;
        c += half3(0.2 * inside * max(upper, 0.0));
        c *= half(1.0 - 0.22 * inside * max(-upper, 0.0));

        float2 away = (p - touch) / (56.0 * unit);
        c += half3(0.26 * glow * exp(-dot(away, away)));

        half a = half(clamp(0.5 - d, 0.0, 1.0));
        return half4(clamp(c, 0.0, 1.0) * a, a);
      }
    """
  }
}
