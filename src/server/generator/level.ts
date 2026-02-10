import { Array2d, randomInt, checkBoundaries } from './utils';
import { Node } from './pathfinder';

/** ===== Level Class ===== */
export class Level {
  width: number;
  height: number;
  xSize: number;
  ySize: number;
  buttons: Button[] = [];
  boxes: Box[] = [];
  ghostboxes: Box[] = [];
  solveCounter: number;
  savedPositions: any[] = [];
  trash = false;
  nodes!: Node[][];
  allowedSpots: Node[] = [];

  playerX!: number;
  playerY!: number;
  playerstartX!: number;
  playerstartY!: number;

  constructor(xSize: number, ySize: number, NumBoxes: number) {
    this.xSize = xSize;
    this.ySize = ySize;
    this.width = xSize;
    this.height = ySize;
    this.solveCounter = NumBoxes;

    this.nodes = Array2d(xSize, ySize, null);
    for (let i = 0; i < xSize; i++) {
      for (let j = 0; j < ySize; j++) {
        this.nodes[i]![j]! = new Node(i, j);
      }
    }

    this.defineAllowedSpots();
    this.placeObjects(NumBoxes);

    // ✅ Add outer walls
    this.addOuterWalls(2);
  }

  addOuterWalls(layers = 2) {
    const oldWidth = this.width;
    const oldHeight = this.height;

    const newWidth = oldWidth + layers * 2;
    const newHeight = oldHeight + layers * 2;

    const newNodes = Array2d(newWidth, newHeight, null);

    for (let x = 0; x < newWidth; x++) {
      for (let y = 0; y < newHeight; y++) {
        newNodes[x][y] = new Node(x, y);
        if (x < layers || y < layers || x >= newWidth - layers || y >= newHeight - layers) {
          newNodes[x][y].wall = true;
        }
      }
    }

    // copy old nodes into center
    for (let x = 0; x < oldWidth; x++) {
      for (let y = 0; y < oldHeight; y++) {
        const oldNode = this.nodes[x]![y]!;
        const newNode = newNodes[x + layers][y + layers];

        newNode!.wall = oldNode.wall;
        newNode!.hasBox = oldNode.hasBox;
        newNode!.occupied = oldNode.occupied;
        newNode!.used = oldNode.used;
      }
    }

    this.nodes = newNodes;
    this.width = newWidth;
    this.height = newHeight;
    this.xSize = newWidth;
    this.ySize = newHeight;

    // shift player
    this.playerX += layers;
    this.playerY += layers;
    this.playerstartX += layers;
    this.playerstartY += layers;

    // shift boxes
    for (const box of this.boxes) {
      box.x += layers;
      box.y += layers;
    }

    // shift buttons
    for (const button of this.buttons) {
      button.x += layers;
      button.y += layers;
    }
  }

  defineAllowedSpots() {
    this.allowedSpots = [];
    for (let i = 1; i < this.nodes.length - 1; i++) {
      for (let j = 1; j < this.nodes[0]!.length - 1; j++) {
        this.allowedSpots.push(this.nodes[i]![j]!);
      }
    }
  }

  randomSpot(): [number, number] | null {
    if (this.allowedSpots.length === 0) return null;
    const rand = randomInt(0, this.allowedSpots.length);
    const node = this.allowedSpots[rand];
    this.allowedSpots.splice(rand, 1);
    node!.wall = false;

    if (this.blockaded(node!.x, node!.y)) return this.randomSpot();
    return [node!.x, node!.y];
  }

  placeObjects(numBoxes: number) {
    for (let i = 0; i < numBoxes; i++) {
      const pos = this.randomSpot();
      if (pos) this.buttons.push(new Button(pos[0], pos[1]));
    }

    for (let i = 0; i < numBoxes; i++) {
      const pos = this.randomSpot();
      if (pos) {
        this.boxes.push(new Box(pos[0], pos[1], this.buttons[i]!));
        this.nodes[pos[0]!]![pos[1]!]!.hasBox = true;
      }
    }

    const pos = this.randomSpot() || [this.buttons[0]!.x, this.buttons[0]!.y];
    this.setPlayerPos(pos[0], pos[1]);
    this.playerstartX = this.playerX;
    this.playerstartY = this.playerY;
  }

  setPlayerPos(x: number, y: number) {
    this.playerX = x;
    this.playerY = y;
  }

  blockaded(x: number, y: number): boolean {
    if (this.nodes[x + 1]![y]?.hasBox) {
      if ((this.nodes[x + 1]![y + 1]?.hasBox && this.nodes[x]![y + 1]?.hasBox) ||
          (this.nodes[x + 1]![y - 1]?.hasBox && this.nodes[x]![y - 1]?.hasBox))
        return true;
    }
    if (this.nodes[x - 1]![y]?.hasBox) {
      if ((this.nodes[x - 1]![y - 1]?.hasBox && this.nodes[x]![y - 1]?.hasBox) ||
          (this.nodes[x - 1]![y + 1]?.hasBox && this.nodes[x]![y + 1]?.hasBox))
        return true;
    }
    return false;
  }

  toJSON() {
    const tiles: number[][] = [];
    for (let y = 0; y < this.height; y++) {
      const row: number[] = [];
      for (let x = 0; x < this.width; x++) {
        row.push(this.nodes[x]![y]!.wall ? 1 : 0);
      }
      tiles.push(row);
    }

    return {
      width: this.width,
      height: this.height,
      tiles,
      goals: this.buttons.map(b => ({ x: b.x, y: b.y })),
      boxes: this.boxes.map(b => ({ x: b.x, y: b.y })),
      player: { x: this.playerX, y: this.playerY },
    };
  }
}

/** ===== Box Class ===== */
export class Box {
  x: number;
  y: number;
  px: number;
  py: number;
  placed = false;
  solveButton: Button;

  constructor(x: number, y: number, button: Button) {
    this.x = x;
    this.y = y;
    this.px = x;
    this.py = y;
    this.solveButton = button;
  }

  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  placeExactly(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.px = x;
    this.py = y;
  }
}

/** ===== Button Class ===== */
export class Button {
  x: number;
  y: number;
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
}
