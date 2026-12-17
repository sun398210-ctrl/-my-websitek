import type { PDFPage } from "pdf-lib";

export interface VisualPageGeometry {
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  rotation: 0 | 90 | 180 | 270;
  visualWidth: number;
  visualHeight: number;
}

export function getVisualPageGeometry(page: PDFPage): VisualPageGeometry {
  const cropBox = page.getCropBox();
  const rawAngle = page.getRotation().angle;
  const norm = ((rawAngle % 360) + 360) % 360;
  const rotation: 0 | 90 | 180 | 270 =
    norm === 90 || norm === 180 || norm === 270 ? norm : 0;

  const swapped = rotation === 90 || rotation === 270;
  return {
    cropX: cropBox.x,
    cropY: cropBox.y,
    cropW: cropBox.width,
    cropH: cropBox.height,
    rotation,
    visualWidth: swapped ? cropBox.height : cropBox.width,
    visualHeight: swapped ? cropBox.width : cropBox.height,
  };
}

/**
 * Converts a normalized point (vx, vy) in [0..1] from visual top-left of a page
 * into PDF user-space coordinates + clockwise-upright rotationDeg.
 */
export function visualPointToPdf(
  geom: VisualPageGeometry,
  vx: number,
  vy: number
): { x: number; y: number; rotationDeg: number } {
  const { cropX, cropY, cropW, cropH, rotation } = geom;
  switch (rotation) {
    case 90:
      return {
        x: cropX + vy * cropW,
        y: cropY + vx * cropH,
        rotationDeg: 90,
      };
    case 180:
      return {
        x: cropX + (1 - vx) * cropW,
        y: cropY + vy * cropH,
        rotationDeg: 180,
      };
    case 270:
      return {
        x: cropX + (1 - vy) * cropW,
        y: cropY + (1 - vx) * cropH,
        rotationDeg: 270,
      };
    default:
      return {
        x: cropX + vx * cropW,
        y: cropY + (1 - vy) * cropH,
        rotationDeg: 0,
      };
  }
}

/**
 * Converts a visual rectangle (vx, vy from visual top-left) into an axis-aligned
 * PDF rectangle (rotationDeg = 0) suitable for drawRectangle().
 */
export function visualAxisRectToPdf(
  geom: VisualPageGeometry,
  vx: number,
  vy: number,
  vw: number,
  vh: number
): { x: number; y: number; width: number; height: number } {
  const { cropX, cropY, cropW, cropH, rotation } = geom;
  switch (rotation) {
    case 90:
      return {
        x: cropX + vy * cropW,
        y: cropY + vx * cropH,
        width: vh * cropW,
        height: vw * cropH,
      };
    case 180:
      return {
        x: cropX + (1 - vx - vw) * cropW,
        y: cropY + vy * cropH,
        width: vw * cropW,
        height: vh * cropH,
      };
    case 270:
      return {
        x: cropX + (1 - vy - vh) * cropW,
        y: cropY + (1 - vx - vw) * cropH,
        width: vh * cropW,
        height: vw * cropH,
      };
    default:
      return {
        x: cropX + vx * cropW,
        y: cropY + (1 - vy - vh) * cropH,
        width: vw * cropW,
        height: vh * cropH,
      };
  }
}

/**
 * Converts a visual rectangle (vx, vy from visual top-left) into oriented drawImage / text
 * box parameters where `width` runs visually left-to-right and `height` bottom-to-top.
 */
export function visualOrientedBoxToPdf(
  geom: VisualPageGeometry,
  vx: number,
  vy: number,
  vw: number,
  vh: number
): { x: number; y: number; width: number; height: number; rotationDeg: number } {
  const bottomLeft = visualPointToPdf(geom, vx, vy + vh);
  return {
    x: bottomLeft.x,
    y: bottomLeft.y,
    width: vw * geom.visualWidth,
    height: vh * geom.visualHeight,
    rotationDeg: bottomLeft.rotationDeg,
  };
}

/**
 * Maps visual crop margin percentages (Top/Right/Bottom/Left as seen on screen)
 * onto the underlying unrotated PDF CropBox/MediaBox regardless of /Rotate.
 */
export function mapVisualCropMargins(
  rotation: 0 | 90 | 180 | 270,
  margins: { topPct: number; rightPct: number; bottomPct: number; leftPct: number }
): { pdfTopPct: number; pdfRightPct: number; pdfBottomPct: number; pdfLeftPct: number } {
  const { topPct, rightPct, bottomPct, leftPct } = margins;
  switch (rotation) {
    case 90:
      return {
        pdfLeftPct: topPct,
        pdfTopPct: rightPct,
        pdfRightPct: bottomPct,
        pdfBottomPct: leftPct,
      };
    case 180:
      return {
        pdfBottomPct: topPct,
        pdfLeftPct: rightPct,
        pdfTopPct: bottomPct,
        pdfRightPct: leftPct,
      };
    case 270:
      return {
        pdfRightPct: topPct,
        pdfBottomPct: rightPct,
        pdfLeftPct: bottomPct,
        pdfTopPct: leftPct,
      };
    default:
      return {
        pdfTopPct: topPct,
        pdfRightPct: rightPct,
        pdfBottomPct: bottomPct,
        pdfLeftPct: leftPct,
      };
  }
}
