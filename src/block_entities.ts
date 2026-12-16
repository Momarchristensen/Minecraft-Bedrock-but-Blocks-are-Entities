import {
    Block,
    BlockComponentTypes,
    BlockPermutation,
    Dimension,
    DimensionTypes,
    Entity,
    EntityComponentTypes,
    EntityDamageCause,
    EntitySwingSource,
    EntityTypes,
    EquipmentSlot,
    GameMode,
    ItemComponentTypes,
    ItemStack,
    MolangVariableMap,
    Player,
    system,
    world
} from "@minecraft/server"

import {
    addVector,
    addVectors,
    angleDifference,
    calculateDistance,
    centerVector,
    directionToRotation,
    directionToVector,
    fixWeirdoDirection,
    getRandomItem,
    type HorizontalDirection,
    isDirectionName,
    lerp,
    multiplyVector,
    randomInt,
    removeIdentifier,
    reverseDirection,
    rotateDirection,
    rotationToVector
} from "./utils"

export type StateValue = string | number | boolean | undefined

interface ExtraStates {
    [stateId: string]: StateValue
}

export type ChorusState = "none" | "thick" | "thin" | "connect"

interface ChorusStates extends ExtraStates {
    up: ChorusState
    down: ChorusState
    north: ChorusState
    east: ChorusState
    south: ChorusState
    west: ChorusState
}

interface StairStates extends ExtraStates {
    visible_side: string
    inverted: boolean
}

declare module "@minecraft/server" {
    interface Entity {
        isBlockEntity(): boolean
        resolveEntityEvents(properties: Record<string, StateValue>): void
        getBlockStates(): Record<string, StateValue>
        handleInteraction(player: Player, item?: ItemStack): void
        changeEntityTypeId(typeId: string): Entity
        handleTick(): void
        randomizeCardinalRotation(): void
        placeBlockEntity(): boolean
        spawnTimer?: number
        itemId?: string
        lifeTime?: number
        isDead?: boolean
        displayHealth?: number
        bookOpen?: boolean
    }

    interface Block {
        spawnBlockEntity(entity?: Entity, cause?: EntityDamageCause): Entity | undefined
        getStairStates(): StairStates | undefined
        getExtraStates(): ExtraStates | undefined
        getChorusStates(): ChorusStates | undefined
        getBlockEntityId(): string
        getBedColor(): string | undefined
    }

    interface Dimension {
        extinguishEffect(location: Vector3): void
    }
}

Block.prototype.getStairStates = function () {
    const block = this
    const blockPermutation = block.permutation
    const blockStates = blockPermutation.getAllStates()

    if (!("weirdo_direction" in blockStates)) {
        return undefined
    }

    const blockDirection = fixWeirdoDirection(blockStates.weirdo_direction as number)
    if (blockDirection === undefined) {
        return undefined
    }
    const blockUpsideDown = blockStates.upside_down_bit
    const backBlock = block.offset(directionToVector(reverseDirection(blockDirection)))
    const forwardBlock = block.offset(directionToVector(blockDirection))

    if (backBlock === undefined || forwardBlock === undefined) {
        return undefined
    }

    if (backBlock.hasTag("minecraft:cornerable_stairs")) {
        if (blockUpsideDown === backBlock.permutation.getState("upside_down_bit")) {
            const backBlockDirection = fixWeirdoDirection(backBlock.permutation.getState("weirdo_direction"))
            if (rotateDirection(blockDirection, 90) === backBlockDirection) {
                return { ["visible_side"]: "right", ["inverted"]: false }
            }
            else if (rotateDirection(blockDirection, -90) === backBlockDirection) {
                return { ["visible_side"]: "left", ["inverted"]: false }
            }
            return { ["visible_side"]: "none", ["inverted"]: false }
        }
    }
    if (forwardBlock.hasTag("minecraft:cornerable_stairs")) {
        if (blockUpsideDown === forwardBlock.permutation.getState("upside_down_bit")) {
            const forwardBlockDirection = fixWeirdoDirection(forwardBlock.permutation.getState("weirdo_direction"))
            if (rotateDirection(blockDirection, 90) === forwardBlockDirection) {
                return { ["visible_side"]: "right", ["inverted"]: true }
            }
            else if (rotateDirection(blockDirection, -90) === forwardBlockDirection) {
                return { ["visible_side"]: "left", ["inverted"]: true }
            }
            return { ["visible_side"]: "none", ["inverted"]: false }
        }
    }
    return { ["visible_side"]: "none", ["inverted"]: false }
}

world.afterEvents.entityHitBlock.subscribe(event => {
    const entity = event.damagingEntity
    const block = event.hitBlock
    block.spawnBlockEntity(entity)
})

world.afterEvents.playerInteractWithEntity.subscribe(event => {
    const player = event.player
    const entity = event.target
    const item = event.itemStack
    if (entity.isBlockEntity()) {
        entity.handleInteraction(player, item)
    }
})

world.afterEvents.projectileHitEntity.subscribe(event => {
    const hitEntity = event.getEntityHit().entity
    const projectile = event.projectile
    if (hitEntity?.isBlockEntity()) {
        const hitEntityFamilyComponent = hitEntity.getComponent(EntityComponentTypes.TypeFamily)
        if (hitEntityFamilyComponent !== undefined && (hitEntityFamilyComponent.hasTypeFamily("campfire") || hitEntityFamilyComponent.hasTypeFamily("soul_campfire"))) {
            if ((projectile.typeId === "minecraft:arrow" && projectile.savedData.isOnFire && hitEntity.getProperty("property:extinguished") as boolean) || (["minecraft:small_fireball", "minecraft:fireball"].includes(projectile.typeId) && world.gameRules.mobGriefing)) {
                hitEntity.setProperty("property:extinguished", false)
            }
        }
    }
})

world.afterEvents.playerSwingStart.subscribe(event => {
    const player = event.player
    const swingSource = event.swingSource
    if (player.isSurvivalGameMode()) {
        if (swingSource === EntitySwingSource.Mine) {
            const block = player.getBlockFromViewDirection({ includeLiquidBlocks: false, includePassableBlocks: true })?.block
            if (block !== undefined) {
                //block.spawnBlockEntity(player)
            }
        }
    }
})

world.beforeEvents.explosion.subscribe(event => {
    const blockList = event.getImpactedBlocks()
    const source = event.source
    for (const block of blockList) {
        system.run(() => {
            block.spawnBlockEntity(source)
        })
    }
    event.setImpactedBlocks([])
})

const ignoredBlockStates = [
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
    "coral_fan_direction", //???
    "covered_bit",
    "natural",
    "active",
    "monster_egg_stone_type",
    "infiniburn_bit",
    "sponge_type",
    "head_piece_bit",
    "occupied_bit"
]

const blockDirections = ["south", "west", "north", "east"] as const

