export {};

declare global {
  var jest: any;
  var jasmine: any;
  var __DEV__: boolean;
  var __TEST__: boolean;
  var __EXTENSION__: boolean;
  var __PROFILE__: boolean;
  var __UMD__: boolean;
  var __EXPERIMENTAL__: boolean;
  var __VARIANT__: boolean;
  var __WWW__: boolean;
  var __PERSISTENT__: boolean;
  var __TEST_SCHEDULER__: boolean;
  var __VUACT_SKIP_TEST__: boolean;
  var __VUACT_SKIP_TEST2__: boolean;

  function gate(fn: any): any;
  function spyOn(): any;
  function spyOnDev(obj: any, key: string): any;
  function spyOnDevAndProd(obj: any, key: string): any;
  function spyOnProd(obj: any, key: string): any;
  function nextTick(): Promise<void>;
  function flushAll(): void;

  function xdescribe(name: string, fn: any): void;
  function xit(name: string, fn: any): void;
}
