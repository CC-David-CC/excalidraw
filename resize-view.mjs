// Each newly opened drawing gets its own viewport history. Only adjust the
// translation after a shrink. Once someone navigates, leave their view alone.
export function resizeView() {
  let last, navigated = false;
  return function resize(state, bounds) {
    const {width, height, scrollX, scrollY, zoom} = state;
    if (!(width > 0 && height > 0)) return;
    const before = last;
    last = {width, height, scrollX, scrollY, scale: zoom.value};
    if (!before || navigated) return;
    if (before.scrollX !== scrollX || before.scrollY !== scrollY || before.scale !== zoom.value) {
      navigated = true;
      return;
    }
    if (width >= before.width && height >= before.height) return;
    if (state.editingTextElement || state.newElement || state.resizingElement || state.selectedElementsAreBeingDragged) return;
    const box = bounds();
    if (!box || !box.every(Number.isFinite)) return;
    const [left, top, right, bottom] = box;
    const scale = zoom.value;
    const x = (left + scrollX) * scale, y = (top + scrollY) * scale;
    const endX = (right + scrollX) * scale, endY = (bottom + scrollY) * scale;
    // A partly visible drawing before resize may be an intentional crop.
    if (x < 0 || y < 0 || endX > before.width || endY > before.height) return;
    const pan = {};
    if (width < before.width && endX > width - 16 && endX - x <= width - 32) {
      pan.scrollX = width / (2 * scale) - (left + right) / 2;
    }
    if (height < before.height && endY > height - 16 && endY - y <= height - 32) {
      pan.scrollY = height / (2 * scale) - (top + bottom) / 2;
    }
    if (!Object.keys(pan).length) return;
    Object.assign(last, pan);
    return pan;
  };
}
