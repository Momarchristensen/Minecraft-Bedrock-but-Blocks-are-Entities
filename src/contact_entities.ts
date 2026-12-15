import {
    DimensionTypes,
    type Entity,
    EntityComponentTypes,
    EntityDamageCause,
    Player,
    system,
    world
} from "@minecraft/server"

declare module "@minecraft/server" {
    interface Entity {
        fallingThroughEntity: boolean
    }
}

system.runInterval(() => {
    const entities = world.getEntities()
    const touchEntities: Record<string, Entity[]> = Object.fromEntries(DimensionTypes.getAll().map(dimensionType => [dimensionType.typeId, []]))
    for (const entity of entities) {
        if (!entity.isValid) {
            continue
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent === undefined) {
            continue
        }
        const touchingFamilyList = ["magma", "cactus", "sweet_berry_bush", "web", "campfire", "soul_campfire"]
        if (touchingFamilyList.some(family => entityFamilyComponent.hasTypeFamily(family)) || entityFamilyComponent.getTypeFamilies().some(family => family.startsWith("effect:"))) {
            touchEntities[entity.dimension.id]?.push(entity)
        }
    }
    for (const entity of entities) {
        if (!entity.isValid || !entity.loadedData) {
            continue
        }
        entity.fallingThroughEntity = false
        const entityDimension = entity.dimension

        if (touchEntities[entityDimension.id] !== undefined) {
            const touchingEntities = touchEntities[entityDimension.id]?.filter(testEntity => {
                if (testEntity === entity) {
                    return false
                }
                return true
            })
            if (touchingEntities !== undefined) {
                for (const touchingEntity of touchingEntities) {
                    const touchingEntityFamilyComponent = touchingEntity.getComponent(EntityComponentTypes.TypeFamily)
                    const touchingEntityFamilies = touchingEntityFamilyComponent?.getTypeFamilies() ?? []
                    for (const family of touchingEntityFamilies) {
                        if (family === "cactus") {
                            if (!entity.isSameBlock(touchingEntity)) {
                                continue
                            }
                            entity.applyDamage(1, { cause: EntityDamageCause.contact })
                        }
                        else if (family === "sweet_berry_bush") {
                            if (!entity.touchingSameBlock(touchingEntity)) {
                                continue
                            }
                            const growth = touchingEntity.getProperty("property:growth") as number | undefined
                            if (growth === undefined) {
                                continue
                            }
                            if (entity.isMoving(true) && growth > 0) {
                                entity.applyDamage(1, { cause: EntityDamageCause.contact })
                            }
                            entity.clearVelocity()
                            if (!entity.isOnGround && !entity.isClimbing && entity instanceof Player && !entity.isFlying) {
                                entity.applyKnockback({ x: 0, z: 0 }, -0.05879974365234375)
                            }
                            entity.fallingThroughEntity = true
                        }
                        else if (family === "web") {
                            if (!entity.touchingSameBlock(touchingEntity)) {
                                continue
                            }
                            entity.clearVelocity()
                            if (!entity.isOnGround && !entity.isClimbing && entity instanceof Player && !entity.isFlying) {
                                entity.applyKnockback({ x: 0, z: 0 }, -0.0039215087890625)
                            }
                            entity.fallingThroughEntity = true
                        }
                        if (entity.typeId === "minecraft:item") {
                            continue
                        }
                        if (family === "magma") {
                            const entityStandingOnBlock = entity.getBlockStandingOn() !== undefined
                            if (entity.isSneaking || !(entityStandingOnBlock ? entity.isSameBlock(touchingEntity) : entity.touchingEntity(touchingEntity))) {
                                continue
                            }
                            entity.applyDamage(1, { cause: EntityDamageCause.magma })
                        }
                        else if (family.startsWith("effect:")) {
                            if (!entity.touchingSameBlock(touchingEntity)) {
                                continue
                            }
                            const [effectId, amplifierStr, durationStr] = family.slice(7).split(",")
                            if (effectId === undefined) {
                                continue
                            }
                            const amplifier = Number(amplifierStr)
                            const duration = Number(durationStr) * 20
                            entity.addEffect(effectId, duration, { amplifier })
                        }
                        else if (family === "campfire" || family === "soul_campfire") {
                            if (touchingEntity.getProperty("property:extinguished") as boolean | undefined) {
                                if (touchingEntity.hasComponent(EntityComponentTypes.OnFire)) {
                                    touchingEntity.setProperty("property:extinguished", false)
                                }
                            }
                            else if (entity.touchingSameBlock(touchingEntity)) {
                                entity.applyDamage(family === "soul_campfire" ? 2 : 1, { cause: EntityDamageCause.fire })
                            }
                        }
                    }
                }
            }
        }
    }
})
