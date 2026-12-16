var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/utils.ts
import {
  Direction,
  system
} from "@minecraft/server";
function fixWeirdoDirection(directionNumber) {
  switch (directionNumber) {
    case 0:
      return "east";
    case 1:
      return "west";
    case 2:
      return "south";
    case 3:
      return "north";
  }
  return void 0;
}
function toAxisList(axisList) {
  return typeof axisList === "string" ? axisList.split("") : axisList;
}
function addVector(vector, axisList, value) {
  const axes = toAxisList(axisList);
  const newVector = { ...vector };
  for (const axis of axes) {
    newVector[axis] += value;
  }
  return newVector;
}
function randomInt(minValue, maxValue) {
  return floor(random() * (maxValue - minValue + 1)) + minValue;
}
function multiplyVector(vector, axisList, value) {
  const axes = toAxisList(axisList);
  const newVector = { ...vector };
  for (const axis of axes) {
    newVector[axis] *= value;
  }
  return newVector;
}
function removeIdentifier(id) {
  return id.includes(":") ? id.split(":").slice(1).join(":") : id;
}
function lerp(minValue, maxValue, t) {
  return minValue + (maxValue - minValue) * t;
}
function normalizeAngle(rotation) {
  return (rotation % 360 + 360) % 360;
}
function directionToRotation(direction) {
  return directionRotationMap[direction];
}
function directionToVector(direction) {
  return directionVectorMap[direction];
}
function addVectors(...vectors) {
  const includeY = vectors.every((vector) => vector.y !== void 0);
  return vectors.reduce((sum, vector) => ({
    x: (sum.x ?? 0) + (vector.x ?? 0),
    z: (sum.z ?? 0) + (vector.z ?? 0),
    ...includeY ? { y: (sum.y ?? 0) + (vector.y ?? 0) } : {}
  }), { x: 0, z: 0, ...includeY ? { y: 0 } : {} });
}
function calculateDistance(vector1, vector2, ignoreY = false) {
  const dx = vector1.x - vector2.x;
  const dz = vector1.z - vector2.z;
  const dy = ignoreY ? 0 : vector1.y - vector2.y;
  return sqrt(dx * dx + dy * dy + dz * dz);
}
function calculateSquareDistance(vector1, vector2, ignoreY = false) {
  const dx = abs(vector1.x - vector2.x);
  const dz = abs(vector1.z - vector2.z);
  const dy = ignoreY ? 0 : abs(vector1.y - vector2.y);
  return max(dx, dy, dz);
}
function angleDifference(angle1, angle2) {
  const diff = abs(normalizeAngle(angle1) - normalizeAngle(angle2));
  return diff > 180 ? 360 - diff : diff;
}
function getRandomItem(list) {
  return list[randomInt(0, list.length - 1)];
}
function signVector(vector) {
  return {
    x: sign(vector.x),
    y: sign(vector.y),
    ...vector.z !== void 0 && { z: sign(vector.z) }
  };
}
function vectorsAreEqual(vector1, vector2) {
  vector1 = fixVector(vector1, 6);
  vector2 = fixVector(vector2, 6);
  return vector1.x === vector2.x && vector1.y === vector2.y && vector1.z === vector2.z;
}
function fixVector(vector, decimalPlaces = 0) {
  const newVector = {
    x: fix(vector.x, decimalPlaces),
    y: fix(vector.y, decimalPlaces),
    ...vector.z !== void 0 && { z: fix(vector.z, decimalPlaces) }
  };
  return newVector;
}
function fix(number, decimalPlaces = 0) {
  const factor = 10 ** decimalPlaces;
  return round(number * factor) / factor;
}
function centerVector(vector, floorY = false) {
  return { x: floor(vector.x) + 0.5, y: floor(vector.y + 0.01) + (floorY ? 0 : 0.5), z: floor(vector.z) + 0.5 };
}
function formatVector(vector) {
  return `${vector.x}, ${vector.y}, ${vector.z}`;
}
function reverseDirection(direction) {
  return reverseDirectionMap[direction];
}
function rotateDirection(direction, angle) {
  const directionList = ["north", "east", "south", "west"];
  const index = directionList.indexOf(direction);
  const steps = floor(angle / 90) % 4;
  const newIndex = (index + steps + 4) % 4;
  return directionList[newIndex];
}
function rotationToVector(rotation) {
  const pitchRad = rotation.x * (Math.PI / 180);
  const yawRad = rotation.y * (Math.PI / 180);
  const x = -Math.sin(yawRad) * Math.cos(pitchRad);
  const y = -Math.sin(pitchRad);
  const z = Math.cos(yawRad) * Math.cos(pitchRad);
  return fixVector({ x, y, z }, 6);
}
function rotateVector(vector, center, axis, angleDeg) {
  const angle = angleDeg * (PI / 180);
  const hasZ = vector.z !== void 0;
  const centerHasZ = center.z !== void 0;
  const x = vector.x - center.x;
  const y = vector.y - center.y;
  const z = hasZ ? vector.z - (center.z ?? 0) : 0;
  let xNew = x, yNew = y, zNew = z;
  switch (axis.toLowerCase()) {
    case "x":
      yNew = y * cos(angle) - z * sin(angle);
      zNew = y * sin(angle) + z * cos(angle);
      break;
    case "y":
      xNew = x * cos(angle) + z * sin(angle);
      zNew = -x * sin(angle) + z * cos(angle);
      break;
    case "z":
      xNew = x * cos(angle) - y * sin(angle);
      yNew = x * sin(angle) + y * cos(angle);
      break;
  }
  const result = { x: xNew + center.x, y: yNew + center.y };
  if (hasZ && centerHasZ) {
    result.z = zNew + center.z;
  }
  return result;
}
function isDirectionName(value) {
  return typeof value === "string" && directionNames.includes(value);
}
var floor, random, sqrt, abs, max, min, round, sign, cos, sin, PI, directionRotationMap, directionVectorMap, reverseDirectionMap, directionNames;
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
    directionRotationMap = {
      north: { x: 0, y: -180 },
      east: { x: 0, y: -90 },
      south: { x: 0, y: 0 },
      west: { x: 0, y: 90 },
      up: { x: -90, y: 0 },
      down: { x: 90, y: 0 }
    };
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
    directionNames = ["north", "east", "south", "west", "up", "down"];
  }
});

