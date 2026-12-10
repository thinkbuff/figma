import { describe, expect, it } from 'vite-plus/test';

import { canSetCharacters } from '~/node/can-set-characters';
import { supportsAutoLayout } from '~/node/supports-auto-layout';
import { supportsChildren } from '~/node/supports-children';
import { supportsCornerRadius } from '~/node/supports-corner-radius';
import { supportsFill } from '~/node/supports-fill';
import { supportsResize } from '~/node/supports-resize';
import { supportsStroke } from '~/node/supports-stroke';
import { supportsStrokeMixed } from '~/node/supports-stroke-mixed';

function node(type: string): SceneNode {
  return JSON.parse(`{ "type": "${type}" }`);
}

describe('supportsAutoLayout', () => {
  it.each(['COMPONENT', 'COMPONENT_SET', 'FRAME', 'INSTANCE'])('returns true for %s', (type) => {
    expect(supportsAutoLayout(node(type))).toBe(true);
  });

  it.each(['RECTANGLE', 'TEXT', 'GROUP', 'SECTION'])('returns false for %s', (type) => {
    expect(supportsAutoLayout(node(type))).toBe(false);
  });
});

describe('canSetCharacters', () => {
  it.each(['TEXT', 'TEXT_PATH'])('returns true for %s', (type) => {
    expect(canSetCharacters(node(type))).toBe(true);
  });

  it.each(['RECTANGLE', 'FRAME', 'GROUP'])('returns false for %s', (type) => {
    expect(canSetCharacters(node(type))).toBe(false);
  });
});

describe('supportsChildren', () => {
  it.each([
    'BOOLEAN_OPERATION',
    'COMPONENT',
    'COMPONENT_SET',
    'FRAME',
    'GROUP',
    'INSTANCE',
    'SECTION',
    'SLIDE',
    'SLIDE_GRID',
    'SLIDE_ROW',
    'SLOT',
    'TRANSFORM_GROUP',
  ])('returns true for %s', (type) => {
    expect(supportsChildren(node(type))).toBe(true);
  });

  it.each(['RECTANGLE', 'TEXT', 'LINE', 'VECTOR'])('returns false for %s', (type) => {
    expect(supportsChildren(node(type))).toBe(false);
  });
});

describe('supportsCornerRadius', () => {
  it.each(['RECTANGLE', 'ELLIPSE', 'FRAME', 'STAR', 'VECTOR', 'INSTANCE'])('returns true for %s', (type) => {
    expect(supportsCornerRadius(node(type))).toBe(true);
  });

  it.each(['TEXT', 'LINE', 'SECTION', 'GROUP'])('returns false for %s', (type) => {
    expect(supportsCornerRadius(node(type))).toBe(false);
  });
});

describe('supportsFill', () => {
  it.each(['RECTANGLE', 'FRAME', 'TEXT', 'TEXT_PATH', 'STICKY', 'TABLE', 'VECTOR'])('returns true for %s', (type) => {
    expect(supportsFill(node(type))).toBe(true);
  });

  it.each(['GROUP', 'CONNECTOR', 'SLICE'])('returns false for %s', (type) => {
    expect(supportsFill(node(type))).toBe(false);
  });
});

describe('supportsResize', () => {
  it.each(['RECTANGLE', 'FRAME', 'GROUP', 'TEXT', 'SLICE'])('returns true for %s', (type) => {
    expect(supportsResize(node(type))).toBe(true);
  });

  it.each(['SECTION', 'STICKY', 'TABLE'])('returns false for %s', (type) => {
    expect(supportsResize(node(type))).toBe(false);
  });
});

describe('supportsStroke', () => {
  it.each(['RECTANGLE', 'CONNECTOR', 'LINE', 'TEXT', 'TEXT_PATH', 'VECTOR'])('returns true for %s', (type) => {
    expect(supportsStroke(node(type))).toBe(true);
  });

  it.each(['SECTION', 'STICKY', 'TABLE'])('returns false for %s', (type) => {
    expect(supportsStroke(node(type))).toBe(false);
  });
});

describe('supportsStrokeMixed', () => {
  it.each(['COMPONENT', 'COMPONENT_SET', 'FRAME', 'INSTANCE', 'RECTANGLE'])('returns true for %s', (type) => {
    expect(supportsStrokeMixed(node(type))).toBe(true);
  });

  it.each(['TEXT', 'LINE', 'GROUP', 'VECTOR'])('returns false for %s', (type) => {
    expect(supportsStrokeMixed(node(type))).toBe(false);
  });
});
