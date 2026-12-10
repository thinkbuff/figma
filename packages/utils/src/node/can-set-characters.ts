/**
 * Checks whether a scene node supports setting `characters`.
 *
 * @param node - The Figma scene node to check.
 *
 * @returns `true` for `TEXT` and `TEXT_PATH` nodes.
 */
export function canSetCharacters(node: SceneNode): node is TextNode | TextPathNode {
  return node.type === 'TEXT' || node.type === 'TEXT_PATH';
}
