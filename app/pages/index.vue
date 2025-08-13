<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("future of schools with AI");
const inputEl = ref<HTMLTextAreaElement | null>(null);
const { focused } = useFocus(inputEl, { initialValue: true });
const chat = new Chat({});

const handleSubmit = () => {
  chat.sendMessage({ text: input.value });
  input.value = "";
  focused.value = true;
};

// --- Selection & display logic ---
// List of user messages with their original indices
const userMessages = computed(() =>
  chat.messages
    .map((m: any, i: number) => ({ m, i }))
    .filter((x: any) => x.m.role === "user")
);

// Newest first for display
const userMessagesReversed = computed(() => [...userMessages.value].reverse());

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
      class="p-16 h-screen"
      :class="{
        'animate-pulse': ['submitted', 'streaming'].includes(chat.status),
      }"
    >
      <form @submit.prevent="handleSubmit" class="flex flex-col gap-16">
        <textarea
          ref="inputEl"
          v-model="input"
          class="aspect-square text-4xl font-bold outline-none bg-transparent [field-sizing:content] text-balance"
          @blur="focused = true"
          @keydown.enter.exact.prevent="handleSubmit"
        ></textarea>
      </form>
      <div class="flex flex-col gap-16">
        <div
          v-for="u in userMessagesReversed"
          class="text-4xl font-bold cursor-pointer opacity-20"
          @click="selectedUserMessageIndex = u.i"
        >
          {{ getMessageText(u.m) }}
        </div>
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
