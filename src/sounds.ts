import {
    BlockPermutation,
    Dimension,
    World,
    world
} from "@minecraft/server"

import { randomInt } from "./utils"

import {
    blockSounds,
    type SoundEntry,
    type SoundEventType
} from "./variables"

declare module "@minecraft/server" {
    interface Dimension {
        playBlockSound(blockId: string, eventType: SoundEventType, location: Vector3): void
    }

    interface BlockPermutation {
        getSoundEvent(eventType: SoundEventType): SoundEntry | undefined
    }

    interface World {
        getBlockSound(blockId: string, eventType: SoundEventType): SoundEntry | undefined
    }
}

BlockPermutation.prototype.getSoundEvent = function (eventType) {
    return world.getBlockSound(this.type.id, eventType)
}

World.prototype.getBlockSound = function (typeId, eventType) {
    return blockSounds[typeId]?.[eventType]
}

Dimension.prototype.playBlockSound = function (blockId, eventType, location) {
    const blockSound = world.getBlockSound(blockId, eventType)
    if (blockSound === undefined) {
        console.warn(`Unknown block sound: ${blockId}`)
        return
    }
    if (typeof blockSound === "string") {
        this.playSound(blockSound, location)
        return
    }
    let volume = 1
    let pitch = 1
    if (blockSound.volume !== undefined) {
        volume = blockSound.volume
    }
    if (blockSound.pitch !== undefined) {
        if (typeof blockSound.pitch === "number") {
            pitch = blockSound.pitch
        }
        else {
            pitch = randomInt(blockSound.pitch[0] * 100, blockSound.pitch[1] * 100) / 100
        }
    }
    this.playSound(blockSound.sound, location, { volume, pitch })
}
