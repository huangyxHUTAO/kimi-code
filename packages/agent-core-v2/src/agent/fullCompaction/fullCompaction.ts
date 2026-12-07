import type {
  CompactionResult,
  CompactionSource,
} from './types';
import { createDecorator } from "#/_base/di/instantiation";
import type { Event } from '#/_base/event';
import type { Hooks } from '#/hooks';

export interface FullCompactionInput {
  readonly source: CompactionSource;
  readonly instruction?: string;
}

export interface QueuedManualCompactionInput {
  readonly commandId: string;
  readonly instruction?: string;
}

export interface SubmitCompactInput {
  readonly commandId?: string;
  readonly instruction?: string;
}

export interface SubmitCompactAck {
  readonly commandId: string;
  readonly acceptedAs: 'compact' | 'queue';
}

export interface CompactCommandPayload {
  readonly instruction?: string;
}

export function isCompactCommandPayload(payload: unknown): payload is CompactCommandPayload {
  return typeof payload === 'object' && payload !== null;
}

export interface FullCompactionTask {
  readonly abortController: AbortController;
  readonly promise: Promise<CompactionResult>;
  readonly trigger: CompactionSource;
  readonly tokenCount: number;
  readonly requestId?: string;
}

export interface IAgentFullCompactionService {
  readonly _serviceBrand: undefined;

  readonly compacting: FullCompactionTask | null;
  begin(input: FullCompactionInput): boolean;
  submitCompact(input: SubmitCompactInput): SubmitCompactAck;
  runQueued(input: QueuedManualCompactionInput, signal: AbortSignal): Promise<void>;
  cancel(): void;

  readonly hooks: Hooks<{
    onWillCompact: FullCompactionTask;
  }>;

  readonly onDidFinishCompaction: Event<FullCompactionTask>;
}

export const IAgentFullCompactionService = createDecorator<IAgentFullCompactionService>('agentFullCompactionService');
