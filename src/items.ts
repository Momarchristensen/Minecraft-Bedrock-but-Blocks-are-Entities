import {
    EntityComponentTypes,
    EquipmentSlot,
    GameMode,
    ItemComponentTypes,
    Player
} from "@minecraft/server"

declare module "@minecraft/server" {
    interface Player {
        damageItem(): void
        useUpItem(): void
    }
}

Player.prototype.useUpItem = function () {
    if (this.getGameMode() === GameMode.Creative) {
        return
    }
    const playerEquipment = this.getComponent(EntityComponentTypes.Equippable)
    if (playerEquipment === undefined) {
        return
    }
    const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot.Mainhand)
    if (mainHandSlot.amount > 1) {
        mainHandSlot.amount--
    }
    else {
        mainHandSlot.setItem(undefined)
    }
}

Player.prototype.damageItem = function () {
    if (this.getGameMode() === GameMode.Creative) {
        return
    }
    const playerEquipment = this.getComponent(EntityComponentTypes.Equippable)
    if (playerEquipment === undefined) {
        return
    }

    const mainHandSlot = playerEquipment.getEquipmentSlot(EquipmentSlot.Mainhand)
    const mainHandItem = mainHandSlot.getItem()
    const durability = mainHandItem?.getComponent(ItemComponentTypes.Durability)
    if (mainHandItem === undefined || durability === undefined) {
        return
    }

    // Unbreaking: each level gives a 1 in (level + 1) chance to take damage
    const unbreakingLevel = mainHandItem.getComponent(ItemComponentTypes.Enchantable)?.getEnchantment("unbreaking")?.level ?? 0
    if (unbreakingLevel > 0 && Math.random() >= 1 / (unbreakingLevel + 1)) {
        return
    }

    if (durability.damage + 1 >= durability.maxDurability) {
        mainHandSlot.setItem(undefined)
        this.playSound("random.break")
    }
    else {
        durability.damage++
        mainHandSlot.setItem(mainHandItem)
    }
}
