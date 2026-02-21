export {
  arrowheadPointsForBeam,
  beamSegmentsForTile,
  directedBeamSegmentsForTile,
  edgeAnchors,
  laneOffsets,
  type BeamAxis,
  type BeamSegment,
  type DirectedBeamSegment,
  type Dir,
  type Point,
  type TileDirectionalContrib
} from "./render/laserGeometry";
export {
  BoardCanvas,
  DEFAULT_BEAM_PADDING,
  DEFAULT_CANVAS_TILE_SIZE,
  mapCanvasPointToTile,
  type BoardCanvasProps,
  type TileIndex
} from "./components/BoardCanvas";
export {
  calculateCanvasBudget,
  calculateCanvasSizing,
  calculateTileSize,
  UI_THEME,
  type CanvasSizing,
  type UiTheme
} from "./theme";