// src/commands.ts
import {
  BlockComponentTypes,
  BlockTypes,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  EntityComponentTypes,
  EntityTypes,
  system as system2
} from "@minecraft/server";
var require_commands = __commonJS({
  "src/commands.ts"() {
    "use strict";
    init_utils();
    system2.beforeEvents.startup.subscribe((event) => {
      const customCommandRegistry = event.customCommandRegistry;
      customCommandRegistry.registerCommand({
        name: "be:block",
        description: "Set the block at your current position",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ name: "be:block_id", type: CustomCommandParamType.String }]
      }, (source, blockId) => {
        if (!blockId.includes(":")) {
          blockId = `minecraft:${blockId}`;
        }
        const entity = source.sourceEntity;
        if (entity === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to set block: Command source must be an entity."
          };
        }
        system2.run(() => {
          entity.dimension.setBlockType(entity.location, blockId);
        });
        return {
          status: CustomCommandStatus.Success,
          message: `Set block at ${formatVector(centerVector(entity.location, true))} to '${blockId}'.`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:list_inv",
        description: "Lists all items in an entity's inventory",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
      }, (source) => {
        const entity = source.sourceEntity;
        if (entity === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to list inventory: Command source must be an entity."
          };
        }
        const entityInventory = entity.getComponent(EntityComponentTypes.Inventory)?.container;
        if (entityInventory === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to list inventory: Entity '${entity.typeId}' does not have an inventory.`
          };
        }
        const itemIdList = [];
        for (let i = 0; i < entityInventory.size; i++) {
          const item = entityInventory.getItem(i);
          if (item === void 0) {
            continue;
          }
          itemIdList.push(item.typeId);
        }
        console.warn(JSON.stringify(itemIdList, null, 2));
        return {
          status: CustomCommandStatus.Success,
          message: `Listed ${itemIdList.length} occupied inventory slots out of ${entityInventory.size}. Item IDs have been printed to the console.`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:waila",
        description: "Displays information about the block you are looking at",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
      }, (source) => {
        const entity = source.sourceEntity;
        if (entity === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to inspect block: Command source must be an entity."
          };
        }
        const block = entity.getBlockFromViewDirection()?.block;
        if (block === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to inspect block: You are not looking at a block."
          };
        }
        const allStates = block.permutation.getAllStates();
        const itemLocalizationKey = block.getItemStack()?.localizationKey;
        console.warn(
          block.typeId,
          JSON.stringify(allStates, null, 2),
          block.localizationKey,
          itemLocalizationKey
        );
        return {
          status: CustomCommandStatus.Success,
          message: `Block information for '${block.typeId}' has been printed to the console.`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:block_entity",
        description: "Spawns a block entity at the specified location",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
      }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension;
        if (dimension === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to spawn block entity: Could not determine the source dimension."
          };
        }
        const block = dimension.getBlockSafe(location);
        if (block === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to spawn block entity: No valid block exists at ${formatVector(centerVector(location, true))}.`
          };
        }
        system2.run(() => {
          block.spawnBlockEntity();
        });
        return {
          status: CustomCommandStatus.Success,
          message: `Successfully spawned a block entity at ${formatVector(centerVector(location, true))} (${block.typeId}).`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:components",
        description: "Lists the components of a block and its corresponding item",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
      }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension;
        if (dimension === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to retrieve components: Could not determine the source dimension."
          };
        }
        const block = dimension.getBlockSafe(location);
        if (block === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to retrieve components: No valid block exists at ${formatVector(centerVector(location, true))}.`
          };
        }
        const item = block.getItemStack(1, true);
        if (item === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to retrieve components: Block '${block.typeId}' does not have a corresponding item.`
          };
        }
        const blockComponents = block.getComponents().map((component) => component.typeId);
        const itemComponents = item.getComponents().map((component) => component.typeId);
        return {
          status: CustomCommandStatus.Success,
          message: [
            `Components for '${block.typeId}' at ${formatVector(centerVector(location, true))}:`,
            `Block Components (${blockComponents.length}): ${blockComponents.length > 0 ? blockComponents.join(", ") : "None"}`,
            `Item Components (${itemComponents.length}): ${itemComponents.length > 0 ? itemComponents.join(", ") : "None"}`
          ].join("\n")
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:inventory_size",
        description: "Displays the inventory size of a block",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
      }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension;
        if (dimension === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to inspect inventory: Could not determine the source dimension."
          };
        }
        const block = dimension.getBlockSafe(location);
        if (block === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to inspect inventory: No valid block exists at ${formatVector(centerVector(location, true))}.`
          };
        }
        const blockInventory = block.getComponent(BlockComponentTypes.Inventory)?.container;
        return {
          status: CustomCommandStatus.Success,
          message: blockInventory !== void 0 ? `Block '${block.typeId}' at ${formatVector(centerVector(location, true))} has an inventory with ${blockInventory.size} slots.` : `Block '${block.typeId}' at ${formatVector(centerVector(location, true))} does not have an inventory.`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:remove",
        description: "Removes the selected entities",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ name: "be:entities", type: CustomCommandParamType.EntitySelector }]
      }, (_, entities) => {
        system2.run(() => {
          for (const entity of entities) {
            try {
              entity.remove();
            } catch {
            }
          }
        });
        return {
          status: CustomCommandStatus.Success,
          message: `Successfully removed ${entities.length} ${entities.length === 1 ? "entity" : "entities"}.`
        };
      });
      const ignoredBlockIds = /* @__PURE__ */ new Set([
        "minecraft:air",
        "minecraft:tnt"
      ]);
      customCommandRegistry.registerCommand({
        name: "be:missing_entity",
        description: "Gets the first block id that does not have a block entity",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
      }, () => {
        const missingBlockIds = BlockTypes.getAll().map((blockType) => blockType.id).filter((blockId) => {
          if (ignoredBlockIds.has(blockId) || blockId.includes("copper_golem_statue")) {
            return false;
          }
          return EntityTypes.get(`be:${removeIdentifier(blockId)}`) === void 0;
        }).sort();
        if (missingBlockIds.length === 0) {
          return {
            status: CustomCommandStatus.Success,
            message: "Every block has a block entity."
          };
        }
        console.warn(JSON.stringify(missingBlockIds, null, 2));
        return {
          status: CustomCommandStatus.Success,
          message: `First block without a block entity: '${missingBlockIds[0]}' (${missingBlockIds.length} missing in total, full list printed to the console).`
        };
      });
    });
  }
});

// src/saves.ts
import {
  Entity,
  world
} from "@minecraft/server";
var savedDataStore;
var init_saves = __esm({
  "src/saves.ts"() {
    "use strict";
    Entity.prototype.saveData = function(property) {
      const value = this.savedData[property];
      this.savedData[property] = value;
      this.setDynamicProperty(property, JSON.stringify(value));
    };
    Entity.prototype.loadData = function() {
      if (!this.isValid) {
        return;
      }
      for (const id of this.getDynamicPropertyIds()) {
        const property = this.getDynamicProperty(id);
        if (typeof property === "string") {
          this.savedData[id] = JSON.parse(property);
        }
      }
      this.loadedData = true;
    };
    world.afterEvents.worldLoad.subscribe(() => {
      const entities = world.getEntities();
      for (const entity of entities) {
        entity.loadData();
      }
    });
    world.afterEvents.entityLoad.subscribe((event) => {
      const entity = event.entity;
      if (!entity.isValid) {
        return;
      }
      entity.loadData();
    });
    savedDataStore = /* @__PURE__ */ new WeakMap();
    Object.defineProperty(Entity.prototype, "savedData", {
      configurable: true,
      get() {
        let data = savedDataStore.get(this);
        if (data === void 0) {
          data = {};
          savedDataStore.set(this, data);
        }
        return data;
      }
    });
  }
});

// src/block_entities.ts
import {
  Block,
  BlockComponentTypes as BlockComponentTypes2,
  BlockPermutation,
  Dimension,
  DimensionTypes,
  Entity as Entity2,
  EntityComponentTypes as EntityComponentTypes2,
  EntityDamageCause,
  EntitySwingSource,
  EntityTypes as EntityTypes2,
  EquipmentSlot,
  GameMode,
  ItemComponentTypes,
  ItemStack,
  MolangVariableMap,
  Player,
  system as system3,
  world as world2
} from "@minecraft/server";
function blockDirectionToDirection(blockDirection) {
  return blockDirections[blockDirection];
}
var ignoredBlockStates, blockDirections, cookableFoodTypes;
var init_block_entities = __esm({
  "src/block_entities.ts"() {
    "use strict";
    init_utils();
    Block.prototype.getStairStates = function() {
      const block = this;
      const blockPermutation = block.permutation;
      const blockStates = blockPermutation.getAllStates();
      if (!("weirdo_direction" in blockStates)) {
        return void 0;
      }
      const blockDirection = fixWeirdoDirection(blockStates.weirdo_direction);
      if (blockDirection === void 0) {
        return void 0;
      }
      const blockUpsideDown = blockStates.upside_down_bit;
      const backBlock = block.offset(directionToVector(reverseDirection(blockDirection)));
      const forwardBlock = block.offset(directionToVector(blockDirection));
      if (backBlock === void 0 || forwardBlock === void 0) {
        return void 0;
      }
      if (backBlock.hasTag("minecraft:cornerable_stairs")) {
        if (blockUpsideDown === backBlock.permutation.getState("upside_down_bit")) {
          const backBlockDirection = fixWeirdoDirection(backBlock.permutation.getState("weirdo_direction"));
          if (rotateDirection(blockDirection, 90) === backBlockDirection) {
            return { ["visible_side"]: "right", ["inverted"]: false };
          } else if (rotateDirection(blockDirection, -90) === backBlockDirection) {
            return { ["visible_side"]: "left", ["inverted"]: false };
          }
          return { ["visible_side"]: "none", ["inverted"]: false };
        }
      }
      if (forwardBlock.hasTag("minecraft:cornerable_stairs")) {
        if (blockUpsideDown === forwardBlock.permutation.getState("upside_down_bit")) {
          const forwardBlockDirection = fixWeirdoDirection(forwardBlock.permutation.getState("weirdo_direction"));
          if (rotateDirection(blockDirection, 90) === forwardBlockDirection) {
            return { ["visible_side"]: "right", ["inverted"]: true };
          } else if (rotateDirection(blockDirection, -90) === forwardBlockDirection) {
            return { ["visible_side"]: "left", ["inverted"]: true };
          }
          return { ["visible_side"]: "none", ["inverted"]: false };
        }
      }
      return { ["visible_side"]: "none", ["inverted"]: false };
    };
    world2.afterEvents.entityHitBlock.subscribe((event) => {
      const entity = event.damagingEntity;
      const block = event.hitBlock;
      block.spawnBlockEntity(entity);
    });
    world2.afterEvents.playerInteractWithEntity.subscribe((event) => {
      const player = event.player;
      const entity = event.target;
      const item = event.itemStack;
      if (entity.isBlockEntity()) {
        entity.handleInteraction(player, item);
      }
    });
    world2.afterEvents.projectileHitEntity.subscribe((event) => {
      const hitEntity = event.getEntityHit().entity;
      const projectile = event.projectile;
      if (hitEntity?.isBlockEntity()) {
        const hitEntityFamilyComponent = hitEntity.getComponent(EntityComponentTypes2.TypeFamily);
        if (hitEntityFamilyComponent !== void 0 && (hitEntityFamilyComponent.hasTypeFamily("campfire") || hitEntityFamilyComponent.hasTypeFamily("soul_campfire"))) {
          if (projectile.typeId === "minecraft:arrow" && projectile.savedData.isOnFire && hitEntity.getProperty("property:extinguished") || ["minecraft:small_fireball", "minecraft:fireball"].includes(projectile.typeId) && world2.gameRules.mobGriefing) {
            hitEntity.setProperty("property:extinguished", false);
          }
        }
      }
    });
    world2.afterEvents.playerSwingStart.subscribe((event) => {
      const player = event.player;
      const swingSource = event.swingSource;
      if (player.isSurvivalGameMode()) {
        if (swingSource === EntitySwingSource.Mine) {
          const block = player.getBlockFromViewDirection({ includeLiquidBlocks: false, includePassableBlocks: true })?.block;
          if (block !== void 0) {
          }
        }
      }
    });
    world2.beforeEvents.explosion.subscribe((event) => {
      const blockList = event.getImpactedBlocks();
      const source = event.source;
      for (const block of blockList) {
        system3.run(() => {
          block.spawnBlockEntity(source);
        });
      }
      event.setImpactedBlocks([]);
    });
    ignoredBlockStates = [
      "wall_block_type",
      "wood_type",
      "upper_block_bit",
      "color",
      "stability",
      "stability_check",
      "top_slot_bit",
      "stone_slab_type",
      "stone_slab_type_2",
      "stone_slab_type_3",
      "stone_slab_type_4",
      "sand_stone_type",
      "stone_brick_type",
      "chisel_type",
      "prismarine_block_type",
      "deprecated",
      "dirt_type",
      "stone_type",
      "sand_type",
      "new_log_type",
      "old_log_type",
      "stripped_bit",
      "persistent_bit",
      "old_leaf_type",
      "update_bit",
      "new_leaf_type",
      "age_bit",
      "sapling_type",
      "growing_plant_age",
      "tall_grass_type",
      "double_plant_type",
      "coral_color",
      "coral_hang_type_bit",
      "flower_type",
      "double_plant_type",
      "twisting_vines_age",
      "weeping_vines_age",
      "kelp_age",
      "coral_fan_direction",
      //???
      "covered_bit",
      "natural",
      "active",
      "monster_egg_stone_type",
      "infiniburn_bit",
      "sponge_type",
      "head_piece_bit",
      "occupied_bit"
    ];
    blockDirections = ["south", "west", "north", "east"];
    Block.prototype.spawnBlockEntity = function(entity, cause = EntityDamageCause.entityAttack) {
      const block = this;
      if (!block.isValid || block.isAir || block.isLiquid) {
        return void 0;
      }
      const blockTypeId = block.typeId;
      const blockStates = block.permutation.getAllStates();
      if ((blockStates.upper_block_bit ?? false) || blockStates.sea_grass_type === "double_top") {
        block.below()?.spawnBlockEntity(entity, cause);
        return void 0;
      }
      if (blockStates.head_piece_bit ?? false) {
        const blockDirection = blockStates.direction;
        const blockDirectionVector = directionToVector(reverseDirection(blockDirectionToDirection(blockDirection)));
        block.offset(blockDirectionVector)?.spawnBlockEntity(entity, cause);
        return void 0;
      }
      const spawnEntityTypeId = block.getBlockEntityId();
      const specialCase = getSpecialCase();
      if (EntityTypes2.get(spawnEntityTypeId) === void 0 && specialCase === void 0) {
        return void 0;
      }
      const extraStates = block.getExtraStates();
      const blockInventoryList = [];
      const blockInventory = block.getComponent(BlockComponentTypes2.Inventory)?.container;
      if (blockInventory !== void 0) {
        for (let i = 0; i < blockInventory.size; i++) {
          const slot = blockInventory.getSlot(i);
          blockInventoryList.push(slot.getItem());
          slot.setItem(void 0);
        }
      }
      block.setType("air");
      if (blockStates.upper_block_bit !== void 0 || blockStates.sea_grass_type === "double_bot") {
        block.above()?.setType("air");
      }
      if ((blockStates.head_piece_bit || void 0) ?? false) {
        const blockDirection = blockStates.direction;
        const blockDirectionVector = directionToVector(blockDirectionToDirection(blockDirection));
        block.offset(blockDirectionVector)?.setType("air");
      }
      if (specialCase === true || extraStates === void 0) {
        return void 0;
      }
      const spawnLocation = block.bottomCenter();
      let blockEntity = specialCase instanceof Entity2 ? specialCase : void 0;
      blockEntity ??= block.dimension.spawnEntity(spawnEntityTypeId, spawnLocation);
      if (!blockEntity.isValid) {
        return void 0;
      }
      const properties = {};
      if (blockEntity.typeId.startsWith("be:")) {
        const allStates = { ...extraStates, ...blockStates };
        for (const stateId in allStates) {
          const propertyId = stateId.replace("minecraft:", "");
          const value = allStates[stateId];
          if (value === void 0 || ignoredBlockStates.includes(propertyId) && extraStates[stateId] === void 0) {
            continue;
          }
          blockEntity.setProperty(`property:${propertyId}`, value);
          properties[propertyId] = blockStates[stateId];
        }
      }
      blockEntity.resolveEntityEvents(properties);
      const blockEntityFamilyComponent = blockEntity.getComponent(EntityComponentTypes2.TypeFamily);
      if (blockEntityFamilyComponent !== void 0) {
        if (blockEntityFamilyComponent.hasTypeFamily("bed")) {
          const blockDirection = blockStates.direction;
          const offset = multiplyVector(directionToVector(blockDirectionToDirection(blockDirection)), "xz", 0.5);
          blockEntity.teleport(addVectors(spawnLocation, offset));
        }
        if (blockEntityFamilyComponent.hasTypeFamily("lower_spawn")) {
          blockEntity.teleport(addVector(blockEntity.location, "y", -0.0625));
        }
        if (blockEntityFamilyComponent.hasTypeFamily("random_offset")) {
          blockEntity.teleport(addVectors(blockEntity.location, { x: randomInt(-25, 25) / 100, y: 0, z: randomInt(-25, 25) / 100 }));
        }
      }
      if (entity !== void 0 && !entity.isValid) {
        entity = void 0;
      }
      if (blockInventoryList.length > 0) {
        const blockEntityInventory = blockEntity.getComponent(EntityComponentTypes2.Inventory)?.container;
        if (blockEntityInventory !== void 0) {
          for (let i = 0; i < blockInventoryList.length; i++) {
            const item = blockInventoryList[i];
            blockEntityInventory.setItem(i, item);
          }
        } else {
          for (const item of blockInventoryList) {
            if (item === void 0) {
              continue;
            }
            blockEntity.dimension.spawnItem(item, blockEntity.getCenter());
          }
        }
      }
      return blockEntity;
      function getSpecialCase() {
        if (blockTypeId === "minecraft:tnt") {
          block.dimension.spawnEntity("minecraft:tnt", block.bottomCenter());
          return true;
        } else if (blockTypeId.includes("copper_golem_statue")) {
          const spawnedEntity = block.dimension.spawnEntity("copper_golem", block.bottomCenter());
          spawnedEntity.setProperty("minecraft:is_waxed", blockTypeId.startsWith("waxed_"));
          let oxidationLevel = "unoxidized";
          if (blockTypeId.includes("exposed_")) {
            oxidationLevel = "exposed";
          } else if (blockTypeId.includes("weathered_")) {
            oxidationLevel = "weathered";
          } else if (blockTypeId.includes("oxidized_")) {
            oxidationLevel = "oxidized";
          }
          spawnedEntity.setProperty("minecraft:oxidation_level", oxidationLevel);
          return spawnedEntity;
        }
        return void 0;
      }
    };
    Block.prototype.getBlockEntityId = function() {
      const blockTypeId = this.typeId;
      const spawnEntityTypeId = `be:${removeIdentifier(blockTypeId)}`;
      return spawnEntityTypeId;
    };
    Block.prototype.getExtraStates = function() {
      if (this.hasTag("minecraft:cornerable_stairs")) {
        return this.getStairStates() ?? {};
      } else if (this.typeId === "minecraft:chorus_plant") {
        return this.getChorusStates();
      } else if (this.typeId === "minecraft:bed") {
        return { color: this.getBedColor() };
      } else if (this.typeId === "minecraft:scaffolding") {
        return { grounded: !this.below()?.isAir };
      } else if (this.typeId === "minecraft:cave_vines") {
        const caveVineTypeIds = [
          "minecraft:cave_vines",
          "minecraft:cave_vines_body_with_berries",
          "minecraft:cave_vines_head_with_berries"
        ];
        const blockBlockTypeId = this.below()?.typeId;
        if (blockBlockTypeId === void 0) {
          return { is_head: false };
        }
        return { is_head: !caveVineTypeIds.includes(blockBlockTypeId) };
      } else if (this.typeId === "minecraft:twisting_vines" || this.typeId === "minecraft:kelp") {
        return { is_head: this.above()?.typeId !== this.typeId };
      } else if (this.typeId === "minecraft:weeping_vines") {
        return { is_head: this.below()?.typeId !== this.typeId };
      } else if (this.typeId === "minecraft:waterlily") {
        return { cardinal_direction: getRandomItem(["north", "east", "south", "west"]) };
      } else if (this.typeId === "minecraft:lectern") {
        return { has_book: this.getComponent(EntityComponentTypes2.Inventory)?.container?.getItem(0) !== void 0 };
      }
      return {};
    };
    cookableFoodTypes = {
      "minecraft:beef": "minecraft:cooked_beef",
      "minecraft:chicken": "minecraft:cooked_chicken",
      "minecraft:rabbit": "minecraft:cooked_rabbit",
      "minecraft:porkchop": "minecraft:cooked_porkchop",
      "minecraft:mutton": "minecraft:cooked_mutton",
      "minecraft:cod": "minecraft:cooked_cod",
      "minecraft:salmon": "minecraft:cooked_salmon",
      "minecraft:potato": "minecraft:baked_potato",
      "minecraft:kelp": "minecraft:dried_kelp"
    };
    Entity2.prototype.handleInteraction = function(player, item) {
      let entity = this;
      let typeId = entity.typeId.replace("be:", "minecraft:");
      const entityDimension = entity.dimension;
      const blockId = entity.typeId.replace("be:", "minecraft:");
      const entityFamilyComponent = entity.getComponent(EntityComponentTypes2.TypeFamily);
      const blockStates = BlockPermutation.resolve(blockId).getAllStates();
      const properties = {};
      const originalProperties = {};
      for (const stateId in blockStates) {
        const propertyId = stateId.replace("minecraft:", "");
        if (ignoredBlockStates.includes(propertyId)) {
          continue;
        }
        properties[propertyId] = entity.getProperty(`property:${propertyId}`);
        originalProperties[propertyId] = properties[propertyId];
      }
      if (entityFamilyComponent !== void 0) {
        if (typeof properties.open_bit === "boolean") {
          if (entityFamilyComponent.hasTypeFamily("fence_gate")) {
            const cardinalDirection = properties.cardinal_direction;
            if (isDirectionName(cardinalDirection)) {
              properties.open_bit = !properties.open_bit;
              const entityRotation = directionToRotation(cardinalDirection).y;
              const playerRotation = player.getRotation().y;
              if (angleDifference(entityRotation, playerRotation) < 45) {
                properties.cardinal_direction = reverseDirection(cardinalDirection);
              }
              entityDimension.playBlockSound(blockId, `fence_gate.${properties.open_bit ? "open" : "close"}`, entity.location);
            }
          }
          if (entityFamilyComponent.hasTypeFamily("door") && !entityFamilyComponent.hasTypeFamily("locked")) {
            properties.open_bit = !properties.open_bit;
            entityDimension.playBlockSound(blockId, `door.${properties.open_bit ? "open" : "close"}`, entity.location);
          }
          if (entityFamilyComponent.hasTypeFamily("trapdoor") && !entityFamilyComponent.hasTypeFamily("locked")) {
            properties.open_bit = !properties.open_bit;
            entityDimension.playBlockSound(blockId, `trapdoor.${properties.open_bit ? "open" : "close"}`, entity.location);
          }
        }
        if (entityFamilyComponent.hasTypeFamily("cake") && typeof properties.bite_counter === "number") {
          if (eatCake(player)) {
            properties.bite_counter++;
            if (properties.bite_counter > 6) {
              entity.remove();
              return;
            }
          }
        }
        if (entityFamilyComponent.hasTypeFamily("candle_cake")) {
          if (eatCake(player)) {
            this.dimension.spawnItem(new ItemStack(this.typeId.replace("be:", "minecraft:").replace("_cake", "")), this.location);
            properties.bite_counter = 1;
            entityDimension.playSound("random.burp", player.getHeadLocation(), { pitch: randomInt(90, 100) / 100, volume: 0.5 });
            typeId = "minecraft:cake";
          }
        }
        if (entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire")) {
          if (item !== void 0) {
            const hasFireAspect = item.getComponent(ItemComponentTypes.Enchantable)?.hasEnchantment("fire_aspect");
            if (typeof properties.extinguished === "boolean") {
              if ((item.typeId === "minecraft:flint_and_steel" || item.typeId === "minecraft:fire_charge" || hasFireAspect) && properties.extinguished) {
                properties.extinguished = false;
                entityDimension.playSound("fire.ignite", entity.getCenter(), { volume: 1, pitch: randomInt(80, 120) / 100 });
                if (item.typeId === "minecraft:fire_charge") {
                  player.useUpItem();
                  entityDimension.playSound("mob.ghast.fireball", entity.getCenter());
                } else {
                  player.damageItem();
                }
              } else if (item.typeId.includes("_shovel") && !properties.extinguished) {
                properties.extinguished = true;
                entityDimension.extinguishEffect(entity.getCenter());
              } else if (Object.keys(cookableFoodTypes).includes(item.typeId)) {
                const entityInventory = this.getComponent(EntityComponentTypes2.Inventory)?.container;
                const emptySlot = entityInventory?.firstEmptySlot();
                if (entityInventory !== void 0 && emptySlot !== void 0) {
                  const itemCopy = item.clone();
                  itemCopy.amount = 1;
                  entityInventory.setItem(emptySlot, itemCopy);
                  player.useUpItem();
                  entity.dimension.playSound("block.itemframe.add_item", entity.getCenter());
                }
              }
            }
          }
        }
        if (entityFamilyComponent.hasTypeFamily("respawn_anchor") && typeof properties.respawn_anchor_charge === "number") {
          if (item?.typeId === "minecraft:glowstone" && properties.respawn_anchor_charge < 4) {
            properties.respawn_anchor_charge++;
            this.dimension.playSound("respawn_anchor.charge", this.getCenter(), { pitch: randomInt(80, 120) / 100 });
          } else if (properties.respawn_anchor_charge > 0) {
            if (this.dimension.id !== DimensionTypes.get("minecraft:nether")?.typeId) {
              if (world2.gameRules.respawnBlocksExplode) {
                this.dimension.createExplosion(this.getCenter(), 5, { breaksBlocks: true, source: this });
                this.remove();
              }
            }
          }
        }
      }
      function eatCake(targetPlayer) {
        const playerHungerComponent = targetPlayer.getComponent(EntityComponentTypes2.Hunger);
        if (playerHungerComponent !== void 0 && (playerHungerComponent.currentValue < 20 || targetPlayer.getGameMode() === GameMode.Creative)) {
          const playerSaturationComponent = targetPlayer.getComponent(EntityComponentTypes2.Saturation);
          if (playerSaturationComponent !== void 0) {
            playerHungerComponent.setCurrentValue(Math.min(playerHungerComponent.currentValue + 2, 20));
            playerSaturationComponent.setCurrentValue(Math.min(playerSaturationComponent.currentValue + 0.4, 20));
            targetPlayer.dimension.playSound("random.burp", targetPlayer.getHeadLocation(), { pitch: randomInt(90, 100) / 100, volume: 0.5 });
            return true;
          }
          return false;
        }
        return false;
      }
      let changed = false;
      if (typeId !== entity.typeId.replace("be:", "minecraft:")) {
        entity = entity.changeEntityTypeId(typeId.replace("minecraft:", "be:"));
        changed = true;
      }
      for (const propertyId in properties) {
        if (properties[propertyId] !== void 0 && properties[propertyId] !== originalProperties[propertyId]) {
          changed = true;
          entity.setProperty(`property:${propertyId}`, properties[propertyId]);
        }
      }
      if (changed) {
        entity.resolveEntityEvents(properties);
      }
    };
    Entity2.prototype.handleTick = function() {
      const entityDimension = this.dimension;
      const blockId = this.typeId.replace("be:", "minecraft:");
      const entityFamilyComponent = this.getComponent(EntityComponentTypes2.TypeFamily);
      const blockStates = BlockPermutation.resolve(blockId).getAllStates();
      const properties = {};
      const originalProperties = {};
      for (const stateId in blockStates) {
        const propertyId = stateId.replace("minecraft:", "");
        if (ignoredBlockStates.includes(propertyId)) {
          continue;
        }
        properties[propertyId] = this.getProperty(`property:${propertyId}`);
        originalProperties[propertyId] = properties[propertyId];
      }
      if (entityFamilyComponent?.hasTypeFamily("big_dripleaf")) {
        if (typeof properties.big_dripleaf_head === "boolean" && properties.big_dripleaf_head) {
          const players = world2.getAllPlayers();
          this.savedData.tilt ??= { state: properties.big_dripleaf_tilt, timer: 0 };
          const tiltState = this.savedData.tilt.state;
          if (tiltState === "none") {
            for (const player of players) {
              if (!player.isOnGround || player.location.y < this.location.y + 0.9 || !player.touchingEntity(this)) {
                continue;
              }
              this.savedData.tilt = { state: "unstable", timer: 10 };
              properties.big_dripleaf_tilt = "unstable";
            }
          } else if (tiltState === "unstable") {
            this.savedData.tilt.timer--;
            if (this.savedData.tilt.timer <= 0) {
              entityDimension.playSound("tilt_down.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 });
              this.savedData.tilt = { state: "partial_tilt", timer: 10 };
              properties.big_dripleaf_tilt = "partial_tilt";
            }
          } else if (tiltState === "partial_tilt") {
            this.savedData.tilt.timer--;
            if (this.savedData.tilt.timer <= 0) {
              entityDimension.playSound("tilt_down.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 });
              this.savedData.tilt = { state: "full_tilt", timer: 100 };
              properties.big_dripleaf_tilt = "full_tilt";
            }
          } else {
            this.savedData.tilt.timer--;
            if (this.savedData.tilt.timer <= 0) {
              entityDimension.playSound("tilt_up.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 });
              this.savedData.tilt = { state: "none", timer: 0 };
              properties.big_dripleaf_tilt = "none";
            }
          }
          this.saveData("tilt");
        }
      }
      if (entityFamilyComponent !== void 0) {
        if (entityFamilyComponent.hasTypeFamily("frog_spawn")) {
          if (this.spawnTimer === void 0) {
            this.spawnTimer = randomInt(3600, 12e3);
          } else {
            this.spawnTimer--;
          }
          if (this.spawnTimer <= 0) {
            const tadPoleCount = randomInt(2, 5);
            for (let i = 0; i < tadPoleCount; i++) {
              this.dimension.spawnEntity("tadpole", addVector(this.location, "y", -0.5));
            }
            this.remove();
            return;
          }
        }
        if (entityFamilyComponent.hasTypeFamily("suspicious_block")) {
          if (this.savedData.wasFalling && !this.isFalling) {
            this.applyDamage(1e3, { cause: EntityDamageCause.fall });
          }
          this.savedData.wasFalling = this.isFalling;
          this.saveData("wasFalling");
        }
        if ((entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire")) && typeof properties.extinguished === "boolean") {
          if (this.isInWater && !properties.extinguished) {
            properties.extinguished = true;
            entityDimension.extinguishEffect(this.getCenter());
          }
          if (!properties.extinguished) {
            if (Math.random() < 0.11) {
              const count = Math.floor(Math.random() * 2) + 2;
              for (let i = 0; i < count; i++) {
                if (this.dimension.isChunkLoaded(this.location)) {
                  const tallSmoke = this.getAllBlocksStandingOn().some((block) => block.typeId === "minecraft:hay_block");
                  entityDimension.spawnParticleSafe(tallSmoke ? "minecraft:campfire_tall_smoke_particle" : "minecraft:campfire_smoke_particle", {
                    x: this.location.x + Math.random() / 4 * (Math.random() < 0.5 ? 1 : -1),
                    y: this.location.y + 0.4,
                    z: this.location.z + Math.random() / 4 * (Math.random() < 0.5 ? 1 : -1)
                  });
                }
              }
            }
            if (randomInt(1, 10) === 1) {
              this.dimension.playSound("block.campfire.crackle", this.getCenter(), { volume: randomInt(50, 150) / 100, pitch: randomInt(60, 130) / 100 });
            }
          }
          const entityRiders = this.getComponent(EntityComponentTypes2.Rideable)?.getRiders();
          const entityInventory = this.getComponent(EntityComponentTypes2.Inventory)?.container;
          const entityCardinalDirection = this.getProperty("property:cardinal_direction");
          const cookingTimes = this.savedData.cookingTimes ?? [0, 0, 0, 0];
          if (entityRiders !== void 0 && entityCardinalDirection !== void 0 && entityInventory !== void 0) {
            for (let i = 0; i < entityRiders.length; i++) {
              const riderEntity = entityRiders[i];
              if (riderEntity === void 0) {
                continue;
              }
              const item = entityInventory.getItem(i);
              const itemTypeId = item?.typeId ?? "air";
              if (riderEntity.itemId !== itemTypeId) {
                riderEntity.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${itemTypeId}`);
                riderEntity.itemId = itemTypeId;
                const entityYRotation = this.getRotation().y;
                const entityCardinalRotation = {
                  north: -90,
                  east: 0,
                  south: 180,
                  west: 90
                }[entityCardinalDirection];
                const rotation = i * 90 + entityCardinalRotation + entityYRotation;
                riderEntity.setProperty("property:rotation", -rotation - 90);
                riderEntity.setProperty("property:scale", 0.71);
                const forwardVector = rotationToVector({ x: 0, y: rotation });
                const sideVector = rotationToVector({ x: 0, y: rotation - 90 });
                const offsetVector = addVectors(forwardVector, sideVector);
                riderEntity.setProperty("property:offset_x", 0.2625 * offsetVector.x);
                riderEntity.setProperty("property:offset_y", 0.44444444);
                riderEntity.setProperty("property:offset_z", 0.2625 * offsetVector.z);
              }
              if (item !== void 0) {
                let cookingTime = cookingTimes[i] ?? 0;
                if (properties.extinguished) {
                  cookingTime = Math.max(0, cookingTime - 2);
                } else {
                  cookingTime++;
                  if (cookingTime >= 600) {
                    this.dimension.spawnItem(new ItemStack(cookableFoodTypes[itemTypeId] ?? itemTypeId, 1), this.getCenter());
                    cookingTime = 0;
                    entityInventory.setItem(i, void 0);
                  }
                  if (Math.random() < 0.2) {
                    const entityCardinalRotation = {
                      north: -90,
                      east: 180,
                      south: 0,
                      west: 90
                    }[entityCardinalDirection];
                    const rotation = i * -90 + entityCardinalRotation + 90;
                    const forwardVector = rotationToVector({ x: 0, y: rotation });
                    const sideVector = rotationToVector({ x: 0, y: rotation - 90 });
                    const offsetVector = addVectors(forwardVector, sideVector);
                    const x = this.location.x + offsetVector.x * 0.3125;
                    const y = this.location.y + 0.5;
                    const z = this.location.z + offsetVector.z * 0.3125;
                    for (let j = 0; j < 4; j++) {
                      entityDimension.spawnParticle(
                        "minecraft:basic_smoke_particle",
                        { x, y, z }
                      );
                    }
                  }
                }
                cookingTimes[i] = cookingTime;
              }
            }
          }
          this.savedData.cookingTimes = cookingTimes;
          this.saveData("cookingTimes");
        }
        if (entityFamilyComponent.hasTypeFamily("respawn_anchor")) {
          const charge = properties.respawn_anchor_charge;
          if (typeof charge === "number" && charge > 0) {
            if (randomInt(1, 100) === 1) {
              this.dimension.playSound("respawn_anchor.ambient", this.getCenter(), { pitch: randomInt(80, 120) / 100 });
            }
            const velocityY = Math.random() * 0.04;
            const molangVariables = new MolangVariableMap();
            molangVariables.setVector3("direction", {
              x: 0,
              y: velocityY,
              z: 0
            });
            this.savedData.particleCoolDown ??= 0;
            if (this.savedData.particleCoolDown > 0) {
              this.savedData.particleCoolDown--;
            } else {
              this.dimension.spawnParticleSafe("minecraft:portal_reverse_particle", {
                x: this.location.x - 0.5 + (0.5 - Math.random()),
                y: this.location.y + 1,
                z: this.location.z - 0.5 + (0.5 - Math.random())
              }, molangVariables);
              this.savedData.particleCoolDown = 200;
            }
            this.saveData("particleCoolDown");
          }
        }
      }
      let changed = false;
      for (const propertyId in properties) {
        if (properties[propertyId] !== void 0 && properties[propertyId] !== originalProperties[propertyId]) {
          changed = true;
          this.setProperty(`property:${propertyId}`, properties[propertyId]);
        }
      }
      if (changed) {
        this.resolveEntityEvents(properties);
      }
    };
    Entity2.prototype.resolveEntityEvents = function(properties) {
      const entityFamilyComponent = this.getComponent(EntityComponentTypes2.TypeFamily);
      if (entityFamilyComponent === void 0) {
        return;
      }
      if (entityFamilyComponent.hasTypeFamily("fence_gate") && typeof properties.open_bit === "boolean") {
        this.triggerEvent(`hit_box_${properties.open_bit ? "disabled" : "enabled"}`);
      }
      if (entityFamilyComponent.hasTypeFamily("trapdoor") && typeof properties.open_bit === "boolean" && typeof properties.upside_down_bit === "boolean") {
        this.triggerEvent(`hit_box_${!properties.open_bit && !properties.upside_down_bit ? "bottom" : "full"}`);
      }
      if (entityFamilyComponent.hasTypeFamily("slab")) {
        this.triggerEvent(`${properties.vertical_half}_half`);
      }
      if (entityFamilyComponent.hasTypeFamily("small_large_crop") && typeof properties.growth === "number") {
        this.triggerEvent(properties.growth > 0 ? "large" : "small");
      }
      if (entityFamilyComponent.hasTypeFamily("crop")) {
        this.triggerEvent(`growth_${properties.growth}`);
      }
      if (entityFamilyComponent.hasTypeFamily("stem") && typeof properties.growth === "number") {
        if (properties.growth >= 7 && properties.direction !== 0) {
          this.triggerEvent("connected");
        } else {
          this.triggerEvent(`growth_${properties.growth}`);
        }
      }
      if (entityFamilyComponent.hasTypeFamily("bamboo") && typeof properties.bamboo_stalk_thickness === "string") {
        this.triggerEvent(properties.bamboo_stalk_thickness);
      }
      if (entityFamilyComponent.hasTypeFamily("snow_layer")) {
        this.triggerEvent(`height_${properties.height}`);
      }
      if (entityFamilyComponent.hasTypeFamily("pointed_dripstone") && typeof properties.dripstone_thickness === "string") {
        this.triggerEvent(properties.dripstone_thickness);
      }
      if (entityFamilyComponent.hasTypeFamily("big_dripleaf") && typeof properties.big_dripleaf_head === "boolean") {
        if (properties.big_dripleaf_head) {
          if (properties.big_dripleaf_tilt === "partial_tilt") {
            this.triggerEvent("tilted_hit_box");
          } else if (properties.big_dripleaf_tilt === "full_tilt") {
            this.triggerEvent("no_hit_box");
          } else {
            this.triggerEvent("full_hit_box");
          }
        } else {
          this.triggerEvent("no_hit_box");
        }
      }
      if (entityFamilyComponent.hasTypeFamily("face_block")) {
        this.triggerEvent(properties.block_face === "up" ? "up" : "not_up");
      }
      if (entityFamilyComponent.hasTypeFamily("nether_wart") && typeof properties.age === "number") {
        this.triggerEvent(`age_${Math.min(properties.age, 3)}`);
      }
      if (entityFamilyComponent.hasTypeFamily("torch")) {
        this.triggerEvent(properties.torch_facing_direction === "top" ? "normal" : "wall");
      }
      if (entityFamilyComponent.hasTypeFamily("lantern") && typeof properties.hanging === "boolean") {
        this.triggerEvent(properties.hanging ? "hanging" : "standing");
      }
      if (entityFamilyComponent.hasTypeFamily("candle") && typeof properties.candles === "number") {
        this.triggerEvent(properties.candles > 0 ? "candles_1_3" : "candles_0");
      }
    };
    Entity2.prototype.placeBlockEntity = function() {
      if (!this.isValid) {
        return false;
      }
      const block = this.dimension.getBlockSafe(this.getCenter());
      if (!block?.isValid) {
        return false;
      }
      if (!block.isAir && !block.isLiquid) {
        return false;
      }
      const blockId = this.typeId.replace("be:", "minecraft:");
      const states = {};
      for (const [stateId, value] of Object.entries(this.getBlockStates())) {
        if (value !== void 0) {
          states[stateId] = value;
        }
      }
      try {
        block.setPermutation(BlockPermutation.resolve(blockId, states));
      } catch {
        block.setPermutation(BlockPermutation.resolve(blockId));
      }
      const entityInventory = this.getComponent(EntityComponentTypes2.Inventory)?.container;
      if (entityInventory !== void 0) {
        const blockInventory = block.getComponent(BlockComponentTypes2.Inventory)?.container;
        const blockSize = blockInventory?.size ?? 0;
        for (let i = 0; i < entityInventory.size; i++) {
          const item = entityInventory.getItem(i);
          if (item === void 0) {
            continue;
          }
          if (blockInventory !== void 0 && i < blockSize) {
            blockInventory.setItem(i, item);
          } else {
            block.dimension.spawnItem(item, block.center());
          }
        }
      }
      this.remove();
      return true;
    };
    Entity2.prototype.getBlockStates = function() {
      const blockId = this.typeId.replace("be:", "minecraft:");
      const defaultStates = BlockPermutation.resolve(blockId).getAllStates();
      const states = {};
      for (const stateId in defaultStates) {
        const propertyId = stateId.replace("minecraft:", "");
        states[stateId] = this.getProperty(`property:${propertyId}`) ?? defaultStates[stateId];
      }
      return states;
    };
    world2.afterEvents.entityDie.subscribe((event) => {
      const entity = event.deadEntity;
      if (!entity.isValid) {
        return;
      }
      const damageSource = event.damageSource;
      const cause = damageSource.cause;
      const damagingEntity = damageSource.damagingEntity;
      if (entity.isBlockEntity()) {
        let item;
        if (damagingEntity instanceof Player) {
          item = damagingEntity.getComponent(EntityComponentTypes2.Equippable)?.getEquipment(EquipmentSlot.Mainhand);
        }
        if (cause === EntityDamageCause.entityExplosion || cause === EntityDamageCause.blockExplosion) {
          item = new ItemStack("minecraft:netherite_pickaxe");
        }
        const blockTypeId = entity.typeId.replace("be:", "minecraft:");
        const lootList = world2.getLootTableManager().generateLootFromBlockPermutation(BlockPermutation.resolve(blockTypeId), item);
        if (lootList !== void 0) {
          for (const loot of lootList) {
            try {
              entity.dimension.spawnItem(loot, entity.location);
            } catch {
            }
          }
        }
        const hasSilkTouch = item?.getComponent(ItemComponentTypes.Enchantable)?.hasEnchantment("silk_touch");
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes2.TypeFamily);
        if (entityFamilyComponent !== void 0) {
          if (!hasSilkTouch && entityFamilyComponent.hasTypeFamily("infested")) {
            entity.dimension.spawnEntity("silverfish", addVector(entity.location, "xz", -0.5));
          }
          if (entityFamilyComponent.hasTypeFamily("drop_inventory")) {
            const entityInventory = entity.getComponent(EntityComponentTypes2.Inventory)?.container;
            if (entityInventory !== void 0) {
              for (let i = 0; i < entityInventory.size; i++) {
                const inventoryItem = entityInventory.getItem(i);
                if (inventoryItem !== void 0) {
                  entity.dimension.spawnItem(inventoryItem, entity.getCenter());
                }
              }
            }
          }
        }
        entity.isDead = true;
      }
    });
    Entity2.prototype.isBlockEntity = function() {
      const entityFamilyComponent = this.getComponent(EntityComponentTypes2.TypeFamily);
      return Boolean(entityFamilyComponent?.hasTypeFamily("block_entity"));
    };
    Entity2.prototype.randomizeCardinalRotation = function() {
      this.setRotation({ x: 0, y: randomInt(0, 3) * 90 });
    };
    world2.afterEvents.entityLoad.subscribe((event) => {
      const entity = event.entity;
      if (!entity.isValid) {
        return;
      }
      if (entity.isBlockEntity()) {
        entity.randomizeCardinalRotation();
      }
    });
    world2.afterEvents.entitySpawn.subscribe((event) => {
      const entity = event.entity;
      if (!entity.isValid) {
        return;
      }
      entity.loadData();
      if (entity.isBlockEntity()) {
        entity.randomizeCardinalRotation();
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes2.TypeFamily);
        if (entityFamilyComponent !== void 0 && (entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire"))) {
          for (let i = 0; i < 4; i++) {
            const itemEntity = entity.dimension.spawnEntity("be:item_display", entity.location);
            entity.getComponent(EntityComponentTypes2.Rideable)?.addRider(itemEntity);
            itemEntity.savedData.entityLinkId = entity.id;
            itemEntity.saveData("entityLinkId");
          }
        }
      }
    });
    world2.afterEvents.projectileHitBlock.subscribe((event) => {
      const projectile = event.projectile;
      const block = event.getBlockHit().block;
      block.spawnBlockEntity(projectile);
    });
    system3.runInterval(() => {
      const players = world2.getAllPlayers();
      const blockEntities = world2.getEntities({ families: ["block_entity"] });
      for (const entity of blockEntities) {
        if (!entity.loadedData) {
          continue;
        }
        if (entity.typeId !== "be:enchanting_table") {
          continue;
        }
        if (system3.currentTick % 2 === 0) {
          let nearest;
          let nearestDist = 3;
          for (const player of players) {
            const dist = calculateDistance({ x: entity.location.x, y: entity.location.y - 0.62, z: entity.location.z }, player.location);
            if (dist < nearestDist) {
              nearest = player;
              nearestDist = dist;
            }
          }
          let bookOpen = false;
          if (nearest !== void 0) {
            const rot = Math.atan2(nearest.location.z - entity.location.z, nearest.location.x - entity.location.x) * 180 / Math.PI;
            bookOpen = true;
            entity.setProperty("property:book_target", rot);
          }
          if (bookOpen !== entity.bookOpen) {
            entity.bookOpen = bookOpen;
            entity.setProperty("property:book_open", entity.bookOpen);
          }
        }
        const entityDimension = entity.dimension;
        const entityCenter = addVector(entity.location, "y", 0.5);
        const bookshelves = entityDimension.getEntities({
          type: "be:bookshelf",
          location: entityCenter,
          maxDistance: 4
        });
        for (const shelf of bookshelves) {
          const offsetX = Math.round(shelf.location.x - entity.location.x);
          const offsetY = Math.round(shelf.location.y - entity.location.y);
          const offsetZ = Math.round(shelf.location.z - entity.location.z);
          if (Math.abs(offsetX) !== 2 && Math.abs(offsetZ) !== 2) {
            continue;
          }
          if (Math.abs(offsetX) > 2 || Math.abs(offsetZ) > 2) {
            continue;
          }
          if (offsetY < 0 || offsetY > 1) {
            continue;
          }
          if (randomInt(0, 15) !== 0) {
            continue;
          }
          const middleBlock = entityDimension.getBlock(addVectors(entityCenter, { x: Math.trunc(offsetX / 2), y: offsetY, z: Math.trunc(offsetZ / 2) }));
          if (!middleBlock?.isAir) {
            continue;
          }
          const molangVariables = new MolangVariableMap();
          molangVariables.setVector3("variable.direction", {
            x: offsetX + Math.random() - 0.5,
            y: offsetY - Math.random() - 1,
            z: offsetZ + Math.random() - 0.5
          });
          entityDimension.spawnParticle("minecraft:enchanting_table_particle", addVector(entityCenter, "y", 1.5), molangVariables);
        }
      }
    });
    system3.runInterval(() => {
      const blockEntities = world2.getEntities({ families: ["block_entity"] });
      for (const entity of blockEntities) {
        if (!entity.loadedData) {
          continue;
        }
        const entityHealthComponent = entity.getComponent(EntityComponentTypes2.Health);
        if (entityHealthComponent !== void 0) {
          entity.displayHealth ??= entityHealthComponent.currentValue;
          const entityHealthValue = entityHealthComponent.currentValue;
          entity.displayHealth += (entityHealthValue - entity.displayHealth) / 3;
          entity.nameTag = `${Math.ceil((entity.displayHealth - 1e-3) * 100) / 100}/${entityHealthComponent.effectiveMax}`;
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes2.TypeFamily);
        if (entityFamilyComponent?.hasTypeFamily("tick")) {
          entity.handleTick();
        }
        if (!entity.isValid) {
          continue;
        }
      }
      const validBlockEntities = blockEntities.filter((entity) => {
        if (!entity.isValid) {
          return false;
        }
        entity.lifeTime = (entity.lifeTime ?? 0) + 1;
        if (!entity.isOnGround) {
          return false;
        }
        const entityVelocity = entity.getVelocity();
        if (Math.abs(entityVelocity.x) > 0.1 || Math.abs(entityVelocity.y) > 0.1 || Math.abs(entityVelocity.z) > 0.1) {
          return false;
        }
        return true;
      });
      const convertChance = 1 + 1e5 / Math.max(validBlockEntities.length - 500, 1);
      for (const entity of validBlockEntities) {
        if ((entity.lifeTime ?? 0) < 20 && convertChance >= 20 || randomInt(1, convertChance) !== 1) {
          continue;
        }
        entity.placeBlockEntity();
      }
    });
    Block.prototype.getChorusStates = function() {
      const blockLocation = this.location;
      const blockIndex = ((blockLocation.x + blockLocation.y + blockLocation.z) % 4 + 4) % 4;
      const upSide = ["none", "thick", "thick", "thin"][blockIndex];
      const downSide = ["thick", "thin", "thick", "none"][blockIndex];
      const northSide = ["none", "thick", "thin", "thick"][blockIndex];
      const eastSide = downSide;
      const southSide = ["thin", "thick", "none", "thick"][blockIndex];
      const westSide = ["thick", "none", "thick", "thin"][blockIndex];
      const chorusTypes = ["minecraft:chorus_flower", "minecraft:chorus_plant"];
      const aboveBlock = this.aboveSafe();
      const belowBlock = this.belowSafe();
      const northBlock = this.northSafe();
      const eastBlock = this.eastSafe();
      const southBlock = this.southSafe();
      const westBlock = this.westSafe();
      const aboveBlockTypeId = aboveBlock?.typeId;
      const belowBlockTypeId = belowBlock?.typeId;
      const northBlockTypeId = northBlock?.typeId;
      const eastBlockTypeId = eastBlock?.typeId;
      const southBlockTypeId = southBlock?.typeId;
      const westBlockTypeId = westBlock?.typeId;
      if (aboveBlockTypeId === void 0 || belowBlockTypeId === void 0 || northBlockTypeId === void 0 || eastBlockTypeId === void 0 || southBlockTypeId === void 0 || westBlockTypeId === void 0) {
        return void 0;
      }
      return {
        up: chorusTypes.includes(aboveBlockTypeId) ? "connect" : upSide,
        down: chorusTypes.includes(belowBlockTypeId) || belowBlockTypeId === "minecraft:end_stone" ? "connect" : downSide,
        north: chorusTypes.includes(northBlockTypeId) ? "connect" : northSide,
        east: chorusTypes.includes(eastBlockTypeId) ? "connect" : eastSide,
        south: chorusTypes.includes(southBlockTypeId) ? "connect" : southSide,
        west: chorusTypes.includes(westBlockTypeId) ? "connect" : westSide
      };
    };
    world2.beforeEvents.entityHurt.subscribe((event) => {
      const hurtEntity = event.hurtEntity;
      const damageSource = event.damageSource;
      const cause = damageSource.cause;
      if (hurtEntity instanceof Player) {
        if ((hurtEntity.climbingEntity || hurtEntity.fallingThroughEntity) && cause === EntityDamageCause.fall) {
          event.cancel = true;
          return;
        }
      }
      const hurtEntityFamilyComponent = hurtEntity.getComponent(EntityComponentTypes2.TypeFamily);
      if (hurtEntityFamilyComponent !== void 0) {
        if (hurtEntityFamilyComponent.hasTypeFamily("invulnerable") && cause !== EntityDamageCause.selfDestruct) {
          event.damage = 0;
        }
        if (hurtEntityFamilyComponent.hasTypeFamily("dragon_egg")) {
          if (cause === EntityDamageCause.entityAttack) {
            for (let i = 0; i < 1e3; i++) {
              const dx = Math.floor(Math.random() * 16) - Math.floor(Math.random() * 16);
              const dy = Math.floor(Math.random() * 8) - Math.floor(Math.random() * 8);
              const dz = Math.floor(Math.random() * 16) - Math.floor(Math.random() * 16);
              const blockLocation = addVectors(hurtEntity.location, {
                x: dx,
                y: dy,
                z: dz
              });
              const block = hurtEntity.dimension.getBlockSafe(blockLocation);
              if (block !== void 0 && block.isValid && block.isAir) {
                system3.run(() => {
                  const targetLocation = centerVector(blockLocation);
                  const startLocation = centerVector(hurtEntity.location);
                  for (let j = 0; j < 128; j++) {
                    const distance = Math.random();
                    const x = lerp(targetLocation.x, startLocation.x, distance) + (Math.random() - 0.5);
                    const y = lerp(targetLocation.y, startLocation.y, distance) + (Math.random() - 0.5);
                    const z = lerp(targetLocation.z, startLocation.z, distance) + (Math.random() - 0.5);
                    const molangVariables = new MolangVariableMap();
                    molangVariables.setVector3("direction", {
                      x: (Math.random() - 0.5) * 0.2,
                      y: (Math.random() - 0.5) * 0.2,
                      z: (Math.random() - 0.5) * 0.2
                    });
                    hurtEntity.dimension.spawnParticle("minecraft:portal_directional", { x, y, z }, molangVariables);
                  }
                  hurtEntity.teleport(centerVector(blockLocation, true));
                });
                event.cancel = true;
                return;
              }
            }
          } else if (cause === EntityDamageCause.fall) {
            event.damage /= 5;
            if (event.damage < 1) {
              event.cancel = true;
            }
          }
        }
      }
    });
    Block.prototype.getBedColor = function() {
      const item = this.getItemStack();
      const color = item?.localizationKey.split(".")[2]?.replace("silver", "light_gray").replace(/([A-Z])/g, "_$1").toLowerCase();
      return color;
    };
    Entity2.prototype.changeEntityTypeId = function(typeId) {
      const newEntity = this.dimension.spawnEntity(typeId, this.location);
      const entityInventory = this.getComponent(EntityComponentTypes2.Inventory)?.container;
      const newEntityInventory = newEntity.getComponent(EntityComponentTypes2.Inventory)?.container;
      if (entityInventory !== void 0 && newEntityInventory !== void 0) {
        for (let i = 0; i < Math.min(entityInventory.size, newEntityInventory.size); i++) {
          newEntityInventory.setItem(i, entityInventory.getItem(i));
        }
      }
      const entityHealthComponent = this.getComponent(EntityComponentTypes2.Health);
      const newEntityHealthComponent = newEntity.getComponent(EntityComponentTypes2.Health);
      if (entityHealthComponent !== void 0 && newEntityHealthComponent !== void 0) {
        newEntityHealthComponent.setCurrentValue(entityHealthComponent.currentValue);
      }
      const entityColorComponent = this.getComponent(EntityComponentTypes2.Color);
      const newEntityColorComponent = newEntity.getComponent(EntityComponentTypes2.Color);
      if (entityColorComponent !== void 0 && newEntityColorComponent !== void 0) {
        newEntityColorComponent.value = entityColorComponent.value;
      }
      const entityMovementComponent = this.getComponent(EntityComponentTypes2.Movement);
      const newEntityMovementComponent = newEntity.getComponent(EntityComponentTypes2.Movement);
      if (entityMovementComponent !== void 0 && newEntityMovementComponent !== void 0) {
        newEntityMovementComponent.setCurrentValue(entityMovementComponent.currentValue);
      }
      const entityEquipmentComponent = this.getComponent(EntityComponentTypes2.Equippable);
      const newEntityEquipmentComponent = newEntity.getComponent(EntityComponentTypes2.Equippable);
      if (entityEquipmentComponent !== void 0 && newEntityEquipmentComponent !== void 0) {
        const equipmentSlotList = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet, EquipmentSlot.Offhand];
        for (const equipmentSlot of equipmentSlotList) {
          newEntityEquipmentComponent.setEquipment(equipmentSlot, entityEquipmentComponent.getEquipment(equipmentSlot));
        }
      }
      const entityTameableComponent = this.getComponent(EntityComponentTypes2.Tameable);
      const newEntityTameableComponent = newEntity.getComponent(EntityComponentTypes2.Tameable);
      if (entityTameableComponent !== void 0 && newEntityTameableComponent !== void 0) {
        if (entityTameableComponent.tamedToPlayer !== void 0) {
          newEntityTameableComponent.tame(entityTameableComponent.tamedToPlayer);
        }
      }
      const entityUnderwaterMovementComponent = this.getComponent(EntityComponentTypes2.UnderwaterMovement);
      const newEntityUnderwaterMovementComponent = newEntity.getComponent(EntityComponentTypes2.UnderwaterMovement);
      if (entityUnderwaterMovementComponent !== void 0 && newEntityUnderwaterMovementComponent !== void 0) {
        newEntityUnderwaterMovementComponent.setCurrentValue(entityUnderwaterMovementComponent.currentValue);
      }
      newEntity.nameTag = this.nameTag;
      const entityEffects = this.getEffects();
      for (const effect of entityEffects) {
        newEntity.addEffect(effect.typeId, effect.duration, { amplifier: effect.amplifier, showParticles: false });
      }
      const entityTags = this.getTags();
      for (const tag of entityTags) {
        newEntity.addTag(tag);
      }
      newEntity.clearVelocity();
      newEntity.applyImpulse(this.getVelocity());
      const entityOnFireComponent = this.getComponent(EntityComponentTypes2.OnFire);
      if (entityOnFireComponent !== void 0) {
        newEntity.setOnFire(entityOnFireComponent.onFireTicksRemaining / 20, true);
      }
      newEntity.setRotation(this.getRotation());
      const entityDynamicPropertyIds = this.getDynamicPropertyIds();
      for (const entityDynamicPropertyId of entityDynamicPropertyIds) {
        newEntity.setDynamicProperty(entityDynamicPropertyId, this.getDynamicProperty(entityDynamicPropertyId));
      }
      newEntity.loadData();
      this.remove();
      return newEntity;
    };
    Dimension.prototype.extinguishEffect = function(location) {
      this.playSound("random.fizz", location, { volume: 0.5, pitch: randomInt(180, 240) / 100 });
      for (let i = 0; i < 20; i++) {
        const x = location.x + Math.random() / 2 * (Math.random() < 0.5 ? 1 : -1);
        const y = location.y + 0.4;
        const z = location.z + Math.random() / 2 * (Math.random() < 0.5 ? 1 : -1);
        this.spawnParticle("minecraft:basic_smoke_particle", { x, y, z });
      }
    };
  }
});

