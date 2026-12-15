var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/item_display.ts
import {
  EntityComponentTypes,
  system,
  world
} from "@minecraft/server";
var require_item_display = __commonJS({
  "src/item_display.ts"() {
    system.runInterval(() => {
      const entities = world.getEntities();
      for (const entity of entities) {
        if (!entity.loadedData || !entity.loadedData) {
          continue;
        }
        if (entity.typeId === "be:item_display") {
          if (entity.savedData.entityLinkId === void 0) {
            entity.remove();
            continue;
          }
          const connectedEntity = world.getEntity(entity.savedData.entityLinkId);
          if (connectedEntity === void 0 || connectedEntity.isDead) {
            entity.remove();
            continue;
          }
          const connectedEntityFamilyComponent = connectedEntity.getComponent(EntityComponentTypes.TypeFamily);
          if (connectedEntityFamilyComponent !== void 0 && (connectedEntityFamilyComponent.hasTypeFamily("campfire") || connectedEntityFamilyComponent.hasTypeFamily("soul_campfire"))) {
            connectedEntity.getComponent(EntityComponentTypes.Rideable)?.addRider(entity);
          }
        }
      }
    });
  }
});
export default require_item_display();
//# sourceMappingURL=item_display.js.map