function blockDirectionToDirection(blockDirection: 0 | 1 | 2 | 3): HorizontalDirection {
    return blockDirections[blockDirection]
}

Block.prototype.spawnBlockEntity = function (entity, cause = EntityDamageCause.entityAttack) {
    const block = this
    if (!block.isValid || block.isAir || block.isLiquid) {
        return undefined
    }
    const blockTypeId = block.typeId
    const blockStates = block.permutation.getAllStates()

    if ((blockStates.upper_block_bit as boolean | undefined ?? false) || blockStates.sea_grass_type === "double_top") {
        block.below()?.spawnBlockEntity(entity, cause)
        return undefined
    }
    if (blockStates.head_piece_bit as boolean | undefined ?? false) {
        const blockDirection = blockStates.direction as 0 | 1 | 2 | 3
        const blockDirectionVector = directionToVector(reverseDirection(blockDirectionToDirection(blockDirection)))
        block.offset(blockDirectionVector)?.spawnBlockEntity(entity, cause)
        return undefined
    }
    const spawnEntityTypeId = block.getBlockEntityId()
    const specialCase = getSpecialCase()
    if (EntityTypes.get(spawnEntityTypeId) === undefined && specialCase === undefined) {
        return undefined
    }
    const extraStates = block.getExtraStates()
    const blockInventoryList = []
    const blockInventory = block.getComponent(BlockComponentTypes.Inventory)?.container
    if (blockInventory !== undefined) {
        for (let i = 0; i < blockInventory.size; i++) {
            const slot = blockInventory.getSlot(i)
            blockInventoryList.push(slot.getItem())
            slot.setItem(undefined)
        }
    }
    block.setType("air")
    if (blockStates.upper_block_bit !== undefined || blockStates.sea_grass_type === "double_bot") {
        block.above()?.setType("air")
    }
    if ((blockStates.head_piece_bit as boolean || undefined) ?? false) {
        const blockDirection = blockStates.direction as 0 | 1 | 2 | 3
        const blockDirectionVector = directionToVector(blockDirectionToDirection(blockDirection))
        block.offset(blockDirectionVector)?.setType("air")
    }
    if (specialCase === true || extraStates === undefined) {
        return undefined
    }
    const spawnLocation = block.bottomCenter()
    let blockEntity = specialCase instanceof Entity ? specialCase : undefined
    blockEntity ??= block.dimension.spawnEntity(spawnEntityTypeId, spawnLocation)
    if (!blockEntity.isValid) {
        return undefined
    }
    const properties: Record<string, StateValue> = {}
    if (blockEntity.typeId.startsWith("be:")) {
        const allStates = { ...extraStates, ...blockStates }
        for (const stateId in allStates) {
            const propertyId = stateId.replace("minecraft:", "")
            const value = allStates[stateId]
            if (value === undefined || (ignoredBlockStates.includes(propertyId) && extraStates[stateId] === undefined)) {
                continue
            }
            blockEntity.setProperty(`property:${propertyId}`, value)
            properties[propertyId] = blockStates[stateId]
        }
    }
    blockEntity.resolveEntityEvents(properties)
    const blockEntityFamilyComponent = blockEntity.getComponent(EntityComponentTypes.TypeFamily)
    if (blockEntityFamilyComponent !== undefined) {
        if (blockEntityFamilyComponent.hasTypeFamily("bed")) {
            const blockDirection = blockStates.direction as 0 | 1 | 2 | 3
            const offset = multiplyVector(directionToVector(blockDirectionToDirection(blockDirection)), "xz", 0.5)
            blockEntity.teleport(addVectors(spawnLocation, offset))
        }
        if (blockEntityFamilyComponent.hasTypeFamily("lower_spawn")) {
            blockEntity.teleport(addVector(blockEntity.location, "y", -0.0625))
        }
        if (blockEntityFamilyComponent.hasTypeFamily("random_offset")) {
            blockEntity.teleport(addVectors(blockEntity.location, { x: randomInt(-25, 25) / 100, y: 0, z: randomInt(-25, 25) / 100 }))
        }
    }
    if (entity !== undefined && !entity.isValid) {
        entity = undefined
    }
    //const criticalDamage = entity instanceof Player && entity.isFalling
    //blockEntity.damage = { amount: 1 * (criticalDamage ? 1.5 : 1), options: { cause, damagingEntity: entity } }

    if (blockInventoryList.length > 0) {
        const blockEntityInventory = blockEntity.getComponent(EntityComponentTypes.Inventory)?.container
        if (blockEntityInventory !== undefined) {
            for (let i = 0; i < blockInventoryList.length; i++) {
                const item = blockInventoryList[i]
                blockEntityInventory.setItem(i, item)
            }
        }
        else {
            for (const item of blockInventoryList) {
                if (item === undefined) {
                    continue
                }
                blockEntity.dimension.spawnItem(item, blockEntity.getCenter())
            }
        }
    }
    return blockEntity

    function getSpecialCase() {
        if (blockTypeId === "minecraft:tnt") {
            block.dimension.spawnEntity("minecraft:tnt", block.bottomCenter())
            return true
        }
        else if (blockTypeId.includes("copper_golem_statue")) {
            const spawnedEntity = block.dimension.spawnEntity("copper_golem", block.bottomCenter())
            spawnedEntity.setProperty("minecraft:is_waxed", blockTypeId.startsWith("waxed_"))
            let oxidationLevel = "unoxidized"
            if (blockTypeId.includes("exposed_")) {
                oxidationLevel = "exposed"
            }
            else if (blockTypeId.includes("weathered_")) {
                oxidationLevel = "weathered"
            }
            else if (blockTypeId.includes("oxidized_")) {
                oxidationLevel = "oxidized"
            }
            spawnedEntity.setProperty("minecraft:oxidation_level", oxidationLevel)
            return spawnedEntity
        }
        return undefined
    }
}

Block.prototype.getBlockEntityId = function () {
    const blockTypeId = this.typeId
    const spawnEntityTypeId = `be:${removeIdentifier(blockTypeId)}`
    return spawnEntityTypeId
}