// src/contact_entities.ts
import {
  DimensionTypes as DimensionTypes2,
  EntityComponentTypes as EntityComponentTypes3,
  EntityDamageCause as EntityDamageCause2,
  Player as Player2,
  system as system4,
  world as world3
} from "@minecraft/server";
var require_contact_entities = __commonJS({
  "src/contact_entities.ts"() {
    "use strict";
    system4.runInterval(() => {
      const entities = world3.getEntities();
      const touchEntities = Object.fromEntries(DimensionTypes2.getAll().map((dimensionType) => [dimensionType.typeId, []]));
      for (const entity of entities) {
        if (!entity.isValid) {
          continue;
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes3.TypeFamily);
        if (entityFamilyComponent === void 0) {
          continue;
        }
        const touchingFamilyList = ["magma", "cactus", "sweet_berry_bush", "web", "campfire", "soul_campfire"];
        if (touchingFamilyList.some((family) => entityFamilyComponent.hasTypeFamily(family)) || entityFamilyComponent.getTypeFamilies().some((family) => family.startsWith("effect:"))) {
          touchEntities[entity.dimension.id]?.push(entity);
        }
      }
      for (const entity of entities) {
        if (!entity.isValid || !entity.loadedData) {
          continue;
        }
        entity.fallingThroughEntity = false;
        const entityDimension = entity.dimension;
        if (touchEntities[entityDimension.id] !== void 0) {
          const touchingEntities = touchEntities[entityDimension.id]?.filter((testEntity) => {
            if (testEntity === entity) {
              return false;
            }
            return true;
          });
          if (touchingEntities !== void 0) {
            for (const touchingEntity of touchingEntities) {
              const touchingEntityFamilyComponent = touchingEntity.getComponent(EntityComponentTypes3.TypeFamily);
              const touchingEntityFamilies = touchingEntityFamilyComponent?.getTypeFamilies() ?? [];
              for (const family of touchingEntityFamilies) {
                if (family === "cactus") {
                  if (!entity.isSameBlock(touchingEntity)) {
                    continue;
                  }
                  entity.applyDamage(1, { cause: EntityDamageCause2.contact });
                } else if (family === "sweet_berry_bush") {
                  if (!entity.touchingSameBlock(touchingEntity)) {
                    continue;
                  }
                  const growth = touchingEntity.getProperty("property:growth");
                  if (growth === void 0) {
                    continue;
                  }
                  if (entity.isMoving(true) && growth > 0) {
                    entity.applyDamage(1, { cause: EntityDamageCause2.contact });
                  }
                  entity.clearVelocity();
                  if (!entity.isOnGround && !entity.isClimbing && entity instanceof Player2 && !entity.isFlying) {
                    entity.applyKnockback({ x: 0, z: 0 }, -0.05879974365234375);
                  }
                  entity.fallingThroughEntity = true;
                } else if (family === "web") {
                  if (!entity.touchingSameBlock(touchingEntity)) {
                    continue;
                  }
                  entity.clearVelocity();
                  if (!entity.isOnGround && !entity.isClimbing && entity instanceof Player2 && !entity.isFlying) {
                    entity.applyKnockback({ x: 0, z: 0 }, -0.0039215087890625);
                  }
                  entity.fallingThroughEntity = true;
                }
                if (entity.typeId === "minecraft:item") {
                  continue;
                }
                if (family === "magma") {
                  const entityStandingOnBlock = entity.getBlockStandingOn() !== void 0;
                  if (entity.isSneaking || !(entityStandingOnBlock ? entity.isSameBlock(touchingEntity) : entity.touchingEntity(touchingEntity))) {
                    continue;
                  }
                  entity.applyDamage(1, { cause: EntityDamageCause2.magma });
                } else if (family.startsWith("effect:")) {
                  if (!entity.touchingSameBlock(touchingEntity)) {
                    continue;
                  }
                  const [effectId, amplifierStr, durationStr] = family.slice(7).split(",");
                  if (effectId === void 0) {
                    continue;
                  }
                  const amplifier = Number(amplifierStr);
                  const duration = Number(durationStr) * 20;
                  entity.addEffect(effectId, duration, { amplifier });
                } else if (family === "campfire" || family === "soul_campfire") {
                  if (touchingEntity.getProperty("property:extinguished")) {
                    if (touchingEntity.hasComponent(EntityComponentTypes3.OnFire)) {
                      touchingEntity.setProperty("property:extinguished", false);
                    }
                  } else if (entity.touchingSameBlock(touchingEntity)) {
                    entity.applyDamage(family === "soul_campfire" ? 2 : 1, { cause: EntityDamageCause2.fire });
                  }
                }
              }
            }
          }
        }
      }
    });
  }
});

