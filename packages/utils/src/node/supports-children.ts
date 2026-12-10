export function supportsChildren(
  node: SceneNode,
): node is
  | BooleanOperationNode
  | ComponentNode
  | ComponentSetNode
  | FrameNode
  | GroupNode
  | InstanceNode
  | SectionNode
  | SlideGridNode
  | SlideNode
  | SlideRowNode
  | SlotNode
  | TransformGroupNode {
  return (
    node.type === 'BOOLEAN_OPERATION' ||
    node.type === 'COMPONENT' ||
    node.type === 'COMPONENT_SET' ||
    node.type === 'FRAME' ||
    node.type === 'GROUP' ||
    node.type === 'INSTANCE' ||
    node.type === 'SECTION' ||
    node.type === 'SLIDE' ||
    node.type === 'SLIDE_GRID' ||
    node.type === 'SLIDE_ROW' ||
    node.type === 'SLOT' ||
    node.type === 'TRANSFORM_GROUP'
  );
}
