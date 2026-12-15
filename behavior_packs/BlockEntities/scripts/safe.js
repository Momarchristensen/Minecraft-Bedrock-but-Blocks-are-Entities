var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/safe.ts
import {
  Block,
  Dimension
} from "@minecraft/server";
var require_safe = __commonJS({
  "src/safe.ts"() {
    function registerSafeMethod(prototype, methodName, safeMethodName = `${String(methodName)}Safe`) {
      prototype[safeMethodName] = function(...args) {
        try {
          return this[methodName].apply(this, args);
        } catch {
          return void 0;
        }
      };
    }
    registerSafeMethod(Block.prototype, "above");
    registerSafeMethod(Block.prototype, "below");
    registerSafeMethod(Block.prototype, "north");
    registerSafeMethod(Block.prototype, "east");
    registerSafeMethod(Block.prototype, "south");
    registerSafeMethod(Block.prototype, "west");
    registerSafeMethod(Dimension.prototype, "getBlock");
    registerSafeMethod(Dimension.prototype, "spawnParticle");
  }
});
export default require_safe();
//# sourceMappingURL=safe.js.map