// src/safe.ts
import {
  Block as Block2,
  Dimension as Dimension2
} from "@minecraft/server";
var require_safe = __commonJS({
  "src/safe.ts"() {
    "use strict";
    function registerSafeMethod(prototype, methodName, safeMethodName = `${String(methodName)}Safe`) {
      prototype[safeMethodName] = function(...args) {
        try {
          return this[methodName].apply(this, args);
        } catch {
          return void 0;
        }
      };
    }
    registerSafeMethod(Block2.prototype, "above");
    registerSafeMethod(Block2.prototype, "below");
    registerSafeMethod(Block2.prototype, "north");
    registerSafeMethod(Block2.prototype, "east");
    registerSafeMethod(Block2.prototype, "south");
    registerSafeMethod(Block2.prototype, "west");
    registerSafeMethod(Dimension2.prototype, "getBlock");
    registerSafeMethod(Dimension2.prototype, "spawnParticle");
  }
});

// src/item_display.ts
import {
  EntityComponentTypes as EntityComponentTypes4,
  system as system5,
  world as world4
} from "@minecraft/server";
var require_item_display = __commonJS({
  "src/item_display.ts"() {
    "use strict";
    system5.runInterval(() => {
      const entities = world4.getEntities();
      for (const entity of entities) {
        if (!entity.loadedData || !entity.loadedData) {
          continue;
        }
        if (entity.typeId === "be:item_display") {
          if (entity.savedData.entityLinkId === void 0) {
            entity.remove();
            continue;
          }
          const connectedEntity = world4.getEntity(entity.savedData.entityLinkId);
          if (connectedEntity === void 0 || connectedEntity.isDead) {
            entity.remove();
            continue;
          }
          const connectedEntityFamilyComponent = connectedEntity.getComponent(EntityComponentTypes4.TypeFamily);
          if (connectedEntityFamilyComponent !== void 0 && (connectedEntityFamilyComponent.hasTypeFamily("campfire") || connectedEntityFamilyComponent.hasTypeFamily("soul_campfire"))) {
            connectedEntity.getComponent(EntityComponentTypes4.Rideable)?.addRider(entity);
          }
        }
      }
    });
  }
});

