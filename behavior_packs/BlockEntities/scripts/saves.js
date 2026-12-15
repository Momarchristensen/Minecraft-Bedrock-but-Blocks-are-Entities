// src/saves.ts
import {
  Entity,
  world
} from "@minecraft/server";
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
var savedDataStore = /* @__PURE__ */ new WeakMap();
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
//# sourceMappingURL=saves.js.map
