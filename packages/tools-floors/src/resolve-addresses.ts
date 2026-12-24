#!/usr/bin/env node
import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Effect, FileSystem } from 'effect'
import { Argument, Command } from 'effect/cli'

import pkg from '../package.json'
import { resolve_shop_names } from './lib/resolve'
import {
  addresses_json_decoder,
  coords_json_decoder,
  resolved_names_json_encoder,
} from './lib/resolve-json'

const command = Command.make(
  'resolve-addresses',
  {
    addressesJson: Argument.File('addresses-json', { mustExist: true }).pipe(
      Argument.withDescription('Path to the input addresses JSON file')
    ),
    coordsJson: Argument.File('coords-json', { mustExist: true }).pipe(
      Argument.withDescription('Path to the input coordinates JSON file')
    ),
    resolvedAddressesJson: Argument.File('resolved-addresses-json').pipe(
      Argument.withDescription(
        'Path to the output resolved addresses JSON file'
      )
    ),
  },
  Effect.fn('resolveAddresses')(function* ({
    addressesJson,
    coordsJson,
    resolvedAddressesJson,
  }) {
    const fs = yield* FileSystem.FileSystem
    const [addressesRaw, coordsRaw] = yield* Effect.all(
      [fs.readFileString(addressesJson), fs.readFileString(coordsJson)],
      { concurrency: 'unbounded' }
    )
    const [addresses, coords] = yield* Effect.all(
      [addresses_json_decoder(addressesRaw), coords_json_decoder(coordsRaw)],
      { concurrency: 'unbounded' }
    )
    const resolved = resolve_shop_names(addresses, coords)
    yield* fs.writeFileString(
      resolvedAddressesJson,
      resolved_names_json_encoder(resolved)
    )
  })
)

command.pipe(
  Command.run({ version: pkg.version }),
  Effect.provide(NodeServices.layer),
  NodeRuntime.runMain
)
