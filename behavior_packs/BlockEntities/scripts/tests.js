var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/tests.ts
import {
  ButtonState,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  GameMode,
  InputButton,
  Player,
  system,
  world
} from "@minecraft/server";
var require_tests = __commonJS({
  "src/tests.ts"() {
    var TABLE_ID = "minecraft:enchanting_table";
    var CUSTOM_BOOK_ID = "be:enchanting_table";
    var MAX_DISTANCE = 4.5;
    var CAMERA_HEIGHT = 6;
    var CAMERA_OFFSET = 4;
    var ITERATIONS = 6;
    var SETTLE_TICKS = 40;
    var RESULT_PROPERTY = "be:enchant_test_result";
    function makeRay(name, x, y, z) {
      const length = Math.hypot(x, y, z);
      return { name, dir: { x: x / length, y: y / length, z: z / length } };
    }
    var axisRays = [
      makeRay("+x", 1, 0, 0),
      makeRay("-x", -1, 0, 0),
      makeRay("+z", 0, 0, 1),
      makeRay("-z", 0, 0, -1),
      makeRay("+y", 0, 1, 0),
      makeRay("-y", 0, -1, 0)
    ];
    var diagonalRays = [
      makeRay("+x+z", 1, 0, 1),
      makeRay("+x-z", 1, 0, -1),
      makeRay("-x+z", -1, 0, 1),
      makeRay("-x-z", -1, 0, -1)
    ];
    var quickElevatedRays = [
      makeRay("+x+y", 1, 1, 0),
      makeRay("-x-y", -1, -1, 0)
    ];
    var fullElevatedRays = [
      makeRay("+x+y", 1, 1, 0),
      makeRay("-x+y", -1, 1, 0),
      makeRay("+x-y", 1, -1, 0),
      makeRay("-x-y", -1, -1, 0),
      makeRay("+z+y", 0, 1, 1),
      makeRay("-z+y", 0, 1, -1),
      makeRay("+z-y", 0, -1, 1),
      makeRay("-z-y", 0, -1, -1)
    ];
    var activeSession;
    function round(value, places = 3) {
      const factor = 10 ** places;
      return Math.round(value * factor) / factor;
    }
    function buildReport(session) {
      const { table, dimension } = session;
      const lines = [
        "ENCHANT_TEST v1",
        `table=${table.x},${table.y},${table.z} dim=${dimension.id} set=${session.setName} customBookEntityNearby=${session.customBookNearby} positions=player_feet_relative_to_block_min_corner`,
        "ray,t,dx,dy,dz,open"
      ];
      for (const sample of session.samples) {
        const open = sample.open === void 0 ? "skipped" : sample.open ? 1 : 0;
        lines.push(`${sample.ray},${round(sample.t)},${round(sample.rel.x)},${round(sample.rel.y)},${round(sample.rel.z)},${open}`);
      }
      lines.push("RESULT ray,lastOpenT,firstClosedT");
      for (const result of session.rayResults) {
        lines.push(`${result.ray},${round(result.lo)},${round(result.hi)}`);
      }
      return lines;
    }
    function printReport(player, lines) {
      console.warn("\n" + lines.join("\n"));
      for (let i = 0; i < lines.length; i += 15) {
        player.sendMessage(lines.slice(i, i + 15).join("\n"));
      }
    }
    function endSession(session, message) {
      system.clearRun(session.intervalId);
      if (activeSession === session) {
        activeSession = void 0;
      }
      const player = session.player;
      if (player.isValid) {
        try {
          player.teleport(session.startLocation, {
            dimension: session.dimension,
            rotation: session.startRotation,
            keepVelocity: false
          });
        } catch {
        }
        try {
          player.camera.clear();
        } catch {
        }
        player.onScreenDisplay.setActionBar("");
        player.sendMessage(message);
      }
    }
    function finish(session) {
      const lines = buildReport(session);
      try {
        world.setDynamicProperty(RESULT_PROPERTY, lines.join("\n"));
      } catch {
      }
      endSession(session, `\xA7aEnchanting table test finished (${session.samples.length} samples). Data is below and in the content log.`);
      printReport(session.player, lines);
    }
    function beginSample(session) {
      const ray = session.rays[session.rayIndex];
      const t = (session.lo + session.hi) / 2;
      const { origin } = session;
      session.t = t;
      session.hold = {
        x: origin.x + ray.dir.x * t,
        y: origin.y + ray.dir.y * t,
        z: origin.z + ray.dir.z * t
      };
      session.phase = "settle";
      session.ticks = 0;
      try {
        session.player.teleport(session.hold, {
          dimension: session.dimension,
          facingLocation: session.lookAt,
          keepVelocity: false
        });
      } catch {
        recordAnswer(session, void 0);
      }
    }
    function recordAnswer(session, open) {
      const ray = session.rays[session.rayIndex];
      const { table, hold } = session;
      session.samples.push({
        ray: ray.name,
        t: session.t,
        rel: { x: hold.x - table.x, y: hold.y - table.y, z: hold.z - table.z },
        open
      });
      if (open) {
        session.lo = session.t;
      } else {
        session.hi = session.t;
      }
      session.iteration++;
      if (session.iteration >= ITERATIONS) {
        session.rayResults.push({ ray: ray.name, lo: session.lo, hi: session.hi });
        session.rayIndex++;
        session.iteration = 0;
        session.lo = 0;
        session.hi = MAX_DISTANCE;
        if (session.rayIndex >= session.rays.length) {
          finish(session);
          return;
        }
      }
      beginSample(session);
    }
    function tick(session) {
      const player = session.player;
      if (!player.isValid) {
        endSession(session, "");
        return;
      }
      session.ticks++;
      try {
        player.teleport(session.hold, { dimension: session.dimension, keepVelocity: false });
      } catch {
      }
      const sampleNumber = session.samples.length + 1;
      const totalRays = session.rays.length;
      const progress = `Ray ${session.rayIndex + 1}/${totalRays} (${session.rays[session.rayIndex].name})  Step ${session.iteration + 1}/${ITERATIONS}  Sample ${sampleNumber}`;
      if (session.phase === "settle") {
        player.onScreenDisplay.setActionBar(`\xA77${progress}
\xA7eWaiting for the book to settle...`);
        if (session.ticks >= SETTLE_TICKS) {
          session.phase = "ask";
        }
        return;
      }
      player.onScreenDisplay.setActionBar(`\xA77${progress}
\xA7aIs the book OPEN?  \xA7fJUMP = open  \xA77|  \xA7fSNEAK = closed`);
      const input = player.inputInfo;
      const jumped = input.getButtonState(InputButton.Jump) === ButtonState.Pressed;
      const sneaked = input.getButtonState(InputButton.Sneak) === ButtonState.Pressed;
      if (jumped === sneaked) {
        return;
      }
      player.playSound("random.click");
      recordAnswer(session, jumped);
    }
    function startSession(player, tableBlockLocation, setName) {
      const dimension = player.dimension;
      const origin = { x: tableBlockLocation.x + 0.5, y: tableBlockLocation.y + 0.5, z: tableBlockLocation.z + 0.5 };
      const rays = [
        ...axisRays,
        ...diagonalRays,
        ...setName === "full" ? fullElevatedRays : quickElevatedRays
      ];
      const customBookNearby = dimension.getEntities({
        type: CUSTOM_BOOK_ID,
        location: origin,
        maxDistance: 1.5
      }).length > 0;
      const session = {
        player,
        dimension,
        table: tableBlockLocation,
        origin,
        lookAt: { x: origin.x, y: tableBlockLocation.y + 1, z: origin.z },
        startLocation: player.location,
        startRotation: player.getRotation(),
        setName,
        customBookNearby,
        rays,
        rayIndex: 0,
        lo: 0,
        hi: MAX_DISTANCE,
        iteration: 0,
        t: 0,
        hold: player.location,
        phase: "settle",
        ticks: 0,
        samples: [],
        rayResults: [],
        intervalId: 0
      };
      player.camera.setCamera("minecraft:free", {
        location: { x: origin.x, y: tableBlockLocation.y + CAMERA_HEIGHT, z: origin.z + CAMERA_OFFSET },
        facingLocation: session.lookAt
      });
      activeSession = session;
      session.intervalId = system.runInterval(() => tick(session));
      beginSample(session);
      player.sendMessage(`\xA7aEnchanting table test started: ${rays.length} rays, ${rays.length * ITERATIONS} samples. JUMP = book open, SNEAK = book closed. Run /be:enchant_test_stop to cancel.`);
      if (customBookNearby) {
        player.sendMessage("\xA7cWarning: a be:enchanting_table entity is next to this table, so you may be measuring your own book logic instead of the vanilla book.");
      }
    }
    system.beforeEvents.startup.subscribe((event) => {
      const customCommandRegistry = event.customCommandRegistry;
      customCommandRegistry.registerCommand({
        name: "be:enchant_test",
        description: "Teleports you around an enchanting table and asks whether the book is open",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors,
        mandatoryParameters: [{ type: CustomCommandParamType.Location, name: "be:location" }],
        optionalParameters: [{ type: CustomCommandParamType.String, name: "be:set" }]
      }, (source, location, set) => {
        const player = source.sourceEntity;
        if (!(player instanceof Player)) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to start test: Command source must be a player."
          };
        }
        if (activeSession !== void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to start test: A test is already running. Use /be:enchant_test_stop to cancel it."
          };
        }
        if (player.getGameMode() !== GameMode.Creative) {
          return {
            status: CustomCommandStatus.Failure,
            message: "Unable to start test: Switch to creative mode first (you get teleported inside blocks)."
          };
        }
        const setName = set === "full" ? "full" : "quick";
        const blockLocation = { x: Math.floor(location.x), y: Math.floor(location.y), z: Math.floor(location.z) };
        const block = player.dimension.getBlockSafe(blockLocation);
        if (block?.typeId !== TABLE_ID) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Unable to start test: Expected '${TABLE_ID}' at ${blockLocation.x}, ${blockLocation.y}, ${blockLocation.z} but found '${block?.typeId ?? "nothing"}'.`
          };
        }
        system.run(() => startSession(player, blockLocation, setName));
        return {
          status: CustomCommandStatus.Success,
          message: `Starting enchanting table test (${setName}).`
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:enchant_test_stop",
        description: "Cancels the running enchanting table test",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
      }, () => {
        const session = activeSession;
        if (session === void 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: "No enchanting table test is running."
          };
        }
        system.run(() => endSession(session, "\xA7cEnchanting table test cancelled."));
        return {
          status: CustomCommandStatus.Success,
          message: "Cancelled the enchanting table test."
        };
      });
      customCommandRegistry.registerCommand({
        name: "be:enchant_test_results",
        description: "Prints the result of the last finished enchanting table test",
        cheatsRequired: true,
        permissionLevel: CommandPermissionLevel.GameDirectors
      }, (source) => {
        const player = source.sourceEntity;
        const saved = world.getDynamicProperty(RESULT_PROPERTY);
        if (!(player instanceof Player) || typeof saved !== "string") {
          return {
            status: CustomCommandStatus.Failure,
            message: "No saved enchanting table test result found (or the source is not a player)."
          };
        }
        system.run(() => printReport(player, saved.split("\n")));
        return {
          status: CustomCommandStatus.Success,
          message: "Printed the last enchanting table test result."
        };
      });
    });
  }
});
export default require_tests();
//# sourceMappingURL=tests.js.map
