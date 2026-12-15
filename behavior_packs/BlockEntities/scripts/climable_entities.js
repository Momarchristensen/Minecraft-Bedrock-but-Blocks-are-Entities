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
function signVector(vector) {
  return {
    x: sign(vector.x),
    y: sign(vector.y),
    ...vector.z !== void 0 && { z: sign(vector.z) }
  };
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

// src/climable_entities.ts
import {
  ButtonState,
  DimensionTypes,
  EntityComponentTypes,
  InputButton,
  system as system2,
  world
} from "@minecraft/server";
var require_climable_entities = __commonJS({
  "src/climable_entities.ts"() {
    init_utils();
    system2.runInterval(() => {
      const entities = world.getEntities();
      const climbableEntities = Object.fromEntries(DimensionTypes.getAll().map((dimensionType) => [dimensionType.typeId, []]));
      for (const entity of entities) {
        if (!entity.isValid) {
          continue;
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily);
        if (entityFamilyComponent === void 0) {
          continue;
        }
        if (entityFamilyComponent.hasTypeFamily("climbable") || entityFamilyComponent.hasTypeFamily("climbable_scaffold")) {
          climbableEntities[entity.dimension.id]?.push(entity);
        }
      }
      const players = world.getAllPlayers();
      for (const player of players) {
        const playerInputInfo = player.inputInfo;
        const playerDimension = player.dimension;
        const playerSignedMovementVector = signVector(player.getMovementVector());
        const playerSignedVelocity = signVector(player.getVelocity());
        const touchingClimbableEntity = climbableEntities[playerDimension.id]?.find((entity) => {
          const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily);
          if (entityFamilyComponent?.hasTypeFamily("climbable_scaffold")) {
            return player.touchingEntity(entity);
          }
          return player.isSameBlock(entity);
        });
        player.climbingEntity = !player.isClimbing && !player.isFlying && touchingClimbableEntity !== void 0;
        if (player.climbingEntity) {
          const scaffoldEntity = touchingClimbableEntity?.getComponent(EntityComponentTypes.TypeFamily)?.hasTypeFamily("climbable_scaffold");
          if (playerInputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed || (playerSignedMovementVector.x !== 0 && playerSignedVelocity.x === 0 || playerSignedMovementVector.y !== 0 && playerSignedVelocity.z === 0) && !scaffoldEntity) {
            player.applyKnockback({ x: 0, z: 0 }, 0.2);
          } else if (!player.isOnGround) {
            let holdVelocity = playerInputInfo.getButtonState(InputButton.Sneak) === ButtonState.Pressed;
            if (scaffoldEntity) {
              holdVelocity = !holdVelocity;
            }
            if (holdVelocity) {
              player.applyKnockback({ x: 0, z: 0 }, 0);
            } else {
              player.applyKnockback({ x: 0, z: 0 }, -0.1);
            }
            player.triggerEvent("gravity_disabled");
          }
        } else {
          player.triggerEvent("gravity_enabled");
        }
      }
    });
  }
});
export default require_climable_entities();
//# sourceMappingURL=climable_entities.js.map
