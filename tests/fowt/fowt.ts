export const FOWT = true;

let _fowt: boolean = false;

export function isFowtMode(): boolean {
  return _fowt;
}

export function setFowtMode(value: boolean): void {
  _fowt = value;
}
