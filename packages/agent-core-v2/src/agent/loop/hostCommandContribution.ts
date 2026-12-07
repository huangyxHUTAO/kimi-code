import type { Loop } from '@moonshot-ai/core/loop/create-loop';
import type { LoopHostCommand } from '@moonshot-ai/core/loop/index';

import { collection } from '#/_base/di/collection';

export interface LoopHostCommandHandler {
  readonly kind: string;
  run(command: LoopHostCommand, signal: AbortSignal): void | Promise<void>;
}

export const LoopHostCommandContribution = collection<LoopHostCommandHandler>('loop.hostCommand');

export function canDispatchImmediately(loop: Loop): boolean {
  const state = loop.state;
  return (
    state.status !== 'running' &&
    !state.resetting &&
    state.activeCommand === undefined &&
    state.hold === undefined &&
    !state.quiescing &&
    !state.completionPending &&
    state.inbox.commands.length === 0 &&
    state.inbox.notify.length === 0
  );
}
