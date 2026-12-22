declare module "vitest/globals" {
  export interface VitestGlobals {
    describe: (name: string, fn: (t: unknown) => void) => void;
    it: (name: string, fn: (t: unknown) => void) => void;
    expect: (x: unknown) => never;
  }
}
