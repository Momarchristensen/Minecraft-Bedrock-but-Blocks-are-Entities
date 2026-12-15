import {
    type BlockRaycastHit,
    Direction,
    system,
    type Vector2,
    type Vector3
} from "@minecraft/server"

const {
    floor,
    random,
    sqrt,
    abs,
    max,
    min,
    round,
    sign,
    cos,
    sin,
    PI
} = Math

type Axis = "x" | "y" | "z"
type DirectionName = "north" | "east" | "south" | "west" | "up" | "down"
type HorizontalDirection = "north" | "east" | "south" | "west"
type Vector = Vector2 | Vector3
interface PartialVector { x?: number, y?: number, z?: number }
type AxisInput = string | Axis[]

export function splitByLength(str: string, size: number): string[] {
    const out: string[] = []
    for (let i = 0; i < str.length; i += size) {
        out.push(str.slice(i, i + size))
    }
    return out
}

export function waitTicks(ticks = 1): Promise<void> {
    return new Promise<void>(resolve => {
        system.runTimeout(() => {
            resolve(undefined)
        }, ticks)
    })
}

export function fixWeirdoDirection(directionNumber: number): HorizontalDirection | undefined {
    switch (directionNumber) {
        case 0:
            return "east"
        case 1:
            return "west"
        case 2:
            return "south"
        case 3:
            return "north"
    }
    return undefined
}

export function hideString(str: string): string {
    return str.split("").map(char => `§${char}`).join("")
}

export function revealString(str: string): string {
    return str.replace(/§(.)/g, "$1")
}

function toAxisList(axisList: AxisInput): Axis[] {
    return (typeof axisList === "string" ? axisList.split("") : axisList) as Axis[]
}

export function addVector<T extends object>(vector: T, axisList: AxisInput, value: number): T {
    const axes = toAxisList(axisList)
    const newVector = { ...vector } as Record<Axis, number>
    for (const axis of axes) {
        newVector[axis] += value
    }
    return newVector as T
}

export function randomInt(minValue: number, maxValue: number): number {
    return floor(random() * (maxValue - minValue + 1)) + minValue
}

export function multiplyVector<T extends object>(vector: T, axisList: AxisInput, value: number): T {
    const axes = toAxisList(axisList)
    const newVector = { ...vector } as Record<Axis, number>
    for (const axis of axes) {
        newVector[axis] *= value
    }
    return newVector as T
}

export function formatTypeId(typeId: string): string {
    return formatId(removeIdentifier(typeId))
}

export function formatId(id: string): string {
    return capitalizeEachWord(id.replace(/_/g, " "))
}

export function removeIdentifier(id: string): string {
    return id.includes(":") ? id.split(":").slice(1).join(":") : id
}

export function capitalizeEachWord(string: string): string {
    return string.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ")
}

export function removeFormatting(str: string): string {
    return str.replace(/§./g, "")
}

export function lerp(minValue: number, maxValue: number, t: number): number {
    return minValue + ((maxValue - minValue) * t)
}

export function getRayCastLocation(rayCast: BlockRaycastHit): Vector3 {
    const faceLocation = { ...rayCast.faceLocation }
    const block = rayCast.block
    if (block.isSolid) {
        if (rayCast.face === Direction.South) {
            faceLocation.z = 1 - faceLocation.z
        }
        else if (rayCast.face === Direction.Up) {
            faceLocation.y = 1 - faceLocation.y
        }
        else if (rayCast.face === Direction.East) {
            faceLocation.x = 1 - faceLocation.x
        }
    }
    return addVectors(faceLocation, rayCast.block.location)
}

const directionRotationMap: Record<DirectionName, Vector2> = {
    north: { x: 0, y: -180 },
    east: { x: 0, y: -90 },
    south: { x: 0, y: 0 },
    west: { x: 0, y: 90 },
    up: { x: -90, y: 0 },
    down: { x: 90, y: 0 }
}

export function normalizeAngle(rotation: number): number {
    return ((rotation % 360) + 360) % 360
}

export function getNumberSuffix(number: number): string {
    const j = number % 10
    const k = number % 100
    if (j === 1 && k !== 11) {
        return "st"
    }
    if (j === 2 && k !== 12) {
        return "nd"
    }
    if (j === 3 && k !== 13) {
        return "rd"
    }
    return "th"
}

