import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import {
  getNodePageBounds,
  isEveryNodeWithinBounds,
  isRectWithinBounds,
  scrollNodesIntoViewIfNeeded,
} from '~/node/viewport';
import { yieldToMain } from '~/yield-to-main';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('viewport helpers', () => {
  it('resolves bounds from absoluteBoundingBox, absoluteTransform, and parent walk', () => {
    const withBox = {
      type: 'RECTANGLE',
      absoluteBoundingBox: { x: 10, y: 20, width: 100, height: 50 },
    } as unknown as SceneNode;
    expect(getNodePageBounds(withBox)).toEqual({ x: 10, y: 20, width: 100, height: 50 });

    const withTransform = {
      type: 'RECTANGLE',
      width: 40,
      height: 30,
      absoluteTransform: [
        [1, 0, 15],
        [0, 1, 25],
      ],
    } as unknown as SceneNode;
    expect(getNodePageBounds(withTransform)).toEqual({ x: 15, y: 25, width: 40, height: 30 });

    const parent = { type: 'FRAME', x: 100, y: 200, parent: { type: 'PAGE', parent: null } };
    const child = { type: 'RECTANGLE', x: 5, y: 6, width: 20, height: 10, parent } as unknown as SceneNode;
    expect(getNodePageBounds(child)).toEqual({ x: 105, y: 206, width: 20, height: 10 });
  });

  it('computes axis-aligned bounds from rotated and scaled absoluteTransform matrices', () => {
    const rotated90 = {
      type: 'RECTANGLE',
      width: 40,
      height: 30,
      absoluteTransform: [
        [0, -1, 10],
        [1, 0, 20],
      ],
    } as unknown as SceneNode;
    expect(getNodePageBounds(rotated90)).toEqual({ x: -20, y: 20, width: 30, height: 40 });

    const scaled = {
      type: 'RECTANGLE',
      width: 40,
      height: 30,
      absoluteTransform: [
        [2, 0, 5],
        [0, 3, 10],
      ],
    } as unknown as SceneNode;
    expect(getNodePageBounds(scaled)).toEqual({ x: 5, y: 10, width: 80, height: 90 });
  });

  it('checks containment accurately', () => {
    const bounds = { x: 0, y: 0, width: 500, height: 500 };
    expect(isRectWithinBounds({ x: 10, y: 10, width: 100, height: 100 }, bounds)).toBe(true);
    expect(isRectWithinBounds({ x: 450, y: 10, width: 100, height: 100 }, bounds)).toBe(false);

    const inside = {
      type: 'RECTANGLE',
      absoluteBoundingBox: { x: 10, y: 10, width: 50, height: 50 },
    } as unknown as SceneNode;
    const outside = {
      type: 'RECTANGLE',
      absoluteBoundingBox: { x: 600, y: 10, width: 50, height: 50 },
    } as unknown as SceneNode;

    expect(isEveryNodeWithinBounds([inside], bounds)).toBe(true);
    expect(isEveryNodeWithinBounds([inside, outside], bounds)).toBe(false);
  });

  it('scrolls viewport only when a node falls outside bounds', () => {
    const scrollAndZoomIntoView = vi.fn();
    vi.stubGlobal('figma', {
      viewport: {
        bounds: { x: 0, y: 0, width: 500, height: 500 },
        scrollAndZoomIntoView,
      },
    });

    const inside = {
      type: 'RECTANGLE',
      absoluteBoundingBox: { x: 10, y: 10, width: 50, height: 50 },
    } as unknown as SceneNode;
    const outside = {
      type: 'RECTANGLE',
      absoluteBoundingBox: { x: 800, y: 10, width: 50, height: 50 },
    } as unknown as SceneNode;

    scrollNodesIntoViewIfNeeded([inside]);
    expect(scrollAndZoomIntoView).not.toHaveBeenCalled();

    scrollNodesIntoViewIfNeeded([inside, outside]);
    expect(scrollAndZoomIntoView).toHaveBeenCalledWith([inside, outside]);
  });

  it('yieldToMain resolves asynchronously', async () => {
    await expect(yieldToMain()).resolves.toBeUndefined();
  });
});
