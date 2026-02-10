import { Box } from './level';
import { Pathfinder } from './pathfinder';
import type { Level } from './level';


export function generatePaths(lvl: Level): void {
  let steps = 0;
  const ghostBoxes = copyBoxes(lvl, false);

  while (lvl.solveCounter > 0) {
    const boxPaths = calculateBoxPaths(lvl, ghostBoxes);
    const [playerPaths, bestPathIndex] = calculatePlayerPaths(lvl, ghostBoxes, boxPaths);

    const playerPath = playerPaths[bestPathIndex][0];
    const boxPath = boxPaths[bestPathIndex][0];

    // Clear walls along the player path
    for (const node of playerPath) {
      node.wall = false;
      if (node.occupied) {
        lvl.trash = true;
      }
    }

    const thisBox = ghostBoxes[bestPathIndex];
    let currentNode = boxPath[0];
    const diffX = currentNode.x - thisBox!.x;
    const diffY = currentNode.y - thisBox!.y;
    let stop = 0;

    // Find how far box can go straight
    for (let i = 1; i < boxPath.length; i++) {
      const nextNode = boxPath[i];
      if (diffX === nextNode.x - currentNode.x && diffY === nextNode.y - currentNode.y) {
        currentNode = nextNode;
      } else {
        stop = i - 1;
        break;
      }
    }

    // Clear walls along the box path
    for (let i = 0; i <= stop; i++) {
      boxPath[i].wall = false;
    }

    // Move box
    lvl!.nodes[thisBox!.x]![thisBox!.y]!.occupied = false;
    thisBox!.setPosition(boxPath[stop].x, boxPath[stop].y);
    lvl!.nodes[thisBox!.x]![thisBox!.y]!.occupied = true;

    // Move player behind box
    lvl.setPlayerPos(thisBox!.x - diffX, thisBox!.y - diffY);

    // Check if box reached goal
    if (thisBox!.x === thisBox!.solveButton.x && thisBox!.y === thisBox!.solveButton.y) {
      thisBox!.placed = true;
      lvl.solveCounter--;
      ghostBoxes.splice(bestPathIndex, 1);
    }

    steps++;
    if (steps > 4000) {
      lvl.trash = true;
      break;
    }
  }

  // Reset player position
  lvl.setPlayerPos(lvl.playerstartX, lvl.playerstartY);
}

/** Create a copy of all boxes */
function copyBoxes(lvl: Level, used: boolean): Box[] {
  const newBoxes: Box[] = [];
  for (const box of lvl.boxes) {
    newBoxes.push(new Box(box.x, box.y, box.solveButton));
    lvl!.nodes[box!.x]![box.y]!.occupied = true;
    lvl!.nodes[box!.x]![box.y]!.used = used;
  }
  return newBoxes;
}

/** Calculate paths for all boxes */
function calculateBoxPaths(lvl: Level, ghostBoxes: Box[]): any[] {
  const boxPaths: any[] = [];
  for (const box of ghostBoxes) {
    lvl!.nodes[box.x]![box.y]!.occupied = false;
    const solver = new Pathfinder(lvl, box.x, box.y, box.solveButton.x, box.solveButton.y);
    boxPaths.push(solver.returnPath(true));
    lvl!.nodes[box.x]![box.y]!.occupied = true;
  }
  return boxPaths;
}

/** Calculate paths for player to reach boxes */
function calculatePlayerPaths(lvl: Level, ghostBoxes: Box[], boxPaths: any[]): [any[], number] {
  const playerPaths: any[] = [];
  let bestPathIndex = -1;
  let lowestCost = Infinity;

  for (let i = 0; i < ghostBoxes.length; i++) {
    const box = ghostBoxes[i];
    let newX = box!.x;
    let newY = box!.y;

    // Determine adjacent position to push box
    const firstBoxNode = boxPaths[i][0][0];
    if (firstBoxNode.x === box!.x + 1) newX -= 1;
    else if (firstBoxNode.x === box!.x - 1) newX += 1;
    else if (firstBoxNode.y === box!.y + 1) newY -= 1;
    else newY += 1;

    const solver = new Pathfinder(lvl, lvl.playerX, lvl.playerY, newX, newY);
    const path = solver.returnPath(false);
    playerPaths.push(path);

    if (path[1] < lowestCost) {
      lowestCost = path[1];
      bestPathIndex = i;
    }
  }

  return [playerPaths, bestPathIndex];
}
