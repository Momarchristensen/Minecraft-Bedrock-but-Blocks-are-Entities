import {
    BlockComponentTypes,
    BlockTypes,
    CommandPermissionLevel,
    CustomCommandParamType,
    CustomCommandStatus,
    EntityComponentTypes,
    EntityTypes,
    system
} from "@minecraft/server"

import {
    centerVector,
    formatVector,
    removeIdentifier
} from "./utils"

system.beforeEvents.startup.subscribe(event => {
    const customCommandRegistry = event.customCommandRegistry

    customCommandRegistry.registerCommand({
        name: "be:block",
        description: "Set the block at your current position",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ name: "be:block_id", type: CustomCommandParamType.String }]
    }, (source, blockId: string) => {
        if (!blockId.includes(":")) {
            blockId = `minecraft:${blockId}`
        }

        const entity = source.sourceEntity
        if (entity === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to set block: Command source must be an entity."
            }
        }

        system.run(() => {
            entity.dimension.setBlockType(entity.location, blockId)
        })

        return {
            status: CustomCommandStatus.Success,
            message: `Set block at ${formatVector(centerVector(entity.location, true))} to '${blockId}'.`
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:list_inv",
        description: "Lists all items in an entity's inventory",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
    }, source => {
        const entity = source.sourceEntity

        if (entity === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to list inventory: Command source must be an entity."
            }
        }

        const entityInventory = entity.getComponent(EntityComponentTypes.Inventory)?.container

        if (entityInventory === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: `Unable to list inventory: Entity '${entity.typeId}' does not have an inventory.`
            }
        }

        const itemIdList = []

        for (let i = 0; i < entityInventory.size; i++) {
            const item = entityInventory.getItem(i)

            if (item === undefined) {
                continue
            }

            itemIdList.push(item.typeId)
        }

        console.warn(JSON.stringify(itemIdList, null, 2))

        return {
            status: CustomCommandStatus.Success,
            message: `Listed ${itemIdList.length} occupied inventory slots out of ${entityInventory.size}. Item IDs have been printed to the console.`
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:waila",
        description: "Displays information about the block you are looking at",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
    }, source => {
        const entity = source.sourceEntity

        if (entity === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to inspect block: Command source must be an entity."
            }
        }

        const block = entity.getBlockFromViewDirection()?.block

        if (block === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to inspect block: You are not looking at a block."
            }
        }

        const allStates = block.permutation.getAllStates()
        const itemLocalizationKey = block.getItemStack()?.localizationKey

        console.warn(
            block.typeId,
            JSON.stringify(allStates, null, 2),
            block.localizationKey,
            itemLocalizationKey
        )

        return {
            status: CustomCommandStatus.Success,
            message: `Block information for '${block.typeId}' has been printed to the console.`
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:block_entity",
        description: "Spawns a block entity at the specified location",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
    }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension

        if (dimension === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to spawn block entity: Could not determine the source dimension."
            }
        }

        const block = dimension.getBlockSafe(location)

        if (block === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: `Unable to spawn block entity: No valid block exists at ${formatVector(centerVector(location, true))}.`
            }
        }

        system.run(() => {
            block.spawnBlockEntity()
        })

        return {
            status: CustomCommandStatus.Success,
            message: `Successfully spawned a block entity at ${formatVector(centerVector(location, true))} (${block.typeId}).`
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:components",
        description: "Lists the components of a block and its corresponding item",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
    }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension

        if (dimension === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to retrieve components: Could not determine the source dimension."
            }
        }

        const block = dimension.getBlockSafe(location)

        if (block === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: `Unable to retrieve components: No valid block exists at ${formatVector(centerVector(location, true))}.`
            }
        }

        const item = block.getItemStack(1, true)

        if (item === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: `Unable to retrieve components: Block '${block.typeId}' does not have a corresponding item.`
            }
        }

        const blockComponents = block.getComponents().map(component => component.typeId)
        const itemComponents = item.getComponents().map(component => component.typeId)

        return {
            status: CustomCommandStatus.Success,
            message: [
                `Components for '${block.typeId}' at ${formatVector(centerVector(location, true))}:`,
                `Block Components (${blockComponents.length}): ${blockComponents.length > 0 ? blockComponents.join(", ") : "None"}`,
                `Item Components (${itemComponents.length}): ${itemComponents.length > 0 ? itemComponents.join(", ") : "None"}`
            ].join("\n")
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:inventory_size",
        description: "Displays the inventory size of a block",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }]
    }, (source, location) => {
        const dimension = (source.sourceEntity ?? source.sourceBlock)?.dimension

        if (dimension === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: "Unable to inspect inventory: Could not determine the source dimension."
            }
        }

        const block = dimension.getBlockSafe(location)

        if (block === undefined) {
            return {
                status: CustomCommandStatus.Failure,
                message: `Unable to inspect inventory: No valid block exists at ${formatVector(centerVector(location, true))}.`
            }
        }

        const blockInventory = block.getComponent(BlockComponentTypes.Inventory)?.container

        return {
            status: CustomCommandStatus.Success,
            message: blockInventory !== undefined
                ? `Block '${block.typeId}' at ${formatVector(centerVector(location, true))} has an inventory with ${blockInventory.size} slots.`
                : `Block '${block.typeId}' at ${formatVector(centerVector(location, true))} does not have an inventory.`
        }
    })

    customCommandRegistry.registerCommand({
        name: "be:remove",
        description: "Removes the selected entities",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ name: "be:entities", type: CustomCommandParamType.EntitySelector }]
    }, (_, entities) => {
        system.run(() => {
            for (const entity of entities) {
                try {
                    entity.remove()
                }
                catch { }
            }
        })

        return {
            status: CustomCommandStatus.Success,
            message: `Successfully removed ${entities.length} ${entities.length === 1 ? "entity" : "entities"}.`
        }
    })

    const ignoredBlockIds = new Set([
        "minecraft:air",
        "minecraft:tnt"
    ])

    customCommandRegistry.registerCommand({
        name: "be:missing_entity",
        description: "Gets the first block id that does not have a block entity",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
    }, () => {
        const missingBlockIds = BlockTypes.getAll()
            .map(blockType => blockType.id)
            .filter(blockId => {
                if (ignoredBlockIds.has(blockId) || blockId.includes("copper_golem_statue")) {
                    return false
                }
                return EntityTypes.get(`be:${removeIdentifier(blockId)}`) === undefined
            })
            .sort()

        if (missingBlockIds.length === 0) {
            return {
                status: CustomCommandStatus.Success,
                message: "Every block has a block entity."
            }
        }

        console.warn(JSON.stringify(missingBlockIds, null, 2))

        return {
            status: CustomCommandStatus.Success,
            message: `First block without a block entity: '${missingBlockIds[0]}' (${missingBlockIds.length} missing in total, full list printed to the console).`
        }
    })
})
