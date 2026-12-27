// index.html にある要素
interface CanvasElements {
  /** 世界を描く所 */
  world: HTMLCanvasElement;
  /** 文字とメニューを描く所 */
  overlay: HTMLCanvasElement;
  /** 結末の絵を描く所 */
  picture: HTMLCanvasElement;
}
export const element = <Id extends string>(id: Id) =>
  document.getElementById(id) as Id extends keyof CanvasElements ? CanvasElements[Id] : HTMLElement;
