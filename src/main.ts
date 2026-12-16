import {
    DimensionTypes,
    Entity,
    EntityComponentTypes,
    GameMode,
    Player,
    system,
    World,
    world
} from "@minecraft/server"

import {
    addVector,
    rotateVector,
    vectorsAreEqual
} from "./utils"

import "./commands"

import "./saves"

import "./block_entities"

import "./contact_entities"

import "./safe"

import "./item_display"

import "./door"

import "./climable_entities"

import "./items"

import "./collision"

import "./tests"

system.beforeEvents.watchdogTerminate.subscribe(event => {
    event.cancel = true
    world.sendMessage(`§cWatch dog tried to terminate: ${event.terminateReason}`)
})

declare module "@minecraft/server" {
    interface Entity {
        getCenter(): Vector3
        isSurvivalGameMode(): boolean
        getGameMode(): GameMode
        isMoving(ignoreY?: boolean): boolean
        getMovementSpeed(ignoreY?: boolean): number
        damage?: {
            readonly amount: number
            readonly options: EntityApplyDamageOptions
        }
    }

    interface World {
        getEntities(options?: EntityQueryOptions | undefined): Entity[]
    }

    interface Player {
        getMovementVector(): Vector2
    }
}

Entity.prototype.getCenter = function () {
    return addVector(this.location, "y", 0.5)
}

world.beforeEvents.playerBreakBlock.subscribe(event => {
    const player = event.player
    if (player.isSurvivalGameMode()) {
        event.cancel = true
    }
})

Entity.prototype.isSurvivalGameMode = function () {
    const gameMode = this.getGameMode()
    return gameMode === GameMode.Survival || gameMode === GameMode.Adventure
}

World.prototype.getEntities = function (options) {
    return DimensionTypes.getAll().flatMap(dimensionType => this.getDimension(dimensionType.typeId).getEntities(options))
}

Entity.prototype.getGameMode = function () {
    return GameMode.Survival
}

Entity.prototype.isMoving = function (ignoreY) {
    return this.getMovementSpeed(ignoreY) > 0.005
}

Entity.prototype.getMovementSpeed = function (ignoreY = false) {
    const { x, y, z } = this.getVelocity()
    if (ignoreY) {
        return Math.sqrt((x * x) + (z * z))
    }
    return Math.sqrt((x * x) + (y * y) + (z * z))
}

system.runInterval(() => {
    const entities = world.getEntities()
    for (const entity of entities) {
        if (!entity.isValid || !entity.loadedData) {
            continue
        }
        if (entity.damage !== undefined) {
            entity.applyDamage(entity.damage.amount, entity.damage.options)
            delete entity.damage
        }

        if (entity.hasComponent(EntityComponentTypes.Projectile)) {
            entity.savedData.isOnFire = entity.hasComponent(EntityComponentTypes.OnFire)
            entity.saveData("isOnFire")
        }
        const entityFamilyComponent = entity.getComponent(EntityComponentTypes.TypeFamily)
        if (entityFamilyComponent !== undefined) {
            if (entityFamilyComponent.hasTypeFamily("immovable")) {
                const entityVelocity = entity.getVelocity()
                if (!vectorsAreEqual(entityVelocity, { x: 0, y: 0, z: 0 })) {
                    if (entity.savedData.lastLocation !== undefined) {
                        try {
                            entity.teleport(entity.savedData.lastLocation)
                        }
                        catch { }
                    }
                    entity.clearVelocity()
                }
                entity.savedData.lastLocation = entity.location
                entity.saveData("lastLocation")
            }
        }
    }

    const gameRules = world.gameRules
    gameRules.projectilesCanBreakBlocks = false
})

Player.prototype.getMovementVector = function () {
    const playerRotation = this.getRotation()
    const playerInputInfo = this.inputInfo
    return rotateVector(playerInputInfo.getMovementVector(), { x: 0, y: 0 }, "z", playerRotation.y)
}

//Fix hurt condition so it matches fire immune

//make coral fan model more accurate

//random_offset_y

//make cocoa texture more accurate

//ladder/vine climbing sounds

//make biome colors

//fix sugar cane color

//fix cobweb horizontal speed

//fix animation speed

//make soul sand slow you down

//fix sea pickle model

//update stair states

//do later: fence, iron/copper bars, glass pane, fire

//campfire lava particle

//friction

//brewing stand visual potions