Block.prototype.getExtraStates = function () {
    if (this.hasTag("minecraft:cornerable_stairs")) {
        return this.getStairStates() ?? {}
    }
    else if (this.typeId === "minecraft:chorus_plant") {
        return this.getChorusStates()
    }
    else if (this.typeId === "minecraft:bed") {
        return { color: this.getBedColor() }
    }
    else if (this.typeId === "minecraft:scaffolding") {
        return { grounded: !this.below()?.isAir }
    }
    else if (this.typeId === "minecraft:cave_vines") {
        const caveVineTypeIds = [
            "minecraft:cave_vines",
            "minecraft:cave_vines_body_with_berries",
            "minecraft:cave_vines_head_with_berries"
        ]
        const blockBlockTypeId = this.below()?.typeId
        if (blockBlockTypeId === undefined) {
            return { is_head: false }
        }
        return { is_head: !caveVineTypeIds.includes(blockBlockTypeId) }
    }
    else if (this.typeId === "minecraft:twisting_vines" || this.typeId === "minecraft:kelp") {
        return { is_head: this.above()?.typeId !== this.typeId }
    }
    else if (this.typeId === "minecraft:weeping_vines") {
        return { is_head: this.below()?.typeId !== this.typeId }
    }
    else if (this.typeId === "minecraft:waterlily") {
        return { cardinal_direction: getRandomItem(["north", "east", "south", "west"]) }
    }
    else if (this.typeId === "minecraft:lectern") {
        return { has_book: this.getComponent(EntityComponentTypes.Inventory)?.container?.getItem(0) !== undefined }
    }
    return {}
}

const cookableFoodTypes: Record<string, string> = {
    "minecraft:beef": "minecraft:cooked_beef",
    "minecraft:chicken": "minecraft:cooked_chicken",
    "minecraft:rabbit": "minecraft:cooked_rabbit",
    "minecraft:porkchop": "minecraft:cooked_porkchop",
    "minecraft:mutton": "minecraft:cooked_mutton",
    "minecraft:cod": "minecraft:cooked_cod",
    "minecraft:salmon": "minecraft:cooked_salmon",
    "minecraft:potato": "minecraft:baked_potato",
    "minecraft:kelp": "minecraft:dried_kelp"
}

Entity.prototype.handleInteraction = function (player, item) {
    let entity = this
    let typeId = entity.typeId.replace("be:", "minecraft:")
    const entityDimension = entity.dimension
    const blockId = entity.typeId.replace("be:", "minecraft:")
    const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
    const blockStates = BlockPermutation.resolve(blockId).getAllStates()
    const properties: Record<string, StateValue> = {}
    const originalProperties: Record<string, StateValue> = {}
    for (const stateId in blockStates) {
        const propertyId = stateId.replace("minecraft:", "")
        if (ignoredBlockStates.includes(propertyId)) {
            continue
        }
        properties[propertyId] = entity.getProperty(`property:${propertyId}`)
        originalProperties[propertyId] = properties[propertyId]
    }

    if (entityFamilyComponent !== undefined) {
        if (typeof properties.open_bit === "boolean") {
            if (entityFamilyComponent.hasTypeFamily("fence_gate")) {
                const cardinalDirection = properties.cardinal_direction
                if (isDirectionName(cardinalDirection)) {
                    properties.open_bit = !properties.open_bit
                    const entityRotation = directionToRotation(cardinalDirection).y
                    const playerRotation = player.getRotation().y
                    if (angleDifference(entityRotation, playerRotation) < 45) {
                        properties.cardinal_direction = reverseDirection(cardinalDirection)
                    }
                    entityDimension.playBlockSound(blockId, `fence_gate.${properties.open_bit ? "open" : "close"}`, entity.location)
                }
            }

            if (entityFamilyComponent.hasTypeFamily("door") && !entityFamilyComponent.hasTypeFamily("locked")) {
                properties.open_bit = !properties.open_bit
                entityDimension.playBlockSound(blockId, `door.${properties.open_bit ? "open" : "close"}`, entity.location)
            }

            if (entityFamilyComponent.hasTypeFamily("trapdoor") && !entityFamilyComponent.hasTypeFamily("locked")) {
                properties.open_bit = !properties.open_bit
                entityDimension.playBlockSound(blockId, `trapdoor.${properties.open_bit ? "open" : "close"}`, entity.location)
            }
        }

        if (entityFamilyComponent.hasTypeFamily("cake") && typeof properties.bite_counter === "number") {
            if (eatCake(player)) {
                properties.bite_counter++
                if (properties.bite_counter > 6) {
                    entity.remove()
                    return
                }
            }
        }

        if (entityFamilyComponent.hasTypeFamily("candle_cake")) {
            if (eatCake(player)) {
                this.dimension.spawnItem(new ItemStack(this.typeId.replace("be:", "minecraft:").replace("_cake", "")), this.location)
                properties.bite_counter = 1
                entityDimension.playSound("random.burp", player.getHeadLocation(), { pitch: randomInt(90, 100) / 100, volume: 0.5 })
                typeId = "minecraft:cake"
            }
        }

        if (entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire")) {
            if (item !== undefined) {
                const hasFireAspect = item.getComponent(ItemComponentTypes.Enchantable)?.hasEnchantment("fire_aspect")
                if (typeof properties.extinguished === "boolean") {
                    if ((item.typeId === "minecraft:flint_and_steel" || item.typeId === "minecraft:fire_charge" || hasFireAspect) && properties.extinguished) {
                        properties.extinguished = false
                        entityDimension.playSound("fire.ignite", entity.getCenter(), { volume: 1, pitch: randomInt(80, 120) / 100 })
                        if (item.typeId === "minecraft:fire_charge") {
                            player.useUpItem()
                            entityDimension.playSound("mob.ghast.fireball", entity.getCenter())
                        }
                        else {
                            player.damageItem()
                        }
                    }
                    else if (item.typeId.includes("_shovel") && !properties.extinguished) {
                        properties.extinguished = true
                        entityDimension.extinguishEffect(entity.getCenter())
                    }
                    else if (Object.keys(cookableFoodTypes).includes(item.typeId)) {
                        const entityInventory = this.getComponent(EntityComponentTypes.Inventory)?.container
                        const emptySlot = entityInventory?.firstEmptySlot()
                        if (entityInventory !== undefined && emptySlot !== undefined) {
                            const itemCopy = item.clone()
                            itemCopy.amount = 1
                            entityInventory.setItem(emptySlot, itemCopy)
                            player.useUpItem()
                            entity.dimension.playSound("block.itemframe.add_item", entity.getCenter())
                        }
                    }
                }
            }
        }

        if (entityFamilyComponent.hasTypeFamily("respawn_anchor") && typeof properties.respawn_anchor_charge === "number") {
            if (item?.typeId === "minecraft:glowstone" && properties.respawn_anchor_charge < 4) {
                properties.respawn_anchor_charge++
                this.dimension.playSound("respawn_anchor.charge", this.getCenter(), { pitch: randomInt(80, 120) / 100 })
            }
            else if (properties.respawn_anchor_charge > 0) {
                if (this.dimension.id !== DimensionTypes.get("minecraft:nether")?.typeId) {
                    if (world.gameRules.respawnBlocksExplode) {
                        this.dimension.createExplosion(this.getCenter(), 5, { breaksBlocks: true, source: this })
                        this.remove()
                    }
                }
            }
        }
    }

    function eatCake(targetPlayer: Player) {
        const playerHungerComponent = targetPlayer.getComponent(EntityComponentTypes.Hunger)
        if (playerHungerComponent !== undefined && (playerHungerComponent.currentValue < 20 || targetPlayer.getGameMode() === GameMode.Creative)) {
            const playerSaturationComponent = targetPlayer.getComponent(EntityComponentTypes.Saturation)
            if (playerSaturationComponent !== undefined) {
                playerHungerComponent.setCurrentValue(Math.min(playerHungerComponent.currentValue + 2, 20))
                playerSaturationComponent.setCurrentValue(Math.min(playerSaturationComponent.currentValue + 0.4, 20))
                targetPlayer.dimension.playSound("random.burp", targetPlayer.getHeadLocation(), { pitch: randomInt(90, 100) / 100, volume: 0.5 })
                return true
            }
            return false
        }
        return false
    }

    let changed = false
    if (typeId !== entity.typeId.replace("be:", "minecraft:")) {
        entity = entity.changeEntityTypeId(typeId.replace("minecraft:", "be:"))
        changed = true
    }

    for (const propertyId in properties) {
        if (properties[propertyId] !== undefined && properties[propertyId] !== originalProperties[propertyId]) {
            changed = true
            entity.setProperty(`property:${propertyId}`, properties[propertyId])
        }
    }

    if (changed) {
        entity.resolveEntityEvents(properties)
    }
}

