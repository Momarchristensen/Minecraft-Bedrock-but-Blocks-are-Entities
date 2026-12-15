// src/utils.ts
import {
  Direction,
  system
} from "@minecraft/server";
var {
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
} = Math;
function splitByLength(str, size) {
  const out = [];
  for (let i = 0; i < str.length; i += size) {
    out.push(str.slice(i, i + size));
  }
  return out;
}
function waitTicks(ticks = 1) {
  return new Promise((resolve) => {
    system.runTimeout(() => {
      resolve(void 0);
    }, ticks);
  });
}
function fixWeirdoDirection(directionNumber) {
  switch (directionNumber) {
    case 0:
      return "east";
    case 1:
      return "west";
    case 2:
      return "south";
    case 3:
      return "north";
  }
  return void 0;
}
function hideString(str) {
  return str.split("").map((char) => `\xA7${char}`).join("");
}
function revealString(str) {
  return str.replace(/§(.)/g, "$1");
}
function toAxisList(axisList) {
  return typeof axisList === "string" ? axisList.split("") : axisList;
}
function addVector(vector, axisList, value) {
  const axes = toAxisList(axisList);
  const newVector = { ...vector };
  for (const axis of axes) {
    newVector[axis] += value;
  }
  return newVector;
}
function randomInt(minValue, maxValue) {
  return floor(random() * (maxValue - minValue + 1)) + minValue;
}
function multiplyVector(vector, axisList, value) {
  const axes = toAxisList(axisList);
  const newVector = { ...vector };
  for (const axis of axes) {
    newVector[axis] *= value;
  }
  return newVector;
}
function formatTypeId(typeId) {
  return formatId(removeIdentifier(typeId));
}
function formatId(id) {
  return capitalizeEachWord(id.replace(/_/g, " "));
}
function removeIdentifier(id) {
  return id.includes(":") ? id.split(":").slice(1).join(":") : id;
}
function capitalizeEachWord(string) {
  return string.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
}
function removeFormatting(str) {
  return str.replace(/§./g, "");
}
function lerp(minValue, maxValue, t) {
  return minValue + (maxValue - minValue) * t;
}
function getRayCastLocation(rayCast) {
  const faceLocation = { ...rayCast.faceLocation };
  const block = rayCast.block;
  if (block.isSolid) {
    if (rayCast.face === Direction.South) {
      faceLocation.z = 1 - faceLocation.z;
    } else if (rayCast.face === Direction.Up) {
      faceLocation.y = 1 - faceLocation.y;
    } else if (rayCast.face === Direction.East) {
      faceLocation.x = 1 - faceLocation.x;
    }
  }
  return addVectors(faceLocation, rayCast.block.location);
}
var directionRotationMap = {
  north: { x: 0, y: -180 },
  east: { x: 0, y: -90 },
  south: { x: 0, y: 0 },
  west: { x: 0, y: 90 },
  up: { x: -90, y: 0 },
  down: { x: 90, y: 0 }
};
function normalizeAngle(rotation) {
  return (rotation % 360 + 360) % 360;
}
function getNumberSuffix(number) {
  const j = number % 10;
  const k = number % 100;
  if (j === 1 && k !== 11) {
    return "st";
  }
  if (j === 2 && k !== 12) {
    return "nd";
  }
  if (j === 3 && k !== 13) {
    return "rd";
  }
  return "th";
}
function getPlacementColor(number) {
  switch (number) {
    case 1:
      return "\xA7p";
    case 2:
      return "\xA77";
    case 3:
      return "\xA7n";
    default:
      return "\xA7f";
  }
}
function directionToRotation(direction) {
  return directionRotationMap[direction];
}
var directionVectorMap = {
  north: { x: 0, y: 0, z: -1 },
  east: { x: 1, y: 0, z: 0 },
  south: { x: 0, y: 0, z: 1 },
  west: { x: -1, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  down: { x: 0, y: -1, z: 0 }
};
function directionToVector(direction) {
  return directionVectorMap[direction];
}
function faceToDirection(face) {
  switch (face) {
    case Direction.North:
      return "north";
    case Direction.East:
      return "east";
    case Direction.South:
      return "south";
    case Direction.West:
      return "west";
    case Direction.Up:
      return "up";
    case Direction.Down:
      return "down";
    default:
      return void 0;
  }
}
function addVectors(...vectors) {
  const includeY = vectors.every((vector) => vector.y !== void 0);
  return vectors.reduce((sum, vector) => ({
    x: (sum.x ?? 0) + (vector.x ?? 0),
    z: (sum.z ?? 0) + (vector.z ?? 0),
    ...includeY ? { y: (sum.y ?? 0) + (vector.y ?? 0) } : {}
  }), { x: 0, z: 0, ...includeY ? { y: 0 } : {} });
}
function subtractVectors(vector1, vector2) {
  return {
    x: vector1.x - (vector2.x ?? 0),
    y: vector1.y - (vector2.y ?? 0),
    z: vector1.z - (vector2.z ?? 0)
  };
}
function reverseObject(obj) {
  const reversed = {};
  for (const [key, value] of Object.entries(obj)) {
    reversed[value] = key;
  }
  return reversed;
}
function getVectorsSize(location1, location2) {
  const width = abs(location2.x - location1.x) + 1;
  const height = abs(location2.y - location1.y) + 1;
  const length = abs(location2.z - location1.z) + 1;
  return { width, height, length };
}
function calculateDistance(vector1, vector2, ignoreY = false) {
  const dx = vector1.x - vector2.x;
  const dz = vector1.z - vector2.z;
  const dy = ignoreY ? 0 : vector1.y - vector2.y;
  return sqrt(dx * dx + dy * dy + dz * dz);
}
function calculateSquareDistance(vector1, vector2, ignoreY = false) {
  const dx = abs(vector1.x - vector2.x);
  const dz = abs(vector1.z - vector2.z);
  const dy = ignoreY ? 0 : abs(vector1.y - vector2.y);
  return max(dx, dy, dz);
}
function angleDifference(angle1, angle2) {
  const diff = abs(normalizeAngle(angle1) - normalizeAngle(angle2));
  return diff > 180 ? 360 - diff : diff;
}
function splitStringWithPattern(str, pattern) {
  const segments = [];
  let currentIndex = 0;
  let patternIndex = 0;
  while (currentIndex < str.length) {
    const segmentLength = pattern[patternIndex];
    if (segmentLength === void 0) {
      break;
    }
    segments.push(str.substring(currentIndex, currentIndex + segmentLength));
    currentIndex += segmentLength;
    patternIndex = (patternIndex + 1) % pattern.length;
  }
  return segments;
}
function faceToAxis(face) {
  switch (face) {
    case Direction.North:
    case Direction.South:
      return "z";
    case Direction.East:
    case Direction.West:
      return "x";
    case Direction.Up:
    case Direction.Down:
      return "y";
  }
  return void 0;
}
function directionToAxis(direction) {
  switch (direction) {
    case "north":
    case "south":
      return "z";
    case "east":
    case "west":
      return "x";
    case "up":
    case "down":
      return "y";
  }
  return void 0;
}
function getRandomItem(list) {
  return list[randomInt(0, list.length - 1)];
}
function clamp(value, minValue, maxValue) {
  return max(minValue, min(value, maxValue));
}
function floorVector(vector) {
  return { x: floor(vector.x), y: floor(vector.y), z: floor(vector.z) };
}
function signVector(vector) {
  return {
    x: sign(vector.x),
    y: sign(vector.y),
    ...vector.z !== void 0 && { z: sign(vector.z) }
  };
}
function reverseVector(vector) {
  return {
    x: -vector.x,
    y: -vector.y,
    ...vector.z !== void 0 && { z: -vector.z }
  };
}
function isArray(value) {
  return Array.isArray(value);
}
function vectorsAreEqual(vector1, vector2) {
  vector1 = fixVector(vector1, 6);
  vector2 = fixVector(vector2, 6);
  return vector1.x === vector2.x && vector1.y === vector2.y && vector1.z === vector2.z;
}
function fixVector(vector, decimalPlaces = 0) {
  const newVector = {
    x: fix(vector.x, decimalPlaces),
    y: fix(vector.y, decimalPlaces),
    ...vector.z !== void 0 && { z: fix(vector.z, decimalPlaces) }
  };
  return newVector;
}
function fix(number, decimalPlaces = 0) {
  const factor = 10 ** decimalPlaces;
  return round(number * factor) / factor;
}
function centerVector(vector, floorY = false) {
  return { x: floor(vector.x) + 0.5, y: floor(vector.y + 0.01) + (floorY ? 0 : 0.5), z: floor(vector.z) + 0.5 };
}
function vectorToString(vector) {
  return `${vector.x},${vector.y},${vector.z}`;
}
function formatVector(vector) {
  return `${vector.x}, ${vector.y}, ${vector.z}`;
}
function vectorToFormattedString(vector) {
  return `${vector.x}, ${vector.y}, ${vector.z}`;
}
function stringToVector(string) {
  const [x = NaN, y = NaN, z = NaN] = string.split(",").map(Number);
  return { x, y, z };
}
function copy(value) {
  if (typeof value !== "object") {
    return value;
  }
  return JSON.parse(JSON.stringify(value));
}
function minVectors(vector1, vector2) {
  return {
    x: min(vector1.x, vector2.x),
    y: min(vector1.y, vector2.y),
    z: min(vector1.z, vector2.z)
  };
}
function maxVectors(vector1, vector2) {
  return {
    x: max(vector1.x, vector2.x),
    y: max(vector1.y, vector2.y),
    z: max(vector1.z, vector2.z)
  };
}
function getVectorsCenter(vector1, vector2) {
  return {
    x: (vector1.x + vector2.x) / 2,
    y: (vector1.y + vector2.y) / 2,
    z: (vector1.z + vector2.z) / 2
  };
}
function stringToBool(str) {
  return str === "true";
}
var reverseDirectionMap = {
  north: "south",
  east: "west",
  south: "north",
  west: "east",
  up: "down",
  down: "up"
};
function reverseDirection(direction) {
  return reverseDirectionMap[direction];
}
function rotateDirection(direction, angle) {
  const directionList = ["north", "east", "south", "west"];
  const index = directionList.indexOf(direction);
  const steps = floor(angle / 90) % 4;
  const newIndex = (index + steps + 4) % 4;
  return directionList[newIndex];
}
function splitString(str, length) {
  const result = [];
  for (let i = 0; i < str.length; i += length) {
    result.push(str.slice(i, i + length));
  }
  return result;
}
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function rotationToDirection(rotation) {
  const yaw = (rotation.y % 360 + 360) % 360;
  const pitch = (rotation.x % 360 + 360) % 360;
  if (pitch < 315 && pitch > 225) {
    return "up";
  }
  if (pitch > 45 && pitch < 135) {
    return "down";
  }
  if (yaw >= 45 && yaw < 135) {
    return "west";
  }
  if (yaw >= 135 && yaw < 225) {
    return "north";
  }
  if (yaw >= 225 && yaw < 315) {
    return "east";
  }
  return "south";
}
function rotationToVector(rotation) {
  const pitchRad = rotation.x * (Math.PI / 180);
  const yawRad = rotation.y * (Math.PI / 180);
  const x = -Math.sin(yawRad) * Math.cos(pitchRad);
  const y = -Math.sin(pitchRad);
  const z = Math.cos(yawRad) * Math.cos(pitchRad);
  return fixVector({ x, y, z }, 6);
}
function setVector(vector, axisList, value) {
  const axes = toAxisList(axisList);
  const newVector = { ...vector };
  for (const axis of axes) {
    newVector[axis] = value;
  }
  return newVector;
}
function range(minValue, maxValue, step = 1) {
  if (step === 0) {
    return [];
  }
  const result = [];
  if (step > 0) {
    for (let i = minValue; i <= maxValue; i += step) {
      result.push(i);
    }
  } else {
    for (let i = minValue; i >= maxValue; i += step) {
      result.push(i);
    }
  }
  return result;
}
function* waitTicksGen(ticks) {
  const startingTicks = system.currentTick;
  while (system.currentTick - startingTicks < ticks) {
    yield;
  }
}
function generateUniqueId(existingIds = []) {
  let newId;
  do {
    newId = randomInt(111111111, 999999999);
  } while (existingIds.includes(newId));
  return newId;
}
function logCallStack() {
  const stack = (new Error().stack ?? "").split("\n").slice(1).join("\n");
  console.warn(stack);
}
function rotateVector(vector, center, axis, angleDeg) {
  const angle = angleDeg * (PI / 180);
  const hasZ = vector.z !== void 0;
  const centerHasZ = center.z !== void 0;
  const x = vector.x - center.x;
  const y = vector.y - center.y;
  const z = hasZ ? vector.z - (center.z ?? 0) : 0;
  let xNew = x, yNew = y, zNew = z;
  switch (axis.toLowerCase()) {
    case "x":
      yNew = y * cos(angle) - z * sin(angle);
      zNew = y * sin(angle) + z * cos(angle);
      break;
    case "y":
      xNew = x * cos(angle) + z * sin(angle);
      zNew = -x * sin(angle) + z * cos(angle);
      break;
    case "z":
      xNew = x * cos(angle) - y * sin(angle);
      yNew = x * sin(angle) + y * cos(angle);
      break;
  }
  const result = { x: xNew + center.x, y: yNew + center.y };
  if (hasZ && centerHasZ) {
    result.z = zNew + center.z;
  }
  return result;
}
var directionNames = ["north", "east", "south", "west", "up", "down"];
function isDirectionName(value) {
  return typeof value === "string" && directionNames.includes(value);
}
function radiansToDegrees(radians) {
  return radians * (180 / Math.PI);
}
function degreesToRadians(degrees) {
  return degrees * (Math.PI / 180);
}
export {
  addVector,
  addVectors,
  angleDifference,
  calculateDistance,
  calculateSquareDistance,
  capitalizeEachWord,
  centerVector,
  clamp,
  copy,
  degreesToRadians,
  directionToAxis,
  directionToRotation,
  directionToVector,
  faceToAxis,
  faceToDirection,
  fix,
  fixVector,
  fixWeirdoDirection,
  floorVector,
  formatId,
  formatTypeId,
  formatVector,
  generateUniqueId,
  getNumberSuffix,
  getPlacementColor,
  getRandomItem,
  getRayCastLocation,
  getVectorsCenter,
  getVectorsSize,
  hideString,
  isArray,
  isDirectionName,
  isObject,
  lerp,
  logCallStack,
  maxVectors,
  minVectors,
  multiplyVector,
  normalizeAngle,
  radiansToDegrees,
  randomInt,
  range,
  removeFormatting,
  removeIdentifier,
  revealString,
  reverseDirection,
  reverseObject,
  reverseVector,
  rotateDirection,
  rotateVector,
  rotationToDirection,
  rotationToVector,
  setVector,
  signVector,
  splitByLength,
  splitString,
  splitStringWithPattern,
  stringToBool,
  stringToVector,
  subtractVectors,
  vectorToFormattedString,
  vectorToString,
  vectorsAreEqual,
  waitTicks,
  waitTicksGen
};
//# sourceMappingURL=utils.js.map
