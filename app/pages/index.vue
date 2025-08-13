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
</script>

<template>
  <div class="grid grid-cols-[1fr_4fr] min-h-screen">
    <div
      class="p-8 h-screen flex flex-col"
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
    </div>
    <div class="p-8 h-screen overflow-auto">
      <div v-for="m in chat.messages.filter((m) => m.role !== 'user')">
        <div v-for="part in m.parts">
          <div class="grid grid-cols-2 gap-24">
            <div
              v-if="part.type === 'text'"
              v-for="text in part.text.split('\n')"
              v-html="text"
              class="text-4xl font-bold"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
