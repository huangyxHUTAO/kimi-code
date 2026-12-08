<script setup lang="ts">
// agy2kimicodeweb: pick the agent backend (Kimi or agy) for a new conversation.
// Same look & keyboard behaviour as CreateEnvironmentPicker.
import { computed, nextTick, ref, useId, watch } from 'vue';
import { useIsMobile } from '@moonshot-ai/app-client/composables';
import { Icon, MenuItem, Spinner, menuNavigationIndex } from '@moonshot-ai/app-ui';
import CreatePicker from './CreatePicker.vue';

export interface BackendOption {
  id: string;
  icon: string;
  label: string;
  description: string;
  disabled?: boolean;
}

const props = defineProps<{
  options: BackendOption[];
  current: string;
  busy?: boolean;
}>();

const emit = defineEmits<{ select: [id: string] }>();

const isMobile = useIsMobile();
const currentOption = computed(() => props.options.find((o) => o.id === props.current) ?? props.options[0]!);

const picker = ref<InstanceType<typeof CreatePicker> | null>(null);
const open = ref(false);
const activeIndex = ref(0);
const rowId = `${useId()}-option`;

watch(open, async (isOpen) => {
  if (!isOpen) return;
  activeIndex.value = Math.max(0, props.options.findIndex((o) => o.id === props.current));
  await nextTick();
  picker.value?.focusPanel();
});

function select(option: BackendOption): void {
  if (option.disabled) return;
  picker.value?.close({ focusTrigger: true });
  if (option.id !== props.current) emit('select', option.id);
}

function hover(option: BackendOption, index: number): void {
  if (!option.disabled) activeIndex.value = index;
}

function onPanelKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const option = props.options[activeIndex.value];
    if (option !== undefined) select(option);
    return;
  }
  const enabled = props.options.map((option, index) => ({ option, index })).filter(({ option }) => !option.disabled);
  const position = enabled.findIndex(({ index }) => index === activeIndex.value);
  const next = menuNavigationIndex(event.key, event.shiftKey, position, enabled.length);
  if (next === null) return;
  event.preventDefault();
  if (next >= 0) activeIndex.value = enabled[next]!.index;
}
</script>

<template>
  <CreatePicker
    ref="picker"
    v-model:open="open"
    class="wcb"
    data-agent-backend
    popup="menu"
    chip-class="wcb-chip"
    panel-class="wcb-panel"
    :label="`Agent: ${currentOption.label}`"
    panel-label="Agent"
    :data-backend="currentOption.id"
    :active-descendant="open ? `${rowId}-${activeIndex}` : undefined"
    @panel-keydown="onPanelKeydown"
  >
    <template #chip>
      <Spinner v-if="busy" class="wcb-chip-icon" size="sm" label="Switching" />
      <Icon v-else class="wcb-chip-icon" :name="currentOption.icon" size="md" />
      <span class="wcb-chip-name">{{ currentOption.label }}</span>
    </template>
    <div v-for="(option, index) in options" :key="option.id" role="none">
      <MenuItem
        :id="`${rowId}-${index}`"
        class="wcb-row"
        role="menuitemradio"
        tabindex="-1"
        :selected="option.id === currentOption.id"
        :active="!isMobile && index === activeIndex"
        :disabled="option.disabled"
        :data-option="option.id"
        @mousemove="hover(option, index)"
        @click.stop="select(option)"
      >
        <template #icon><Icon :name="option.icon" size="md" /></template>
        <span class="wcb-row-text">
          <span class="wcb-row-label">{{ option.label }}</span>
          <span class="wcb-row-desc">{{ option.description }}</span>
        </span>
      </MenuItem>
    </div>
  </CreatePicker>
</template>

<style scoped>
.wcb {
  flex: none;
}
.wcb-chip-icon {
  flex: none;
}
.wcb-chip-name {
  font-weight: var(--weight-option-label);
}
.wcb :deep(.wcb-panel) {
  gap: var(--space-05);
  width: max-content;
  min-width: calc(var(--space-8) * 8);
  max-width: min(calc(var(--space-8) * 13), calc(100vw - var(--space-8)));
}
.wcb-row.ui-menu-item {
  align-items: flex-start;
}
.wcb-row > :deep(svg) {
  margin-top: calc((var(--text-base) * var(--leading-normal) - var(--p-ic-md)) / 2);
}
.wcb-row-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.wcb-row-label {
  color: var(--color-text);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}
.wcb-row-desc {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
}
:global(.cp-sheet.wcb-panel) {
  gap: var(--space-1);
}
:global(.cp-sheet.wcb-panel .wcb-row.ui-menu-item) {
  align-items: center;
  gap: var(--space-3);
  min-height: 52px;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
}
:global(.cp-sheet.wcb-panel .wcb-row > svg) {
  margin-top: 0;
}
</style>
