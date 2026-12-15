var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/items.ts
import {
  EntityComponentTypes,
  EquipmentSlot,
  GameMode,
  ItemComponentTypes,
  Player
} from "@minecraft/server";
var require_items = __commonJS({
  "src/items.ts"() {
    Player.prototype.useUpItem = function() {
      if (this.getGameMode() === GameMode.Creative) {
        return;
      }
      const playerEquipment = this.getComponent(EntityComponentTypes.Equippable);
      if (playerEquipment === void 0) {
        return;
      }
      const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot.Mainhand);
      if (mainHandSlot.amount > 1) {
        mainHandSlot.amount--;
      } else {
        mainHandSlot.setItem(void 0);
      }
    };
    Player.prototype.damageItem = function() {
      if (this.getGameMode() === GameMode.Creative) {
        return;
      }
      const playerEquipment = this.getComponent(EntityComponentTypes.Equippable);
      if (playerEquipment === void 0) {
        return;
      }
      const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot.Mainhand);
      const mainHandItem = mainHandSlot.getItem();
      const durability = mainHandItem?.getComponent(ItemComponentTypes.Durability);
      if (mainHandItem === void 0 || durability === void 0) {
        return;
      }
      const unbreakingLevel = mainHandItem.getComponent(ItemComponentTypes.Enchantable)?.getEnchantment("unbreaking")?.level ?? 0;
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
export default require_items();
//# sourceMappingURL=items.js.map
