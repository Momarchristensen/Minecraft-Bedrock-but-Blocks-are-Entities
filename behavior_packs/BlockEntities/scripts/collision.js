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
function calculateSquareDistance(vector1, vector2, ignoreY = false) {
  const dx = abs(vector1.x - vector2.x);
  const dz = abs(vector1.z - vector2.z);
  const dy = ignoreY ? 0 : abs(vector1.y - vector2.y);
  return max(dx, dy, dz);
}
var floor, random, sqrt, abs, max, min, round, sign, cos, sin, PI;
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
  }
});

// src/collision.ts
import { Entity } from "@minecraft/server";
var require_collision = __commonJS({
  "src/collision.ts"() {
    init_utils();
    Entity.prototype.isSameBlock = function(target) {
      return calculateSquareDistance(this.location, target.getCenter()) <= 0.5;
    };
    Entity.prototype.touchingSameBlock = function(target) {
      const entityHitBox = this.getAABB();
      const targetHitBox = {
        extent: { x: 0.5, y: 0.5, z: 0.5 },
        center: target.getCenter()
      };
      const dx = Math.abs(entityHitBox.center.x - targetHitBox.center.x);
      const dy = Math.abs(entityHitBox.center.y - targetHitBox.center.y);
      const dz = Math.abs(entityHitBox.center.z - targetHitBox.center.z);
      const sumExtentsX = entityHitBox.extent.x + targetHitBox.extent.x;
      const sumExtentsY = entityHitBox.extent.y + targetHitBox.extent.y;
      const sumExtentsZ = entityHitBox.extent.z + targetHitBox.extent.z;
      return dx < sumExtentsX && dy < sumExtentsY && dz < sumExtentsZ;
    };
    Entity.prototype.touchingEntities = function(targetList) {
      for (const target of targetList) {
        if (this.touchingEntity(target)) {
          return true;
        }
      }
      return false;
    };
    Entity.prototype.touchingEntity = function(target) {
      const entityHitBox = this.getAABB();
      const targetHitBox = target.getAABB();
      const dx = Math.abs(entityHitBox.center.x - targetHitBox.center.x);
      const dy = Math.abs(entityHitBox.center.y - targetHitBox.center.y);
      const dz = Math.abs(entityHitBox.center.z - targetHitBox.center.z);
      const sumExtentsX = entityHitBox.extent.x + targetHitBox.extent.x;
      const sumExtentsY = entityHitBox.extent.y + targetHitBox.extent.y;
      const sumExtentsZ = entityHitBox.extent.z + targetHitBox.extent.z;
      return dx < sumExtentsX && dy < sumExtentsY && dz < sumExtentsZ;
    };
  }
});
export default require_collision();
//# sourceMappingURL=collision.js.map
