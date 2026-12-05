import { createGameRuntime } from './runtime.js';
import { runtimeStore } from '../state/store.js';

const runtime = createGameRuntime({ store: runtimeStore });
export const { bootstrapGame, refreshGame, disposeGame, auth, commands } = runtime;
