declare global {
  export function describe(name: string, fn: () => void);
  export function it(name: string, fn: () => void);
  export function expect(x: unknown): never;
}
