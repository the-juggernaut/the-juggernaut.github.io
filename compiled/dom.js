export function element(selector, root = document) {
    const node = root.querySelector(selector);
    if (!node)
        throw new Error(`Missing element: ${selector}`);
    return node;
}