Entity.prototype.handleTick = function () {
    const entityDimension = this.dimension
    const blockId = this.typeId.replace("be:", "minecraft:")
    const entityFamilyComponent = this.getComponent(EntityComponentTypes.TypeFamily)
    const blockStates = BlockPermutation.resolve(blockId).getAllStates()
    const properties: Record<string, StateValue> = {}
    const originalProperties: Record<string, StateValue> = {}
    for (const stateId in blockStates) {
        const propertyId = stateId.replace("minecraft:", "")
        if (ignoredBlockStates.includes(propertyId)) {
            continue
        }
        properties[propertyId] = this.getProperty(`property:${propertyId}`)
        originalProperties[propertyId] = properties[propertyId]
    }

    if (entityFamilyComponent?.hasTypeFamily("big_dripleaf")) {
        if (typeof properties.big_dripleaf_head === "boolean" && properties.big_dripleaf_head) {
            const players = world.getAllPlayers()
            this.savedData.tilt ??= { state: properties.big_dripleaf_tilt as "none" | "unstable" | "partial_tilt" | "full_tilt", timer: 0 }
            const tiltState = this.savedData.tilt.state
            if (tiltState === "none") {
                for (const player of players) {
                    if (!player.isOnGround || player.location.y < this.location.y + 0.9 || !player.touchingEntity(this)) {
                        continue
                    }
                    this.savedData.tilt = { state: "unstable", timer: 10 }
                    properties.big_dripleaf_tilt = "unstable"
                }
            }
            else if (tiltState === "unstable") {
                this.savedData.tilt.timer--
                if (this.savedData.tilt.timer <= 0) {
                    entityDimension.playSound("tilt_down.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 })
                    this.savedData.tilt = { state: "partial_tilt", timer: 10 }
                    properties.big_dripleaf_tilt = "partial_tilt"
                }
            }
            else if (tiltState === "partial_tilt") {
                this.savedData.tilt.timer--
                if (this.savedData.tilt.timer <= 0) {
                    entityDimension.playSound("tilt_down.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 })
                    this.savedData.tilt = { state: "full_tilt", timer: 100 }
                    properties.big_dripleaf_tilt = "full_tilt"
                }
            }
            else {
                this.savedData.tilt.timer--
                if (this.savedData.tilt.timer <= 0) {
                    entityDimension.playSound("tilt_up.big_dripleaf", this.getCenter(), { pitch: randomInt(80, 120) / 100 })
                    this.savedData.tilt = { state: "none", timer: 0 }
                    properties.big_dripleaf_tilt = "none"
                }
            }
            this.saveData("tilt")
        }
    }

    if (entityFamilyComponent !== undefined) {
        if (entityFamilyComponent.hasTypeFamily("frog_spawn")) {
            if (this.spawnTimer === undefined) {
                this.spawnTimer = randomInt(3600, 12000)
            }
            else {
                this.spawnTimer--
            }
            if (this.spawnTimer <= 0) {
                const tadPoleCount = randomInt(2, 5)
                for (let i = 0; i < tadPoleCount; i++) {
                    this.dimension.spawnEntity("tadpole", addVector(this.location, "y", -0.5))
                }
                this.remove()
                return
            }
        }

        if (entityFamilyComponent.hasTypeFamily("suspicious_block")) {
            if (this.savedData.wasFalling && !this.isFalling) {
                this.applyDamage(1000, { cause: EntityDamageCause.fall })
            }
            this.savedData.wasFalling = this.isFalling
            this.saveData("wasFalling")
        }

        if ((entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire")) && typeof properties.extinguished === "boolean") {
            if (this.isInWater && !properties.extinguished) {
                properties.extinguished = true
                entityDimension.extinguishEffect(this.getCenter())
            }

            if (!properties.extinguished) {
                if (Math.random() < 0.11) {
                    const count = Math.floor(Math.random() * 2) + 2
                    for (let i = 0; i < count; i++) {
                        if (this.dimension.isChunkLoaded(this.location)) {
                            const tallSmoke = this.getAllBlocksStandingOn().some(block => block.typeId === "minecraft:hay_block")

                            entityDimension.spawnParticleSafe(tallSmoke ? "minecraft:campfire_tall_smoke_particle" : "minecraft:campfire_smoke_particle", {
                                x: this.location.x + (Math.random() / 4.0 * (Math.random() < 0.5 ? 1 : -1)),
                                y: this.location.y + 0.4,
                                z: this.location.z + (Math.random() / 4.0 * (Math.random() < 0.5 ? 1 : -1))
                            })
                        }
                    }
                }
                if (randomInt(1, 10) === 1) {
                    this.dimension.playSound("block.campfire.crackle", this.getCenter(), { volume: randomInt(50, 150) / 100, pitch: randomInt(60, 130) / 100 })
                }
            }

            const entityRiders = this.getComponent(EntityComponentTypes.Rideable)?.getRiders()
            const entityInventory = this.getComponent(EntityComponentTypes.Inventory)?.container
            const entityCardinalDirection = this.getProperty("property:cardinal_direction") as HorizontalDirection | undefined
            const cookingTimes = this.savedData.cookingTimes ?? [0, 0, 0, 0]
            if (entityRiders !== undefined && entityCardinalDirection !== undefined && entityInventory !== undefined) {
                for (let i = 0; i < entityRiders.length; i++) {
                    const riderEntity = entityRiders[i]
                    if (riderEntity === undefined) {
                        continue
                    }

                    const item = entityInventory.getItem(i)
                    const itemTypeId = item?.typeId ?? "air"

                    if (riderEntity.itemId !== itemTypeId) {
                        riderEntity.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${itemTypeId}`)
                        riderEntity.itemId = itemTypeId
                        const entityYRotation = this.getRotation().y
                        const entityCardinalRotation = {
                            north: -90,
                            east: 0,
                            south: 180,
                            west: 90
                        }[entityCardinalDirection]
                        const rotation = (i * 90) + entityCardinalRotation + entityYRotation
                        riderEntity.setProperty("property:rotation", -rotation - 90)
                        riderEntity.setProperty("property:scale", 0.71)
                        const forwardVector = rotationToVector({ x: 0, y: rotation })
                        const sideVector = rotationToVector({ x: 0, y: rotation - 90 })
                        const offsetVector = addVectors(forwardVector, sideVector)
                        riderEntity.setProperty("property:offset_x", 0.2625 * offsetVector.x)
                        riderEntity.setProperty("property:offset_y", 0.44444444)
                        riderEntity.setProperty("property:offset_z", 0.2625 * offsetVector.z)
                    }
                    if (item !== undefined) {
                        let cookingTime = cookingTimes[i] ?? 0
                        if (properties.extinguished) {
                            cookingTime = Math.max(0, cookingTime - 2)
                        }
                        else {
                            cookingTime++
                            if (cookingTime >= 600) {
                                this.dimension.spawnItem(new ItemStack(cookableFoodTypes[itemTypeId] ?? itemTypeId, 1), this.getCenter())
                                cookingTime = 0
                                entityInventory.setItem(i, undefined)
                            }
                            if (Math.random() < 0.2) {
                                const entityCardinalRotation = {
                                    north: -90,
                                    east: 180,
                                    south: 0,
                                    west: 90
                                }[entityCardinalDirection]
                                const rotation = (i * -90) + entityCardinalRotation + 90
                                const forwardVector = rotationToVector({ x: 0, y: rotation })
                                const sideVector = rotationToVector({ x: 0, y: rotation - 90 })
                                const offsetVector = addVectors(forwardVector, sideVector)
                                const x = this.location.x + (offsetVector.x * 0.3125)
                                const y = this.location.y + 0.5
                                const z = this.location.z + (offsetVector.z * 0.3125)

                                for (let j = 0; j < 4; j++) {
                                    entityDimension.spawnParticle(
                                        "minecraft:basic_smoke_particle",
                                        { x, y, z }
                                    )
                                }
                            }
                        }
                        cookingTimes[i] = cookingTime
                    }
                }
            }
            this.savedData.cookingTimes = cookingTimes
            this.saveData("cookingTimes")
        }

        if (entityFamilyComponent.hasTypeFamily("respawn_anchor")) {
            const charge = properties.respawn_anchor_charge

            if (typeof charge === "number" && charge > 0) {
                if (randomInt(1, 100) === 1) {
                    this.dimension.playSound("respawn_anchor.ambient", this.getCenter(), { pitch: randomInt(80, 120) / 100 })
                }

                const velocityY = Math.random() * 0.04

                const molangVariables = new MolangVariableMap
                molangVariables.setVector3("direction", {
                    x: 0,
                    y: velocityY,
                    z: 0
                })

                this.savedData.particleCoolDown ??= 0
                if (this.savedData.particleCoolDown > 0) {
                    this.savedData.particleCoolDown--
                }
                else {
                    this.dimension.spawnParticleSafe("minecraft:portal_reverse_particle", {
                        x: this.location.x - 0.5 + (0.5 - Math.random()),
                        y: this.location.y + 1.0,
                        z: this.location.z - 0.5 + (0.5 - Math.random())
                    }, molangVariables)
                    this.savedData.particleCoolDown = 200
                }
                this.saveData("particleCoolDown")
            }
        }
    }

    let changed = false
    for (const propertyId in properties) {
        if (properties[propertyId] !== undefined && properties[propertyId] !== originalProperties[propertyId]) {
            changed = true
            this.setProperty(`property:${propertyId}`, properties[propertyId])
        }
    }

    if (changed) {
        this.resolveEntityEvents(properties)
    }
}

Entity.prototype.resolveEntityEvents = function (properties) {
    const entityFamilyComponent = this.getComponent(EntityComponentTypes.TypeFamily)
    if (entityFamilyComponent === undefined) {
        return
    }

    if (entityFamilyComponent.hasTypeFamily("fence_gate") && typeof properties.open_bit === "boolean") {
        this.triggerEvent(`hit_box_${properties.open_bit ? "disabled" : "enabled"}`)
    }

    if (entityFamilyComponent.hasTypeFamily("trapdoor") && typeof properties.open_bit === "boolean" && typeof properties.upside_down_bit === "boolean") {
        this.triggerEvent(`hit_box_${!properties.open_bit && !properties.upside_down_bit ? "bottom" : "full"}`)
    }

    if (entityFamilyComponent.hasTypeFamily("slab")) {
        this.triggerEvent(`${properties.vertical_half}_half`)
    }

    if (entityFamilyComponent.hasTypeFamily("small_large_crop") && typeof properties.growth === "number") {
        this.triggerEvent(properties.growth > 0 ? "large" : "small")
    }

    if (entityFamilyComponent.hasTypeFamily("crop")) {
        this.triggerEvent(`growth_${properties.growth}`)
    }

    if (entityFamilyComponent.hasTypeFamily("stem") && typeof properties.growth === "number") {
        if (properties.growth >= 7 && properties.direction !== 0) {
            this.triggerEvent("connected")
        }
        else {
            this.triggerEvent(`growth_${properties.growth}`)
        }
    }

    if (entityFamilyComponent.hasTypeFamily("bamboo") && typeof properties.bamboo_stalk_thickness === "string") {
        this.triggerEvent(properties.bamboo_stalk_thickness)
    }

    if (entityFamilyComponent.hasTypeFamily("snow_layer")) {
        this.triggerEvent(`height_${properties.height}`)
    }

    if (entityFamilyComponent.hasTypeFamily("pointed_dripstone") && typeof properties.dripstone_thickness === "string") {
        this.triggerEvent(properties.dripstone_thickness)
    }

    if (entityFamilyComponent.hasTypeFamily("big_dripleaf") && typeof properties.big_dripleaf_head === "boolean") {
        if (properties.big_dripleaf_head) {
            if (properties.big_dripleaf_tilt === "partial_tilt") {
                this.triggerEvent("tilted_hit_box")
            }
            else if (properties.big_dripleaf_tilt === "full_tilt") {
                this.triggerEvent("no_hit_box")
            }
            else {
                this.triggerEvent("full_hit_box")
            }
        }
        else {
            this.triggerEvent("no_hit_box")
        }
    }

    if (entityFamilyComponent.hasTypeFamily("face_block")) {
        this.triggerEvent(properties.block_face === "up" ? "up" : "not_up")
    }

    if (entityFamilyComponent.hasTypeFamily("nether_wart") && typeof properties.age === "number") {
        this.triggerEvent(`age_${Math.min(properties.age, 3)}`)
    }

    if (entityFamilyComponent.hasTypeFamily("torch")) {
        this.triggerEvent(properties.torch_facing_direction === "top" ? "normal" : "wall")
    }

    if (entityFamilyComponent.hasTypeFamily("lantern") && typeof properties.hanging === "boolean") {
        this.triggerEvent(properties.hanging ? "hanging" : "standing")
    }

    if (entityFamilyComponent.hasTypeFamily("candle") && typeof properties.candles === "number") {
        this.triggerEvent(properties.candles > 0 ? "candles_1_3" : "candles_0")
    }
}

Entity.prototype.placeBlockEntity = function () {
    if (!this.isValid) {
        return false
    }
    const block = this.dimension.getBlockSafe(this.getCenter())
    if (!block?.isValid) {
        return false
    }
    if (!block.isAir && !block.isLiquid) {
        return false
    }

    const blockId = this.typeId.replace("be:", "minecraft:")

    const states: Record<string, string | number | boolean> = {}
    for (const [stateId, value] of Object.entries(this.getBlockStates())) {
        if (value !== undefined) {
            states[stateId] = value
        }
    }

    try {
        block.setPermutation(BlockPermutation.resolve(blockId, states))
    }
    catch {
        block.setPermutation(BlockPermutation.resolve(blockId))
    }

    const entityInventory = this.getComponent(EntityComponentTypes.Inventory)?.container
    if (entityInventory !== undefined) {
        const blockInventory = block.getComponent(BlockComponentTypes.Inventory)?.container
        const blockSize = blockInventory?.size ?? 0
        for (let i = 0; i < entityInventory.size; i++) {
            const item = entityInventory.getItem(i)
            if (item === undefined) {
                continue
            }
            if (blockInventory !== undefined && i < blockSize) {
                blockInventory.setItem(i, item)
            }
            else {
                block.dimension.spawnItem(item, block.center())
            }
        }
    }

    this.remove()
    return true
}

Entity.prototype.getBlockStates = function () {
    const blockId = this.typeId.replace("be:", "minecraft:")
    const defaultStates = BlockPermutation.resolve(blockId).getAllStates()
    const states: Record<string, StateValue> = {}
    for (const stateId in defaultStates) {
        const propertyId = stateId.replace("minecraft:", "")
        states[stateId] = this.getProperty(`property:${propertyId}`) ?? defaultStates[stateId]
    }
    return states
}

world.afterEvents.entityDie.subscribe(event => {
    const entity = event.deadEntity
    if (!entity.isValid) {
        return
    }
    const damageSource = event.damageSource
    const cause = damageSource.cause
    const damagingEntity = damageSource.damagingEntity
    if (entity.isBlockEntity()) {
        let item
        if (damagingEntity instanceof Player) {
            item = damagingEntity.getComponent(EntityComponentTypes.Equippable)?.getEquipment(EquipmentSlot.Mainhand)
        }
        if (cause === EntityDamageCause.entityExplosion || cause === EntityDamageCause.blockExplosion) {
            item = new ItemStack("minecraft:netherite_pickaxe")
        }
        const blockTypeId = entity.typeId.replace("be:", "minecraft:")
        const lootList = world.getLootTableManager().generateLootFromBlockPermutation(BlockPermutation.resolve(blockTypeId), item)
        if (lootList !== undefined) {
            for (const loot of lootList) {
                try {
                    entity.dimension.spawnItem(loot, entity.location)
                }
                catch { }
            }
        }
        const hasSilkTouch = item?.getComponent(ItemComponentTypes.Enchantable)?.hasEnchantment("silk_touch")

        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent !== undefined) {
            if (!hasSilkTouch && entityFamilyComponent.hasTypeFamily("infested")) {
                entity.dimension.spawnEntity("silverfish", addVector(entity.location, "xz", -0.5))
            }

            if (entityFamilyComponent.hasTypeFamily("drop_inventory")) {
                const entityInventory = entity.getComponent(EntityComponentTypes.Inventory)?.container
                if (entityInventory !== undefined) {
                    for (let i = 0; i < entityInventory.size; i++) {
                        const inventoryItem = entityInventory.getItem(i)
                        if (inventoryItem !== undefined) {
                            entity.dimension.spawnItem(inventoryItem, entity.getCenter())
                        }
                    }
                }
            }
        }

        entity.isDead = true
    }
})

Entity.prototype.isBlockEntity = function () {
    const entityFamilyComponent = this.getComponent(EntityComponentTypes.TypeFamily)
    return Boolean(entityFamilyComponent?.hasTypeFamily("block_entity"))
}

Entity.prototype.randomizeCardinalRotation = function () {
    this.setRotation({ x: 0, y: randomInt(0, 3) * 90 })
}

world.afterEvents.entityLoad.subscribe(event => {
    const entity = event.entity
    if (!entity.isValid) {
        return
    }
    if (entity.isBlockEntity()) {
        entity.randomizeCardinalRotation()
    }
})

world.afterEvents.entitySpawn.subscribe(event => {
    const entity = event.entity
    if (!entity.isValid) {
        return
    }
    entity.loadData()
    if (entity.isBlockEntity()) {
        entity.randomizeCardinalRotation()
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent !== undefined && (entityFamilyComponent.hasTypeFamily("campfire") || entityFamilyComponent.hasTypeFamily("soul_campfire"))) {
            for (let i = 0; i < 4; i++) {
                const itemEntity = entity.dimension.spawnEntity("be:item_display", entity.location)
                entity.getComponent(EntityComponentTypes.Rideable)?.addRider(itemEntity)
                itemEntity.savedData.entityLinkId = entity.id
                itemEntity.saveData("entityLinkId")
            }
        }
    }
})

world.afterEvents.projectileHitBlock.subscribe(event => {
    const projectile = event.projectile
    const block = event.getBlockHit().block
    block.spawnBlockEntity(projectile)
})

system.runInterval(() => {
    const players = world.getAllPlayers()
    const blockEntities = world.getEntities({ families: ["block_entity"] })

    for (const entity of blockEntities) {
        if (!entity.loadedData) {
            continue
        }
        if (entity.typeId !== "be:enchanting_table") {
            continue
        }

        if (system.currentTick % 2 === 0) {
            let nearest: Player | undefined
            let nearestDist = 3.0
            for (const player of players) {
                const dist = calculateDistance({ x: entity.location.x, y: entity.location.y - 0.62, z: entity.location.z }, player.location)
                if (dist < nearestDist) {
                    nearest = player
                    nearestDist = dist
                }
            }

            let bookOpen = false
            if (nearest !== undefined) {
                const rot = Math.atan2(nearest.location.z - entity.location.z, nearest.location.x - entity.location.x) * 180 / Math.PI
                bookOpen = true
                entity.setProperty("property:book_target", rot)
            }

            if (bookOpen !== entity.bookOpen) {
                entity.bookOpen = bookOpen
                entity.setProperty("property:book_open", entity.bookOpen)
            }
        }

        const entityDimension = entity.dimension
        const entityCenter = addVector(entity.location, "y", 0.5)
        const bookshelves = entityDimension.getEntities({
            type: "be:bookshelf",
            location: entityCenter,
            maxDistance: 4
        })

        for (const shelf of bookshelves) {
            const offsetX = Math.round(shelf.location.x - entity.location.x)
            const offsetY = Math.round(shelf.location.y - entity.location.y)
            const offsetZ = Math.round(shelf.location.z - entity.location.z)

            if (Math.abs(offsetX) !== 2 && Math.abs(offsetZ) !== 2) {
                continue
            }
            if (Math.abs(offsetX) > 2 || Math.abs(offsetZ) > 2) {
                continue
            }
            if (offsetY < 0 || offsetY > 1) {
                continue
            }

            if (randomInt(0, 15) !== 0) {
                continue
            }

            const middleBlock = entityDimension.getBlock(addVectors(entityCenter, { x: Math.trunc(offsetX / 2), y: offsetY, z: Math.trunc(offsetZ / 2) }))
            if (!middleBlock?.isAir) {
                continue
            }

            const molangVariables = new MolangVariableMap()
            molangVariables.setVector3("variable.direction", {
                x: offsetX + Math.random() - 0.5,
                y: offsetY - Math.random() - 1,
                z: offsetZ + Math.random() - 0.5
            })
            entityDimension.spawnParticle("minecraft:enchanting_table_particle", addVector(entityCenter, "y", 1.5), molangVariables)
        }
    }
})

system.runInterval(() => {
    const blockEntities = world.getEntities({ families: ["block_entity"] })
    for (const entity of blockEntities) {
        if (!entity.loadedData) {
            continue
        }
        const entityHealthComponent = entity.getComponent(EntityComponentTypes.Health)
        if (entityHealthComponent !== undefined) {
            entity.displayHealth ??= entityHealthComponent.currentValue
            const entityHealthValue = entityHealthComponent.currentValue
            entity.displayHealth += (entityHealthValue - entity.displayHealth) / 3
            entity.nameTag = `${Math.ceil((entity.displayHealth - 0.001) * 100) / 100}/${entityHealthComponent.effectiveMax}`
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent?.hasTypeFamily("tick")) {
            entity.handleTick()
        }
        if (!entity.isValid) {
            continue
        }
    }
    const validBlockEntities = blockEntities.filter(entity => {
        if (!entity.isValid) {
            return false
        }
        entity.lifeTime = (entity.lifeTime ?? 0) + 1
        if (!entity.isOnGround) {
            return false
        }
        const entityVelocity = entity.getVelocity()
        if (Math.abs(entityVelocity.x) > 0.1 || Math.abs(entityVelocity.y) > 0.1 || Math.abs(entityVelocity.z) > 0.1) {
            return false
        }
        return true
    })
    const convertChance = 1 + (100000 / Math.max(validBlockEntities.length - 500, 1))
    for (const entity of validBlockEntities) {
        if (((entity.lifeTime ?? 0) < 20 && convertChance >= 20) || (randomInt(1, convertChance) !== 1)) {
            continue
        }
        entity.placeBlockEntity()
    }
})

Block.prototype.getChorusStates = function () {
    const blockLocation = this.location
    const blockIndex = (((blockLocation.x + blockLocation.y + blockLocation.z) % 4) + 4) % 4

    const upSide = ["none", "thick", "thick", "thin"][blockIndex] as ChorusState
    const downSide = ["thick", "thin", "thick", "none"][blockIndex] as ChorusState
    const northSide = ["none", "thick", "thin", "thick"][blockIndex] as ChorusState
    const eastSide = downSide
    const southSide = ["thin", "thick", "none", "thick"][blockIndex] as ChorusState
    const westSide = ["thick", "none", "thick", "thin"][blockIndex] as ChorusState

    const chorusTypes = ["minecraft:chorus_flower", "minecraft:chorus_plant"]

    const aboveBlock = this.aboveSafe()
    const belowBlock = this.belowSafe()
    const northBlock = this.northSafe()
    const eastBlock = this.eastSafe()
    const southBlock = this.southSafe()
    const westBlock = this.westSafe()

    const aboveBlockTypeId = aboveBlock?.typeId
    const belowBlockTypeId = belowBlock?.typeId
    const northBlockTypeId = northBlock?.typeId
    const eastBlockTypeId = eastBlock?.typeId
    const southBlockTypeId = southBlock?.typeId
    const westBlockTypeId = westBlock?.typeId

    if (aboveBlockTypeId === undefined || belowBlockTypeId === undefined || northBlockTypeId === undefined || eastBlockTypeId === undefined || southBlockTypeId === undefined || westBlockTypeId === undefined) {
        return undefined
    }

    return {
        up: chorusTypes.includes(aboveBlockTypeId) ? "connect" : upSide,
        down: chorusTypes.includes(belowBlockTypeId) || belowBlockTypeId === "minecraft:end_stone" ? "connect" : downSide,
        north: chorusTypes.includes(northBlockTypeId) ? "connect" : northSide,
        east: chorusTypes.includes(eastBlockTypeId) ? "connect" : eastSide,
        south: chorusTypes.includes(southBlockTypeId) ? "connect" : southSide,
        west: chorusTypes.includes(westBlockTypeId) ? "connect" : westSide
    }
}

world.beforeEvents.entityHurt.subscribe(event => {
    const hurtEntity = event.hurtEntity
    const damageSource = event.damageSource
    const cause = damageSource.cause
    if (hurtEntity instanceof Player) {
        if ((hurtEntity.climbingEntity || hurtEntity.fallingThroughEntity) && cause === EntityDamageCause.fall) {
            event.cancel = true
            return
        }
    }
    const hurtEntityFamilyComponent = hurtEntity.getComponent(EntityComponentTypes.TypeFamily)
    if (hurtEntityFamilyComponent !== undefined) {
        if (hurtEntityFamilyComponent.hasTypeFamily("invulnerable") && cause !== EntityDamageCause.selfDestruct) {
            event.damage = 0
        }
        if (hurtEntityFamilyComponent.hasTypeFamily("dragon_egg")) {
            if (cause === EntityDamageCause.entityAttack) {
                for (let i = 0; i < 1000; i++) {

                    const dx = Math.floor(Math.random() * 16) - Math.floor(Math.random() * 16)
                    const dy = Math.floor(Math.random() * 8) - Math.floor(Math.random() * 8)
                    const dz = Math.floor(Math.random() * 16) - Math.floor(Math.random() * 16)

                    const blockLocation = addVectors(hurtEntity.location, {
                        x: dx,
                        y: dy,
                        z: dz
                    })
                    const block = hurtEntity.dimension.getBlockSafe(blockLocation)

                    if (block !== undefined && block.isValid && block.isAir) {
                        system.run(() => {
                            const targetLocation = centerVector(blockLocation)
                            const startLocation = centerVector(hurtEntity.location)
                            for (let j = 0; j < 128; j++) {
                                const distance = Math.random()
                                const x = lerp(targetLocation.x, startLocation.x, distance) + (Math.random() - 0.5)
                                const y = lerp(targetLocation.y, startLocation.y, distance) + (Math.random() - 0.5)
                                const z = lerp(targetLocation.z, startLocation.z, distance) + (Math.random() - 0.5)

                                const molangVariables = new MolangVariableMap
                                molangVariables.setVector3("direction", {
                                    x: (Math.random() - 0.5) * 0.2,
                                    y: (Math.random() - 0.5) * 0.2,
                                    z: (Math.random() - 0.5) * 0.2
                                })
                                hurtEntity.dimension.spawnParticle("minecraft:portal_directional", { x, y, z }, molangVariables)
                            }
                            hurtEntity.teleport(centerVector(blockLocation, true))
                        })
                        event.cancel = true
                        return
                    }
                }
            }
            else if (cause === EntityDamageCause.fall) {
                event.damage /= 5
                if (event.damage < 1) {
                    event.cancel = true

                }
            }
        }
    }
})

Block.prototype.getBedColor = function () {
    const item = this.getItemStack()
    const color = item?.localizationKey.split(".")[2]?.replace("silver", "light_gray").replace(/([A-Z])/g, "_$1").toLowerCase()
    return color
}

Entity.prototype.changeEntityTypeId = function (typeId) {
    const newEntity = this.dimension.spawnEntity(typeId, this.location)
    const entityInventory = this.getComponent(EntityComponentTypes.Inventory)?.container
    const newEntityInventory = newEntity.getComponent(EntityComponentTypes.Inventory)?.container
    if (entityInventory !== undefined && newEntityInventory !== undefined) {
        for (let i = 0; i < Math.min(entityInventory.size, newEntityInventory.size); i++) {
            newEntityInventory.setItem(i, entityInventory.getItem(i))
        }
    }

    const entityHealthComponent = this.getComponent(EntityComponentTypes.Health)
    const newEntityHealthComponent = newEntity.getComponent(EntityComponentTypes.Health)
    if (entityHealthComponent !== undefined && newEntityHealthComponent !== undefined) {
        newEntityHealthComponent.setCurrentValue(entityHealthComponent.currentValue)
    }

    const entityColorComponent = this.getComponent(EntityComponentTypes.Color)
    const newEntityColorComponent = newEntity.getComponent(EntityComponentTypes.Color)
    if (entityColorComponent !== undefined && newEntityColorComponent !== undefined) {
        newEntityColorComponent.value = entityColorComponent.value
    }

    const entityMovementComponent = this.getComponent(EntityComponentTypes.Movement)
    const newEntityMovementComponent = newEntity.getComponent(EntityComponentTypes.Movement)
    if (entityMovementComponent !== undefined && newEntityMovementComponent !== undefined) {
        newEntityMovementComponent.setCurrentValue(entityMovementComponent.currentValue)
    }

    const entityEquipmentComponent = this.getComponent(EntityComponentTypes.Equippable)
    const newEntityEquipmentComponent = newEntity.getComponent(EntityComponentTypes.Equippable)
    if (entityEquipmentComponent !== undefined && newEntityEquipmentComponent !== undefined) {
        const equipmentSlotList = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet, EquipmentSlot.Offhand]
        for (const equipmentSlot of equipmentSlotList) {
            newEntityEquipmentComponent.setEquipment(equipmentSlot, entityEquipmentComponent.getEquipment(equipmentSlot))
        }
    }

    const entityTameableComponent = this.getComponent(EntityComponentTypes.Tameable)
    const newEntityTameableComponent = newEntity.getComponent(EntityComponentTypes.Tameable)
    if (entityTameableComponent !== undefined && newEntityTameableComponent !== undefined) {
        if (entityTameableComponent.tamedToPlayer !== undefined) {
            newEntityTameableComponent.tame(entityTameableComponent.tamedToPlayer)
        }
    }

    const entityUnderwaterMovementComponent = this.getComponent(EntityComponentTypes.UnderwaterMovement)
    const newEntityUnderwaterMovementComponent = newEntity.getComponent(EntityComponentTypes.UnderwaterMovement)
    if (entityUnderwaterMovementComponent !== undefined && newEntityUnderwaterMovementComponent !== undefined) {
        newEntityUnderwaterMovementComponent.setCurrentValue(entityUnderwaterMovementComponent.currentValue)
    }

    newEntity.nameTag = this.nameTag

    const entityEffects = this.getEffects()
    for (const effect of entityEffects) {
        newEntity.addEffect(effect.typeId, effect.duration, { amplifier: effect.amplifier, showParticles: false })
    }

    const entityTags = this.getTags()
    for (const tag of entityTags) {
        newEntity.addTag(tag)
    }

    newEntity.clearVelocity()
    newEntity.applyImpulse(this.getVelocity())

    const entityOnFireComponent = this.getComponent(EntityComponentTypes.OnFire)
    if (entityOnFireComponent !== undefined) {
        newEntity.setOnFire(entityOnFireComponent.onFireTicksRemaining / 20, true)
    }

    newEntity.setRotation(this.getRotation())

    const entityDynamicPropertyIds = this.getDynamicPropertyIds()
    for (const entityDynamicPropertyId of entityDynamicPropertyIds) {
        newEntity.setDynamicProperty(entityDynamicPropertyId, this.getDynamicProperty(entityDynamicPropertyId))
    }

    newEntity.loadData()

    this.remove()
    return newEntity
}

Dimension.prototype.extinguishEffect = function (location) {
    this.playSound("random.fizz", location, { volume: 0.5, pitch: randomInt(180, 240) / 100 })

    for (let i = 0; i < 20; i++) {
        const x = location.x + ((Math.random() / 2) * (Math.random() < 0.5 ? 1 : -1))
        const y = location.y + 0.4
        const z = location.z + ((Math.random() / 2) * (Math.random() < 0.5 ? 1 : -1))

        this.spawnParticle("minecraft:basic_smoke_particle", { x, y, z })
    }
}
