import {
    ButtonState,
    DimensionTypes,
    type Entity,
    EntityComponentTypes,
    InputButton,
    system,
    world
} from "@minecraft/server"

import { signVector } from "./utils"

declare module "@minecraft/server" {
    interface Player {
        climbingEntity: boolean
    }
}

system.runInterval(() => {
    const entities = world.getEntities()
    const climbableEntities: Record<string, Entity[]> = Object.fromEntries(DimensionTypes.getAll().map(dimensionType => [dimensionType.typeId, []]))
    for (const entity of entities) {
        if (!entity.isValid) {
            continue
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent === undefined) {
            continue
        }
        if (entityFamilyComponent.hasTypeFamily("climbable") || entityFamilyComponent.hasTypeFamily("climbable_scaffold")) {
            climbableEntities[entity.dimension.id]?.push(entity)
        }
    }

    const players = world.getAllPlayers()
    for (const player of players) {
        const playerInputInfo = player.inputInfo
        const playerDimension = player.dimension
        const playerSignedMovementVector = signVector(player.getMovementVector())
        const playerSignedVelocity = signVector(player.getVelocity())

        const touchingClimbableEntity = climbableEntities[playerDimension.id]?.find(entity => {
            const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
            if (entityFamilyComponent?.hasTypeFamily("climbable_scaffold")) {
                return player.touchingEntity(entity)
            }
            return player.isSameBlock(entity)
        })

        player.climbingEntity = !player.isClimbing && !player.isFlying && touchingClimbableEntity !== undefined //make work for all entities
        if (player.climbingEntity) {
            const scaffoldEntity = touchingClimbableEntity?.getComponent(EntityComponentTypes.TypeFamily)?.hasTypeFamily("climbable_scaffold")
            if ((playerInputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed) || (((playerSignedMovementVector.x !== 0 && playerSignedVelocity.x === 0) || (playerSignedMovementVector.y !== 0 && playerSignedVelocity.z === 0)) && !scaffoldEntity)) {
                player.applyKnockback({ x: 0, z: 0 }, 0.2)
            }
            else if (!player.isOnGround) {
                let holdVelocity = playerInputInfo.getButtonState(InputButton.Sneak) === ButtonState.Pressed
                if (scaffoldEntity) {
                    holdVelocity = !holdVelocity
                }
                if (holdVelocity) {
                    player.applyKnockback({ x: 0, z: 0 }, 0.0)
                }
                else {
                    player.applyKnockback({ x: 0, z: 0 }, -0.1)
                }
                player.triggerEvent("gravity_disabled")
            }
        }
        else {
            player.triggerEvent("gravity_enabled")
        }
    }
})
