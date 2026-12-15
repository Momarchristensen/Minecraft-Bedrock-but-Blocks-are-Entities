var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/utils.ts
import {
  Direction,
  system
} from "@minecraft/server";
function directionToVector(direction) {
  return directionVectorMap[direction];
}
function reverseDirection(direction) {
  return reverseDirectionMap[direction];
}
var floor, random, sqrt, abs, max, min, round, sign, cos, sin, PI, directionVectorMap, reverseDirectionMap;
var init_utils = __esm({
  "src/utils.ts"() {
    "use strict";
    ({
      floor,
      random,
      sqrt,
      abs,
      max,
      min,
      round,
      sign,
      cos,
      sin,
      PI
    } = Math);
    directionVectorMap = {
      north: { x: 0, y: 0, z: -1 },
      east: { x: 1, y: 0, z: 0 },
      south: { x: 0, y: 0, z: 1 },
      west: { x: -1, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
      down: { x: 0, y: -1, z: 0 }
    };
    reverseDirectionMap = {
      north: "south",
      east: "west",
      south: "north",
      west: "east",
      up: "down",
      down: "up"
    };
  }
});

// src/door.ts
import {
  Block,
  BlockPermutation,
  world
} from "@minecraft/server";
var require_door = __commonJS({
  "src/door.ts"() {
    init_utils();
    world.afterEvents.playerPlaceBlock.subscribe((event) => {
      const block = event.block;
      const blockPermutation = block.permutation;
      if (blockPermutation.isDoor()) {
        const doorDirection = blockPermutation.getState("minecraft:cardinal_direction");
        const doorBlocks = [block, blockPermutation.getState("upper_block_bit") ? block.below() : block.above()];
        let reversedDoor = false;
        for (const doorBlock of doorBlocks) {
          if (doorBlock?.offset(directionToVector(reverseDirection(doorDirection)))?.isDoor()) {
            reversedDoor = true;
            break;
          }
          if (doorBlock?.offset(directionToVector(doorDirection))?.isSolid) {
            reversedDoor = true;
            break;
          }
        }
        if (reversedDoor) {
          block.setPermutation(blockPermutation.withState("door_hinge_bit", true));
        }
      }
    });
    Block.prototype.isDoor = function() {
      return this.permutation.isDoor();
    };
    BlockPermutation.prototype.isDoor = function() {
      return this.type.id.includes("_door");
    };
  }
});
export default require_door();
//# sourceMappingURL=door.js.map
