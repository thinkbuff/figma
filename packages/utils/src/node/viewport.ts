export type ViewportRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isFiniteRect(rect: unknown): rect is ViewportRect {
  if (typeof rect !== 'object' || rect === null) {
    return false;
  }

  const candidate = rect as Partial<ViewportRect>;

  return (
    isFiniteNumber(candidate.x) &&
    isFiniteNumber(candidate.y) &&
    isFiniteNumber(candidate.width) &&
    isFiniteNumber(candidate.height)
  );
}

/**
 * Resolves a node's page-space bounding box from `absoluteBoundingBox`,
 * `absoluteTransform` + size, or a parent-chain coordinate walk fallback.
 */
export function getNodePageBounds(node: SceneNode): ViewportRect | null {
  if ('absoluteBoundingBox' in node && isFiniteRect(node.absoluteBoundingBox)) {
    return {
      x: node.absoluteBoundingBox.x,
      y: node.absoluteBoundingBox.y,
      width: node.absoluteBoundingBox.width,
      height: node.absoluteBoundingBox.height,
    };
  }

  const width = 'width' in node && isFiniteNumber(node.width) ? node.width : null;
  const height = 'height' in node && isFiniteNumber(node.height) ? node.height : null;
  if (width === null || height === null) {
    return null;
  }

  if ('absoluteTransform' in node && Array.isArray(node.absoluteTransform)) {
    const tx = node.absoluteTransform[0]?.[2];
    const ty = node.absoluteTransform[1]?.[2];
    if (isFiniteNumber(tx) && isFiniteNumber(ty)) {
      return { x: tx, y: ty, width, height };
    }
  }

  let x = 0;
  let y = 0;
  let hasCoordinate = false;
  let cursor: BaseNode | null = node;
  while (cursor && cursor.type !== 'PAGE' && cursor.type !== 'DOCUMENT') {
    const pos = cursor as { x?: unknown; y?: unknown };
    if (isFiniteNumber(pos.x) && isFiniteNumber(pos.y)) {
      x += pos.x;
      y += pos.y;
      hasCoordinate = true;
    }

    cursor = cursor.parent;
  }

  return hasCoordinate ? { x, y, width, height } : null;
}

/**
 * Returns `true` when `rect` fits completely inside `bounds`.
 */
export function isRectWithinBounds(rect: ViewportRect, bounds: ViewportRect): boolean {
  return (
    rect.x >= bounds.x &&
    rect.y >= bounds.y &&
    rect.x + rect.width <= bounds.x + bounds.width &&
    rect.y + rect.height <= bounds.y + bounds.height
  );
}

/**
 * Returns `true` when every node with resolvable bounds fits completely inside `bounds`.
 */
export function isEveryNodeWithinBounds(nodes: readonly SceneNode[], bounds: ViewportRect): boolean {
  if (nodes.length === 0) {
    return true;
  }

  for (const node of nodes) {
    const rect = getNodePageBounds(node);
    if (rect && !isRectWithinBounds(rect, bounds)) {
      return false;
    }
  }

  return true;
}

/**
 * Scrolls and zooms the Figma viewport to frame `nodes` when any of them
 * falls outside the current `figma.viewport.bounds`.
 */
export function scrollNodesIntoViewIfNeeded(nodes: readonly SceneNode[]): void {
  if (nodes.length === 0) {
    return;
  }

  const bounds = figma.viewport?.bounds;
  if (!isFiniteRect(bounds) || bounds.width <= 0 || bounds.height <= 0) {
    return;
  }

  if (!isEveryNodeWithinBounds(nodes, bounds) && typeof figma.viewport?.scrollAndZoomIntoView === 'function') {
    figma.viewport.scrollAndZoomIntoView(nodes);
  }
}
