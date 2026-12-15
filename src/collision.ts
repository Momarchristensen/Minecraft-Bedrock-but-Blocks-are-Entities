import { Entity } from "@minecraft/server"

import { calculateSquareDistance } from "./utils"

declare module "@minecraft/server" {
    interface Entity {
        touchingEntity(target: Entity): boolean
        isSameBlock(target: Entity): boolean
        touchingSameBlock(target: Entity): boolean
        touchingEntities(targetList: Entity[]): boolean
    }
}

Entity.prototype.isSameBlock = function (target) {
    return calculateSquareDistance(this.location, target.getCenter()) <= 0.5
}

Entity.prototype.touchingSameBlock = function (target) {
    const entityHitBox = this.getAABB()
    const targetHitBox = {
        extent: { x: 0.5, y: 0.5, z: 0.5 },
        center: target.getCenter()
    }
    const dx = Math.abs(entityHitBox.center.x - targetHitBox.center.x)
    const dy = Math.abs(entityHitBox.center.y - targetHitBox.center.y)
    const dz = Math.abs(entityHitBox.center.z - targetHitBox.center.z)

    const sumExtentsX = entityHitBox.extent.x + targetHitBox.extent.x
    const sumExtentsY = entityHitBox.extent.y + targetHitBox.extent.y
    const sumExtentsZ = entityHitBox.extent.z + targetHitBox.extent.z

    return dx < sumExtentsX && dy < sumExtentsY && dz < sumExtentsZ
}

Entity.prototype.touchingEntities = function (targetList) {
    for (const target of targetList) {
        if (this.touchingEntity(target)) {
            return true
        }
    }
    return false
}

Entity.prototype.touchingEntity = function (target) {
    const entityHitBox = this.getAABB()
    const targetHitBox = target.getAABB()

    const dx = Math.abs(entityHitBox.center.x - targetHitBox.center.x)
    const dy = Math.abs(entityHitBox.center.y - targetHitBox.center.y)
    const dz = Math.abs(entityHitBox.center.z - targetHitBox.center.z)

    const sumExtentsX = entityHitBox.extent.x + targetHitBox.extent.x
    const sumExtentsY = entityHitBox.extent.y + targetHitBox.extent.y
    const sumExtentsZ = entityHitBox.extent.z + targetHitBox.extent.z

    return dx < sumExtentsX && dy < sumExtentsY && dz < sumExtentsZ
}
