package org.ajdapp.glass

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LiquidGlassModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LiquidGlass")

    View(GlassSceneView::class) {
      Prop("scene") { view: GlassSceneView, name: String -> view.scene = name }
    }

    View(GlassPaneView::class) {
      Prop("scene") { view: GlassPaneView, name: String -> view.scene = name }
      Prop("radius") { view: GlassPaneView, dp: Float -> view.radius = dp }
      Prop("blur") { view: GlassPaneView, dp: Float -> view.blur = dp }
      Prop("rim") { view: GlassPaneView, dp: Float -> view.rim = dp }
      Prop("bend") { view: GlassPaneView, dp: Float -> view.bend = dp }
      Prop("tint") { view: GlassPaneView, color: Int -> view.tint = color }
      Prop("edge") { view: GlassPaneView, color: Int -> view.edge = color }
      Prop("backdrop") { view: GlassPaneView, color: Int -> view.backdrop = color }
      OnViewDidUpdateProps { view: GlassPaneView -> view.refresh() }
    }
  }
}
