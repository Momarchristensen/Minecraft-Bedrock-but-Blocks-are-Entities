# Block Entities

Block Entities is a Minecraft Bedrock add-on with behavior and resource packs that represent blocks as entities. Its scripts cover block and entity behavior, collisions, doors, climbable and contact entities, item displays, items, and sounds.

## Development

Install Node.js, then install dependencies and build the TypeScript sources:

```sh
npm ci
npm run build
```

The build writes bundled JavaScript and source maps to `behavior_packs/BlockEntities/scripts/`. To rebuild when source files change:

```sh
npm run watch
```

## Install in Minecraft

1. Copy `behavior_packs/BlockEntities/` into Minecraft's `development_behavior_packs/` directory.
2. Copy `resource_packs/BlockEntities/` into `development_resource_packs/`.
3. Activate both **Block Entities** packs for the world. The behavior pack uses beta versions of the Minecraft Script API, so use a Minecraft version that supports those APIs and enable the required experiments if prompted.

The source files are in `src/`; pack manifests and assets are in `behavior_packs/BlockEntities/` and `resource_packs/BlockEntities/`.
