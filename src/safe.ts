import {
    Block,
    Dimension
} from "@minecraft/server"

declare module "@minecraft/server" {
    interface Block {
        aboveSafe(steps?: number | undefined): Block | undefined
        belowSafe(steps?: number | undefined): Block | undefined
        northSafe(steps?: number | undefined): Block | undefined
        eastSafe(steps?: number | undefined): Block | undefined
        southSafe(steps?: number | undefined): Block | undefined
        westSafe(steps?: number | undefined): Block | undefined
    }

    interface Dimension {
        getBlockSafe(location: Vector3): Block | undefined
        spawnParticleSafe(effectName: string, location: Vector3, molangVariables?: MolangVariableMap): void
    }
}

function registerSafeMethod<T extends object, K extends keyof T>(
    prototype: T,
    methodName: K,
    safeMethodName: string = `${String(methodName)}Safe`
): void {
    prototype[safeMethodName as K] = function (this: T, ...args: unknown[]) {
        try {
            return (this[methodName] as Function).apply(this, args)
        }
        catch {
            return undefined
        }
    } as T[K]
}

registerSafeMethod(Block.prototype, "above")
registerSafeMethod(Block.prototype, "below")
registerSafeMethod(Block.prototype, "north")
registerSafeMethod(Block.prototype, "east")
registerSafeMethod(Block.prototype, "south")
registerSafeMethod(Block.prototype, "west")

registerSafeMethod(Dimension.prototype, "getBlock")
registerSafeMethod(Dimension.prototype, "spawnParticle")
