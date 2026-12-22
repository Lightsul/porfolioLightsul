export function find<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Élément introuvable : ${selector}`);
  }

  return element;
}
