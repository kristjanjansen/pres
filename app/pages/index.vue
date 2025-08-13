<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("future of schools with AI");
const inputEl = ref<HTMLTextAreaElement | null>(null);
const { focused } = useFocus(inputEl, { initialValue: true });
const chat = new Chat({});

const handleSubmit = () => {
  chat.sendMessage({ text: input.value });
  focused.value = true;
};

// --- Selection & display logic ---
// List of user messages with their original indices
const userMessages = computed(() =>
  chat.messages
    .map((m: any, i: number) => ({ m, i }))
    .filter((x: any) => x.m.role === "user")
);

// Index in chat.messages of the selected user message
const selectedUserMessageIndex = ref<number | null>(null);

// Helper to extract plain text from a message
const getMessageText = (m: any) =>
  (m?.parts?.find((p: any) => p?.type === "text")?.text ?? "").toString();

// Latest assistant (non-user) message
const latestAssistantMessage = computed(
  () => [...chat.messages].reverse().find((m: any) => m.role !== "user") || null
);

// Assistant message corresponding to the selected user message (first non-user after it)
const assistantForSelected = computed(() => {
  const idx = selectedUserMessageIndex.value;
  if (idx == null) return null;
  return (
    chat.messages.slice(idx + 1).find((m: any) => m.role !== "user") || null
  );
});

// The assistant message to display: selected-related or latest
const displayedAssistant = computed(
  () => assistantForSelected.value || latestAssistantMessage.value
);
</script>

<template>
  <div class="grid grid-cols-[1fr_4fr] min-h-screen">
    <div
      class="p-16 h-screen flex flex-col"
      :class="{
        'animate-pulse': ['submitted', 'streaming'].includes(chat.status),
      }"
    >
      <form @submit.prevent="handleSubmit" class="flex-1 min-h-0 flex flex-col">
        <textarea
          ref="inputEl"
          v-model="input"
          class="w-full h-full flex-1 resize-none text-4xl font-bold outline-none bg-transparent"
          @blur="focused = true"
          @keydown.enter.exact.prevent="handleSubmit"
        ></textarea>
      </form>
      <!-- User messages list -->
      <div class="mt-4 space-y-2 overflow-auto">
        <button
          v-for="u in userMessages"
          :key="u.i"
          type="button"
          class="block text-left w-full truncate px-2 py-1 rounded hover:bg-gray-100"
          :class="{
            'bg-gray-100 ring-1 ring-gray-300':
              selectedUserMessageIndex === u.i,
          }"
          @click="selectedUserMessageIndex = u.i"
        >
          {{ getMessageText(u.m) || "[no text]" }}
        </button>
      </div>
    </div>
    <div class="p-16 h-screen overflow-auto">
      <div v-if="displayedAssistant">
        <div v-for="part in displayedAssistant.parts">
          <div class="grid grid-cols-2 gap-24" v-if="part.type === 'text'">
            <div
              v-for="text in part.text.split('\n')"
              v-html="text"
              class="text-4xl font-bold text-balance"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
