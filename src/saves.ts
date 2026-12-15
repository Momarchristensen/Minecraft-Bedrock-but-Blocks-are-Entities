import {
    Entity,
    type Vector3,
    world
} from "@minecraft/server"

export interface EntitySaveData {
    tilt?: {
        state: "none" | "unstable" | "partial_tilt" | "full_tilt"
        timer: number
    }
    wasFalling?: boolean
    cookingTimes?: [number, number, number, number]
    particleCoolDown?: number
    entityLinkId?: string
    isOnFire?: boolean
    lastLocation?: Vector3
}

declare module "@minecraft/server" {
    interface Entity {
        saveData<K extends keyof EntitySaveData>(property: K): void
        loadData(): void
        loadedData?: boolean
        readonly savedData: EntitySaveData
    }
}

Entity.prototype.saveData = function (property) {
    const value = this.savedData[property]
    this.savedData[property] = value
    this.setDynamicProperty(property, JSON.stringify(value))
}

Entity.prototype.loadData = function () {
    if (!this.isValid) {
        return
    }
    for (const id of this.getDynamicPropertyIds()) {
        const property = this.getDynamicProperty(id)
        if (typeof property === "string") {
            this.savedData[id as keyof EntitySaveData] = JSON.parse(property)
        }
    }
    this.loadedData = true
}

world.afterEvents.worldLoad.subscribe(() => {
    const entities = world.getEntities()
    for (const entity of entities) {
        entity.loadData()
    }
})

world.afterEvents.entityLoad.subscribe(event => {
    const entity = event.entity
    if (!entity.isValid) {
        return
    }
    entity.loadData()
})

const savedDataStore = new WeakMap<Entity, EntitySaveData>()

Object.defineProperty(Entity.prototype, "savedData", {
    configurable: true,
    get(this: Entity): EntitySaveData {
        let data = savedDataStore.get(this)
        if (data === undefined) {
            data = {}
            savedDataStore.set(this, data)
        }
        return data
    }
})