export function getPlacementColor(number: number): string {
    switch (number) {
        case 1:
            return "§p"
        case 2:
            return "§7"
        case 3:
            return "§n"
        default:
            return "§f"
    }
}

export function directionToRotation(direction: DirectionName): Vector2 {
    return directionRotationMap[direction]
}

const directionVectorMap: Record<DirectionName, Vector3> = {
    north: { x: 0, y: 0, z: -1 },
    east: { x: 1, y: 0, z: 0 },
    south: { x: 0, y: 0, z: 1 },
    west: { x: -1, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
    down: { x: 0, y: -1, z: 0 }
}

export function directionToVector(direction: DirectionName): Vector3 {
    return directionVectorMap[direction]
}

export function faceToDirection(face: Direction): DirectionName | undefined {
    switch (face) {
        case Direction.North:
            return "north"
        case Direction.East:
            return "east"
        case Direction.South:
            return "south"
        case Direction.West:
            return "west"
        case Direction.Up:
            return "up"
        case Direction.Down:
            return "down"
        default:
            return undefined
    }
}

export function addVectors(...vectors: Vector3[]): Vector3
export function addVectors(...vectors: PartialVector[]): PartialVector
export function addVectors(...vectors: PartialVector[]): PartialVector {
    const includeY = vectors.every(vector => vector.y !== undefined)
    return vectors.reduce<PartialVector>((sum, vector) => ({
        x: (sum.x ?? 0) + (vector.x ?? 0),
        z: (sum.z ?? 0) + (vector.z ?? 0),
        ...includeY ? { y: (sum.y ?? 0) + (vector.y ?? 0) } : {}
    }), { x: 0, z: 0, ...includeY ? { y: 0 } : {} })
}

export function subtractVectors(vector1: Vector3, vector2: PartialVector): Vector3 {
    return {
        x: vector1.x - (vector2.x ?? 0),
        y: vector1.y - (vector2.y ?? 0),
        z: vector1.z - (vector2.z ?? 0)
    }
}

export function reverseObject<K extends string, V extends string | number>(obj: Record<K, V>): Record<V, K> {
    const reversed = {} as Record<V, K>
    for (const [key, value] of Object.entries(obj) as Array<[K, V]>) {
        reversed[value] = key
    }
    return reversed
}

export function getVectorsSize(location1: Vector3, location2: Vector3): { width: number, height: number, length: number } {
    const width = abs(location2.x - location1.x) + 1
    const height = abs(location2.y - location1.y) + 1
    const length = abs(location2.z - location1.z) + 1
    return { width, height, length }
}

export function calculateDistance(vector1: Vector3, vector2: Vector3, ignoreY = false): number {
    const dx = vector1.x - vector2.x
    const dz = vector1.z - vector2.z
    const dy = ignoreY ? 0 : vector1.y - vector2.y
    return sqrt((dx * dx) + (dy * dy) + (dz * dz))
}

export function calculateSquareDistance(vector1: Vector3, vector2: Vector3, ignoreY = false): number {
    const dx = abs(vector1.x - vector2.x)
    const dz = abs(vector1.z - vector2.z)
    const dy = ignoreY ? 0 : abs(vector1.y - vector2.y)
    return max(dx, dy, dz)
}

export function angleDifference(angle1: number, angle2: number): number {
    const diff = abs(normalizeAngle(angle1) - normalizeAngle(angle2))
    return diff > 180 ? 360 - diff : diff
}

export function splitStringWithPattern(str: string, pattern: number[]): string[] {
    const segments: string[] = []
    let currentIndex = 0
    let patternIndex = 0
    while (currentIndex < str.length) {
        const segmentLength = pattern[patternIndex]
        if (segmentLength === undefined) {
            break
        }
        segments.push(str.substring(currentIndex, currentIndex + segmentLength))
        currentIndex += segmentLength
        patternIndex = (patternIndex + 1) % pattern.length
    }
    return segments
}

export function faceToAxis(face: Direction): Axis | undefined {
    switch (face) {
        case Direction.North:
        case Direction.South:
            return "z"
        case Direction.East:
        case Direction.West:
            return "x"
        case Direction.Up:
        case Direction.Down:
            return "y"
    }
    return undefined
}

export function directionToAxis(direction: DirectionName): Axis | undefined {
    switch (direction) {
        case "north":
        case "south":
            return "z"
        case "east":
        case "west":
            return "x"
        case "up":
        case "down":
            return "y"
    }
    return undefined
}

export function getRandomItem<T>(list: T[]): T {
    return list[randomInt(0, list.length - 1)] as T
}

export function clamp(value: number, minValue: number, maxValue: number): number {
    return max(minValue, min(value, maxValue))
}

export function floorVector(vector: Vector3): Vector3 {
    return { x: floor(vector.x), y: floor(vector.y), z: floor(vector.z) }
}

export function signVector<T extends Vector>(vector: T): T {
    return {
        x: sign(vector.x),
        y: sign(vector.y),
        ...(vector as PartialVector).z !== undefined && { z: sign((vector as Vector3).z) }
    } as T
}

export function reverseVector<T extends Vector>(vector: T): T {
    return {
        x: -vector.x,
        y: -vector.y,
        ...(vector as PartialVector).z !== undefined && { z: -(vector as Vector3).z }
    } as T
}

export function isArray(value: unknown): value is unknown[] {
    return Array.isArray(value)
}

export function vectorsAreEqual(vector1: Vector3, vector2: Vector3): boolean {
    vector1 = fixVector(vector1, 6)
    vector2 = fixVector(vector2, 6)
    return vector1.x === vector2.x && vector1.y === vector2.y && vector1.z === vector2.z
}

export function fixVector<T extends Vector>(vector: T, decimalPlaces = 0): T {
    const newVector = {
        x: fix(vector.x, decimalPlaces),
        y: fix(vector.y, decimalPlaces),
        ...(vector as PartialVector).z !== undefined && { z: fix((vector as Vector3).z, decimalPlaces) }
    }
    return newVector as T
}

export function fix(number: number, decimalPlaces = 0): number {
    const factor = 10 ** decimalPlaces
    return round(number * factor) / factor
}

export function centerVector(vector: Vector3, floorY = false): Vector3 {
    return { x: floor(vector.x) + 0.5, y: floor(vector.y + 0.01) + (floorY ? 0 : 0.5), z: floor(vector.z) + 0.5 }
}

export function vectorToString(vector: Vector3): string {
    return `${vector.x},${vector.y},${vector.z}`
}

export function formatVector(vector: Vector3): string {
    return `${vector.x}, ${vector.y}, ${vector.z}`
}

export function vectorToFormattedString(vector: Vector3): string {
    return `${vector.x}, ${vector.y}, ${vector.z}`
}

export function stringToVector(string: string): Vector3 {
    const [x = NaN, y = NaN, z = NaN] = string.split(",").map(Number)
    return { x, y, z }
}

export function copy<T>(value: T): T {
    if (typeof value !== "object") {
        return value
    }
    return JSON.parse(JSON.stringify(value))
}

export function minVectors(vector1: Vector3, vector2: Vector3): Vector3 {
    return {
        x: min(vector1.x, vector2.x),
        y: min(vector1.y, vector2.y),
        z: min(vector1.z, vector2.z)
    }
}

export function maxVectors(vector1: Vector3, vector2: Vector3): Vector3 {
    return {
        x: max(vector1.x, vector2.x),
        y: max(vector1.y, vector2.y),
        z: max(vector1.z, vector2.z)
    }
}

export function getVectorsCenter(vector1: Vector3, vector2: Vector3): Vector3 {
    return {
        x: (vector1.x + vector2.x) / 2,
        y: (vector1.y + vector2.y) / 2,
        z: (vector1.z + vector2.z) / 2
    }
}

export function stringToBool(str: string): boolean {
    return str === "true"
}

const reverseDirectionMap: Record<DirectionName, DirectionName> = {
    north: "south",
    east: "west",
    south: "north",
    west: "east",
    up: "down",
    down: "up"
}

export function reverseDirection(direction: DirectionName): DirectionName {
    return reverseDirectionMap[direction]
}

export function rotateDirection(direction: HorizontalDirection, angle: number): HorizontalDirection {
    const directionList: HorizontalDirection[] = ["north", "east", "south", "west"]
    const index = directionList.indexOf(direction)
    const steps = floor(angle / 90) % 4
    const newIndex = (index + steps + 4) % 4
    return directionList[newIndex] as HorizontalDirection
}

export function splitString(str: string, length: number): string[] {
    const result: string[] = []
    for (let i = 0; i < str.length; i += length) {
        result.push(str.slice(i, i + length))
    }
    return result
}

export function isObject(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

export function rotationToDirection(rotation: Vector2): DirectionName {
    const yaw = ((rotation.y % 360) + 360) % 360
    const pitch = ((rotation.x % 360) + 360) % 360

    if (pitch < 315 && pitch > 225) {
        return "up"
    }
    if (pitch > 45 && pitch < 135) {
        return "down"
    }

    if (yaw >= 45 && yaw < 135) {
        return "west"
    }
    if (yaw >= 135 && yaw < 225) {
        return "north"
    }
    if (yaw >= 225 && yaw < 315) {
        return "east"
    }
    return "south"
}

export function rotationToVector(rotation: Vector2): Vector3 {
    const pitchRad = rotation.x * (Math.PI / 180)
    const yawRad = rotation.y * (Math.PI / 180)

    const x = -Math.sin(yawRad) * Math.cos(pitchRad)
    const y = -Math.sin(pitchRad)
    const z = Math.cos(yawRad) * Math.cos(pitchRad)

    return fixVector({ x, y, z }, 6)
}

export function setVector<T extends object>(vector: T, axisList: AxisInput, value: number): T {
    const axes = toAxisList(axisList)
    const newVector = { ...vector } as Record<Axis, number>
    for (const axis of axes) {
        newVector[axis] = value
    }
    return newVector as T
}

export function range(minValue: number, maxValue: number, step = 1): number[] {
    if (step === 0) {
        return []
    }
    const result: number[] = []
    if (step > 0) {
        for (let i = minValue; i <= maxValue; i += step) {
            result.push(i)
        }
    }
    else {
        for (let i = minValue; i >= maxValue; i += step) {
            result.push(i)
        }
    }
    return result
}

export function* waitTicksGen(ticks: number): Generator<void, void, void> {
    const startingTicks = system.currentTick
    while (system.currentTick - startingTicks < ticks) {
        yield
    }
}

export function generateUniqueId(existingIds: number[] = []): number {
    let newId: number
    do {
        newId = randomInt(111111111, 999999999)
    } while (existingIds.includes(newId))
    return newId
}

export function logCallStack(): void {
    const stack = (new Error().stack ?? "").split("\n").slice(1).join("\n")
    console.warn(stack)
}

export function rotateVector<T extends Vector>(vector: T, center: T, axis: Axis | Uppercase<Axis>, angleDeg: number): T {
    const angle = angleDeg * (PI / 180)
    const hasZ = (vector as PartialVector).z !== undefined
    const centerHasZ = (center as PartialVector).z !== undefined

    const x = vector.x - center.x
    const y = vector.y - center.y
    const z = hasZ ? (vector as Vector3).z - ((center as PartialVector).z ?? 0) : 0

    let xNew = x, yNew = y, zNew = z

    switch (axis.toLowerCase()) {
        case "x":
            yNew = (y * cos(angle)) - (z * sin(angle))
            zNew = (y * sin(angle)) + (z * cos(angle))
            break
        case "y":
            xNew = (x * cos(angle)) + (z * sin(angle))
            zNew = (-x * sin(angle)) + (z * cos(angle))
            break
        case "z":
            xNew = (x * cos(angle)) - (y * sin(angle))
            yNew = (x * sin(angle)) + (y * cos(angle))
            break
    }

    const result: PartialVector = { x: xNew + center.x, y: yNew + center.y }

    if (hasZ && centerHasZ) {
        result.z = zNew + (center as Vector3).z
    }

    return result as T
}

const directionNames: readonly string[] = ["north", "east", "south", "west", "up", "down"]

export function isDirectionName(value: unknown): value is DirectionName {
    return typeof value === "string" && directionNames.includes(value)
}

export function radiansToDegrees(radians: number): number {
    return radians * (180 / Math.PI)
}

export function degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
}

export type { Axis, DirectionName, HorizontalDirection }
