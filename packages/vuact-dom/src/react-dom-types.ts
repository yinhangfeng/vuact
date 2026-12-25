import type { ReactInstance } from 'react';

/**
 * `react-dom` 的 **React 18 类型面**，自持一份。
 *
 * `@types/react-dom` 19 删掉了 `findDOMNode`、`unmountComponentAtNode` 和
 * `Container` / `Renderer` 两个类型：这些 API 在 React 19 里确实没有了，但
 * vuact-dom 的公开契约恰恰是「复刻 React 18 的 DOM API」，而 `peerDependencies`
 * 只承诺 `@types/react-dom: >=18`——消费者的类型既可能是 18 也可能是 19。
 *
 * 所以签名不能再写成 `typeof ReactDOM.findDOMNode` 去借上游：那样装着 19 的类型
 * 就编译不过（上游把这个成员删了），而发出去的 d.ts 还会把这个删减传染给消费者。
 * 这里按 18 的定义写死，两个大版本下都成立。
 *
 * 只放**类型**。运行时行为与这里无关（这些 API 都是我们自己实现的）。
 */

/** React 18: `export type Container = Element | Document | DocumentFragment` */
export type Container = Element | Document | DocumentFragment;

/**
 * React 18 的 `render` / `hydrate`（`Renderer` 接口）有 5 个重载，区别只在
 * element 的种类与返回值；我们的实现本来就收 `any`、返回根实例，所以收敛成
 * 一个签名即可，调用方写 `Element` / `Text` 注解也都仍然成立。
 */
export type Renderer = (
  element: any,
  container: Container | null,
  callback?: () => void
) => any;

/** React 18: `findDOMNode(instance: ReactInstance | null | undefined): Element | null | Text` */
export type FindDOMNode = (
  instance: ReactInstance | null | undefined
) => Element | null | Text;

/**
 * React 18 写的是 `unmountComponentAtNode(container: Element | DocumentFragment)`，
 * 但我们的实现本来就支持传 Document（`container.nodeType === 9` 时会整体卸载），
 * 而 `react-dom/client` 的 `Container`（19 起含 Document）会一路传进来，所以这里
 * 直接用 `Container`。参数放宽对调用方是兼容的。
 */
export type UnmountComponentAtNode = (container: Container) => boolean;