// src/door.ts
import {
  Block as Block3,
  BlockPermutation as BlockPermutation2,
  world as world5
} from "@minecraft/server";
var require_door = __commonJS({
  "src/door.ts"() {
    "use strict";
    init_utils();
    world5.afterEvents.playerPlaceBlock.subscribe((event) => {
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
    Block3.prototype.isDoor = function() {
      return this.permutation.isDoor();
    };
    BlockPermutation2.prototype.isDoor = function() {
      return this.type.id.includes("_door");
    };
  }
});

// src/climable_entities.ts
import {
  ButtonState,
  DimensionTypes as DimensionTypes3,
  EntityComponentTypes as EntityComponentTypes5,
  InputButton,
  system as system6,
  world as world6
} from "@minecraft/server";
var require_climable_entities = __commonJS({
  "src/climable_entities.ts"() {
    "use strict";
    init_utils();
    system6.runInterval(() => {
      const entities = world6.getEntities();
      const climbableEntities = Object.fromEntries(DimensionTypes3.getAll().map((dimensionType) => [dimensionType.typeId, []]));
      for (const entity of entities) {
        if (!entity.isValid) {
          continue;
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes5.TypeFamily);
        if (entityFamilyComponent === void 0) {
          continue;
        }
        if (entityFamilyComponent.hasTypeFamily("climbable") || entityFamilyComponent.hasTypeFamily("climbable_scaffold")) {
          climbableEntities[entity.dimension.id]?.push(entity);
        }
      }
      const players = world6.getAllPlayers();
      for (const player of players) {
        const playerInputInfo = player.inputInfo;
        const playerDimension = player.dimension;
        const playerSignedMovementVector = signVector(player.getMovementVector());
        const playerSignedVelocity = signVector(player.getVelocity());
        const touchingClimbableEntity = climbableEntities[playerDimension.id]?.find((entity) => {
          const entityFamilyComponent = entity.getComponent(EntityComponentTypes5.TypeFamily);
          if (entityFamilyComponent?.hasTypeFamily("climbable_scaffold")) {
            return player.touchingEntity(entity);
          }
          return player.isSameBlock(entity);
        });
        player.climbingEntity = !player.isClimbing && !player.isFlying && touchingClimbableEntity !== void 0;
        if (player.climbingEntity) {
          const scaffoldEntity = touchingClimbableEntity?.getComponent(EntityComponentTypes5.TypeFamily)?.hasTypeFamily("climbable_scaffold");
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

// src/items.ts
import {
  EntityComponentTypes as EntityComponentTypes6,
  EquipmentSlot as EquipmentSlot2,
  GameMode as GameMode2,
  ItemComponentTypes as ItemComponentTypes2,
  Player as Player3
} from "@minecraft/server";
var require_items = __commonJS({
  "src/items.ts"() {
    "use strict";
    Player3.prototype.useUpItem = function() {
      if (this.getGameMode() === GameMode2.Creative) {
        return;
      }
      const playerEquipment = this.getComponent(EntityComponentTypes6.Equippable);
      if (playerEquipment === void 0) {
        return;
      }
      const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot2.Mainhand);
      if (mainHandSlot.amount > 1) {
        mainHandSlot.amount--;
      } else {
        mainHandSlot.setItem(void 0);
      }
    };
    Player3.prototype.damageItem = function() {
      if (this.getGameMode() === GameMode2.Creative) {
        return;
      }
      const playerEquipment = this.getComponent(EntityComponentTypes6.Equippable);
      if (playerEquipment === void 0) {
        return;
      }
      const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot2.Mainhand);
      const mainHandItem = mainHandSlot.getItem();
      const durability = mainHandItem?.getComponent(ItemComponentTypes2.Durability);
      if (mainHandItem === void 0 || durability === void 0) {
        return;
      }
      const unbreakingLevel = mainHandItem.getComponent(ItemComponentTypes2.Enchantable)?.getEnchantment("unbreaking")?.level ?? 0;
      if (unbreakingLevel > 0 && Math.random() >= 1 / (unbreakingLevel + 1)) {
        return;
      }
      if (durability.damage + 1 >= durability.maxDurability) {
        mainHandSlot.setItem(void 0);
        this.playSound("random.break");
      } else {
        durability.damage++;
        mainHandSlot.setItem(mainHandItem);
      }
    };
  }
});

// src/collision.ts
import { Entity as Entity3 } from "@minecraft/server";
var require_collision = __commonJS({
  "src/collision.ts"() {
    "use strict";
    init_utils();
    Entity3.prototype.isSameBlock = function(target) {
      return calculateSquareDistance(this.location, target.getCenter()) <= 0.5;
    };
    Entity3.prototype.touchingSameBlock = function(target) {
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
    Entity3.prototype.touchingEntities = function(targetList) {
      for (const target of targetList) {
        if (this.touchingEntity(target)) {
          return true;
        }
      }
      return false;
    };
    Entity3.prototype.touchingEntity = function(target) {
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

// src/tests.ts
import {
  ButtonState as ButtonState2,
  CommandPermissionLevel as CommandPermissionLevel2,
  CustomCommandParamType as CustomCommandParamType2,
  CustomCommandStatus as CustomCommandStatus2,
  GameMode as GameMode3,
  InputButton as InputButton2,
  Player as Player4,
  system as system7,
  world as world7
} from "@minecraft/server";
var require_tests = __commonJS({
  "src/tests.ts"() {
    "use strict";
    var TABLE_ID = "minecraft:enchanting_table";
    var CUSTOM_BOOK_ID = "be:enchanting_table";
    var MAX_DISTANCE = 4.5;
    var CAMERA_HEIGHT = 6;
    var CAMERA_OFFSET = 4;
    var ITERATIONS = 6;
    var SETTLE_TICKS = 40;
    var RESULT_PROPERTY = "be:enchant_test_result";
    function makeRay(name, x, y, z) {
      const length = Math.hypot(x, y, z);
      return { name, dir: { x: x / length, y: y / length, z: z / length } };
    }
    var axisRays = [
      makeRay("+x", 1, 0, 0),
      makeRay("-x", -1, 0, 0),
      makeRay("+z", 0, 0, 1),
      makeRay("-z", 0, 0, -1),
      makeRay("+y", 0, 1, 0),
      makeRay("-y", 0, -1, 0)
    ];
    var diagonalRays = [
      makeRay("+x+z", 1, 0, 1),
      makeRay("+x-z", 1, 0, -1),
      makeRay("-x+z", -1, 0, 1),
      makeRay("-x-z", -1, 0, -1)
    ];
    var quickElevatedRays = [
      makeRay("+x+y", 1, 1, 0),
      makeRay("-x-y", -1, -1, 0)
    ];
    var fullElevatedRays = [
      makeRay("+x+y", 1, 1, 0),
      makeRay("-x+y", -1, 1, 0),
      makeRay("+x-y", 1, -1, 0),
      makeRay("-x-y", -1, -1, 0),
      makeRay("+z+y", 0, 1, 1),
      makeRay("-z+y", 0, 1, -1),
      makeRay("+z-y", 0, -1, 1),
      makeRay("-z-y", 0, -1, -1)
    ];
    var activeSession;
    function round2(value, places = 3) {
      const factor = 10 ** places;
      return Math.round(value * factor) / factor;
    }
    function buildReport(session) {
      const { table, dimension } = session;
      const lines = [
        "ENCHANT_TEST v1",
        `table=${table.x},${table.y},${table.z} dim=${dimension.id} set=${session.setName} customBookEntityNearby=${session.customBookNearby} positions=player_feet_relative_to_block_min_corner`,
        "ray,t,dx,dy,dz,open"
      ];
      for (const sample of session.samples) {
        const open = sample.open === void 0 ? "skipped" : sample.open ? 1 : 0;
        lines.push(`${sample.ray},${round2(sample.t)},${round2(sample.rel.x)},${round2(sample.rel.y)},${round2(sample.rel.z)},${open}`);
      }
      lines.push("RESULT ray,lastOpenT,firstClosedT");
      for (const result of session.rayResults) {
        lines.push(`${result.ray},${round2(result.lo)},${round2(result.hi)}`);
      }
      return lines;
    }
    function printReport(player, lines) {
      console.warn("\n" + lines.join("\n"));
      for (let i = 0; i < lines.length; i += 15) {
        player.sendMessage(lines.slice(i, i + 15).join("\n"));
      }
    }
    function endSession(session, message) {
      system7.clearRun(session.intervalId);
      if (activeSession === session) {
        activeSession = void 0;
      }
      const player = session.player;
      if (player.isValid) {
        try {
          player.teleport(session.startLocation, {
            dimension: session.dimension,
            rotation: session.startRotation,
            keepVelocity: false
          });
        } catch {
        }
        try {
          player.camera.clear();
        } catch {
        }
        player.onScreenDisplay.setActionBar("");
        player.sendMessage(message);
      }
    }
    function finish(session) {
      const lines = buildReport(session);
      try {
        world7.setDynamicProperty(RESULT_PROPERTY, lines.join("\n"));
      } catch {
      }
      endSession(session, `\xA7aEnchanting table test finished (${session.samples.length} samples). Data is below and in the content log.`);
      printReport(session.player, lines);
    }
    function beginSample(session) {
      const ray = session.rays[session.rayIndex];
      const t = (session.lo + session.hi) / 2;
      const { origin } = session;
      session.t = t;
      session.hold = {
        x: origin.x + ray.dir.x * t,
        y: origin.y + ray.dir.y * t,
        z: origin.z + ray.dir.z * t
      };
      session.phase = "settle";
      session.ticks = 0;
      try {
        session.player.teleport(session.hold, {
          dimension: session.dimension,
          facingLocation: session.lookAt,
          keepVelocity: false
        });
      } catch {
        recordAnswer(session, void 0);
      }
    }
    function recordAnswer(session, open) {
      const ray = session.rays[session.rayIndex];
      const { table, hold } = session;
      session.samples.push({
        ray: ray.name,
        t: session.t,
        rel: { x: hold.x - table.x, y: hold.y - table.y, z: hold.z - table.z },
        open
      });
      if (open) {
        session.lo = session.t;
      } else {
        session.hi = session.t;
      }
      session.iteration++;
      if (session.iteration >= ITERATIONS) {
        session.rayResults.push({ ray: ray.name, lo: session.lo, hi: session.hi });
        session.rayIndex++;
        session.iteration = 0;
        session.lo = 0;
        session.hi = MAX_DISTANCE;
        if (session.rayIndex >= session.rays.length) {
          finish(session);
          return;
        }
      }
      beginSample(session);
    }
    function tick(session) {
      const player = session.player;
      if (!player.isValid) {
        endSession(session, "");
        return;
      }
      session.ticks++;
      try {
        player.teleport(session.hold, { dimension: session.dimension, keepVelocity: false });
      } catch {
      }
      const sampleNumber = session.samples.length + 1;
      const totalRays = session.rays.length;
      const progress = `Ray ${session.rayIndex + 1}/${totalRays} (${session.rays[session.rayIndex].name})  Step ${session.iteration + 1}/${ITERATIONS}  Sample ${sampleNumber}`;
      if (session.phase === "settle") {
        player.onScreenDisplay.setActionBar(`\xA77${progress}
\xA7eWaiting for the book to settle...`);
        if (session.ticks >= SETTLE_TICKS) {
          session.phase = "ask";
        }
        return;
      }
      player.onScreenDisplay.setActionBar(`\xA77${progress}
\xA7aIs the book OPEN?  \xA7fJUMP = open  \xA77|  \xA7fSNEAK = closed`);
      const input = player.inputInfo;
      const jumped = input.getButtonState(InputButton2.Jump) === ButtonState2.Pressed;
      const sneaked = input.getButtonState(InputButton2.Sneak) === ButtonState2.Pressed;
      if (jumped === sneaked) {
        return;
      }
      player.playSound("random.click");
      recordAnswer(session, jumped);
    }
    function startSession(player, tableBlockLocation, setName) {
      const dimension = player.dimension;
      const origin = { x: tableBlockLocation.x + 0.5, y: tableBlockLocation.y + 0.5, z: tableBlockLocation.z + 0.5 };
      const rays = [
        ...axisRays,
        ...diagonalRays,
        ...setName === "full" ? fullElevatedRays : quickElevatedRays
      ];
      const customBookNearby = dimension.getEntities({
        type: CUSTOM_BOOK_ID,
        location: origin,
        maxDistance: 1.5
      }).length > 0;
      const session = {
        player,
        dimension,
        table: tableBlockLocation,
        origin,
        lookAt: { x: origin.x, y: tableBlockLocation.y + 1, z: origin.z },
        startLocation: player.location,
        startRotation: player.getRotation(),
        setName,
        customBookNearby,
        rays,
        rayIndex: 0,
        lo: 0,
        hi: MAX_DISTANCE,
        iteration: 0,
        t: 0,
        hold: player.location,
        phase: "settle",
        ticks: 0,
        samples: [],
        rayResults: [],
        intervalId: 0
      };
      player.camera.setCamera("minecraft:free", {
        location: { x: origin.x, y: tableBlockLocation.y + CAMERA_HEIGHT, z: origin.z + CAMERA_OFFSET },
        facingLocation: session.lookAt
      });
      activeSession = session;
      session.intervalId = system7.runInterval(() => tick(session));
      beginSample(session);
      player.sendMessage(`\xA7aEnchanting table test started: ${rays.length} rays, ${rays.length * ITERATIONS} samples. JUMP = book open, SNEAK = book closed. Run /be:enchant_test_stop to cancel.`);
      if (customBookNearby) {
        player.sendMessage("\xA7cWarning: a be:enchanting_table entity is next to this table, so you may be measuring your own book logic instead of the vanilla book.");
      }
    }
    system7.beforeEvents.startup.subscribe((event) => {
      const customCommandRegistry = event.customCommandRegistry;
      customCommandRegistry.registerCommand({
        name: "be:enchant_test",
        description: "Teleports you around an enchanting table and asks whether the book is open",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel2.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType2.Location, name: "be:location" }],
        optionalParameters: [{ type: CustomCommandParamType2.String, name: "be:set" }]
      }, (source, location, set) => {
        const player = source.sourceEntity;
        if (!(player instanceof Player4)) {
          return {
            status: CustomCommandStatus2.Failure,
            message: "Unable to start test: Command source must be a player."
          };
        }
        if (activeSession !== void 0) {
          return {
            status: CustomCommandStatus2.Failure,
            message: "Unable to start test: A test is already running. Use /be:enchant_test_stop to cancel it."
          };
        }
        if (player.getGameMode() !== GameMode3.Creative) {
          return {
            status: CustomCommandStatus2.Failure,
            message: "Unable to start test: Switch to creative mode first (you get teleported inside blocks)."
          };
        }
        const setName = set === "full" ? "full" : "quick";
        const blockLocation = { x: Math.floor(location.x), y: Math.floor(location.y), z: Math.floor(location.z) };
        const block = player.dimension.getBlockSafe(blockLocation);
        if (block?.typeId !== TABLE_ID) {
          return {
            status: CustomCommandStatus2.Failure,
            message: `Unable to start test: Expected '${TABLE_ID}' at ${blockLocation.x}, ${blockLocation.y}, ${blockLocation.z} but found '${block?.typeId ?? "nothing"}'.`
          };
        }
        system7.run(() => startSession(player, blockLocation, setName));
        return {
          status: CustomCommandStatus2.Success,
          message: `Starting enchanting table test (${setName}).`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:enchant_test_stop",
        description: "Cancels the running enchanting table test",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel2.GameDirectors
      }, () => {
        const session = activeSession;
        if (session === void 0) {
          return {
            status: CustomCommandStatus2.Failure,
            message: "No enchanting table test is running."
          };
        }
        system7.run(() => endSession(session, "\xA7cEnchanting table test cancelled."));
        return {
          status: CustomCommandStatus2.Success,
          message: "Cancelled the enchanting table test."
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:enchant_test_results",
        description: "Prints the result of the last finished enchanting table test",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel2.GameDirectors
      }, (source) => {
        const player = source.sourceEntity;
        const saved = world7.getDynamicProperty(RESULT_PROPERTY);
        if (!(player instanceof Player4) || typeof saved !== "string") {
          return {
            status: CustomCommandStatus2.Failure,
            message: "No saved enchanting table test result found (or the source is not a player)."
          };
        }
        system7.run(() => printReport(player, saved.split("\n")));
        return {
          status: CustomCommandStatus2.Success,
          message: "Printed the last enchanting table test result."
        };
      });
    });
  }
});

// src/main.ts
import {
  DimensionTypes as DimensionTypes4,
  Entity as Entity4,
  EntityComponentTypes as EntityComponentTypes7,
  GameMode as GameMode4,
  Player as Player5,
  system as system8,
  World,
  world as world8
} from "@minecraft/server";
var require_main = __commonJS({
  "src/main.ts"() {
    init_utils();
    var import_commands = __toESM(require_commands());
    init_saves();
    init_block_entities();
    var import_contact_entities = __toESM(require_contact_entities());
    var import_safe = __toESM(require_safe());
    var import_item_display = __toESM(require_item_display());
    var import_door = __toESM(require_door());
    var import_climable_entities = __toESM(require_climable_entities());
    var import_items = __toESM(require_items());
    var import_collision = __toESM(require_collision());
    var import_tests = __toESM(require_tests());
    system8.beforeEvents.watchdogTerminate.subscribe((event) => {
      event.cancel = true;
      world8.sendMessage(`\xA7cWatch dog tried to terminate: ${event.terminateReason}`);
    });
    Entity4.prototype.getCenter = function() {
      return addVector(this.location, "y", 0.5);
    };
    world8.beforeEvents.playerBreakBlock.subscribe((event) => {
      const player = event.player;
      if (player.isSurvivalGameMode()) {
        event.cancel = true;
      }
    });
    Entity4.prototype.isSurvivalGameMode = function() {
      const gameMode = this.getGameMode();
      return gameMode === GameMode4.Survival || gameMode === GameMode4.Adventure;
    };
    World.prototype.getEntities = function(options) {
      return DimensionTypes4.getAll().flatMap((dimensionType) => this.getDimension(dimensionType.typeId).getEntities(options));
    };
    Entity4.prototype.getGameMode = function() {
      return GameMode4.Survival;
    };
    Entity4.prototype.isMoving = function(ignoreY) {
      return this.getMovementSpeed(ignoreY) > 5e-3;
    };
    Entity4.prototype.getMovementSpeed = function(ignoreY = false) {
      const { x, y, z } = this.getVelocity();
      if (ignoreY) {
        return Math.sqrt(x * x + z * z);
      }
      return Math.sqrt(x * x + y * y + z * z);
    };
    system8.runInterval(() => {
      const entities = world8.getEntities();
      for (const entity of entities) {
        if (!entity.isValid || !entity.loadedData) {
          continue;
        }
        if (entity.damage !== void 0) {
          entity.applyDamage(entity.damage.amount, entity.damage.options);
          delete entity.damage;
        }
        if (entity.hasComponent(EntityComponentTypes7.Projectile)) {
          entity.savedData.isOnFire = entity.hasComponent(EntityComponentTypes7.OnFire);
          entity.saveData("isOnFire");
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes7.TypeFamily);
        if (entityFamilyComponent !== void 0) {
          if (entityFamilyComponent.hasTypeFamily("immovable")) {
            const entityVelocity = entity.getVelocity();
            if (!vectorsAreEqual(entityVelocity, { x: 0, y: 0, z: 0 })) {
              if (entity.savedData.lastLocation !== void 0) {
                try {
                  entity.teleport(entity.savedData.lastLocation);
                } catch {
                }
              }
              entity.clearVelocity();
            }
            entity.savedData.lastLocation = entity.location;
            entity.saveData("lastLocation");
          }
        }
      }
      const gameRules = world8.gameRules;
      gameRules.projectilesCanBreakBlocks = false;
    });
    Player5.prototype.getMovementVector = function() {
      const playerRotation = this.getRotation();
      const playerInputInfo = this.inputInfo;
      return rotateVector(playerInputInfo.getMovementVector(), { x: 0, y: 0 }, "z", playerRotation.y);
    };
  }
});
export default require_main();
//# sourceMappingURL=main.js.map
