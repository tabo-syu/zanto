// index.html にある要素
interface CanvasElements {
  /** 世界を描く所 */
  c: HTMLCanvasElement;
  /** 文字とメニューを描く所 */
  u: HTMLCanvasElement;
  /** 結末の絵を描く所 */
  pic: HTMLCanvasElement;
}
export const element = <Id extends string>(id: Id) =>
  document.getElementById(id) as Id extends keyof CanvasElements ? CanvasElements[Id] : HTMLElement;
