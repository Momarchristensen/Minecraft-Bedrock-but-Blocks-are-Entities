import {
    Block,
    BlockPermutation,
    world
} from "@minecraft/server"

import {
    directionToVector,
    reverseDirection
} from "./utils"

declare module "@minecraft/server" {
    interface Block {
        isDoor(): boolean
    }
    interface BlockPermutation {
        isDoor(): boolean
    }
}

world.afterEvents.playerPlaceBlock.subscribe(event => {
    const block = event.block
    const blockPermutation = block.permutation
    if (blockPermutation.isDoor()) {
        const doorDirection = blockPermutation.getState("minecraft:cardinal_direction")
        const doorBlocks = [block, blockPermutation.getState("upper_block_bit") as boolean | undefined ? block.below() : block.above()]
        let reversedDoor = false
        for (const doorBlock of doorBlocks) {
            if (doorBlock?.offset(directionToVector(reverseDirection(doorDirection)))?.isDoor()) {
                reversedDoor = true
                break
            }
            if (doorBlock?.offset(directionToVector(doorDirection))?.isSolid) {
                reversedDoor = true
                break
            }
        }
        if (reversedDoor) {
            block.setPermutation(blockPermutation.withState("door_hinge_bit", true))
        }
    }
})

Block.prototype.isDoor = function () {
    return this.permutation.isDoor()
}

BlockPermutation.prototype.isDoor = function () {
    return this.type.id.includes("_door")
}
