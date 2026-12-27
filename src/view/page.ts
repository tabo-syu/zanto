// index.html にある要素
interface CanvasElements {
  /** 世界を描く所 */
  world: HTMLCanvasElement;
  /** 文字とメニューを描く所 */
  overlay: HTMLCanvasElement;
  /** 結末の絵を描く所 */
  picture: HTMLCanvasElement;
}
export const element = <ElementId extends string>(id: ElementId) =>
  document.getElementById(id) as ElementId extends keyof CanvasElements ? CanvasElements[ElementId] : HTMLElement;
