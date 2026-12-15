import {
    EntityComponentTypes,
    system,
    world
} from "@minecraft/server"

system.runInterval(() => {
    const entities = world.getEntities()
    for (const entity of entities) {
        if (!entity.loadedData || !entity.loadedData) {
            continue
        }
        if (entity.typeId === "be:item_display") {
            if (entity.savedData.entityLinkId === undefined) {
                entity.remove()
                continue
            }
            const connectedEntity = world.getEntity(entity.savedData.entityLinkId)
            if (connectedEntity === undefined || connectedEntity.isDead) {
                entity.remove()
                continue
            }
            const connectedEntityFamilyComponent = connectedEntity.getComponent(EntityComponentTypes.TypeFamily)
            if (connectedEntityFamilyComponent !== undefined && (connectedEntityFamilyComponent.hasTypeFamily("campfire") || connectedEntityFamilyComponent.hasTypeFamily("soul_campfire"))) {
                connectedEntity.getComponent(EntityComponentTypes.Rideable)?.addRider(entity)
            }
        }
    }
})
