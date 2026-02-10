export function Array2d<T>(xSize: number, ySize: number, content: T): T[][] {
  return new Array(xSize).fill(0).map(() => new Array(ySize).fill(content));
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}

export function addToSortedArray<T>(array: T[], element: NonNullable<T>, compareFunction: (a: T, b: T) => number) {
  let index = binarySearch(array, element, compareFunction);
  if (index < 0) index = -index - 1;
  array.splice(index, 0, element);
}


export function binarySearch<T>(
  array: T[],
  element: T,
  compareFunction: (a: T, b: T) => number
): number {
  let m = 0;
  let n = array.length - 1;

  while (m <= n) {
    const k = (n + m) >> 1;
    const current = array[k]!; 
    const cmp = compareFunction(element, current);

    if (cmp > 0) m = k + 1;
    else if (cmp < 0) n = k - 1;
    else return k;
  }

  return -m - 1;
}



export function fComparer(element1: { f: number }, element2: { f: number }): number {
  return element1.f - element2.f;
}

export function checkBoundaries(arr2D: unknown[][], x: number, y: number): boolean {
  return x >= 0 && x < arr2D.length && y >= 0 && y < arr2D[0]!.length;
}



type Node = { wall: boolean };
export function nodesToTileMatrix(nodes: Node[][]): number[][] {
  return nodes[0]!.map((_v, y) => nodes.map((col) => (col[y]!.wall ? 1 : 0)));
}
