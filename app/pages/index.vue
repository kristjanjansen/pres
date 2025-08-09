<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("");
const inputEl = ref<HTMLTextAreaElement | null>(null);
const { focused } = useFocus(inputEl, { initialValue: true });
const chat = new Chat({});

const handleSubmit = () => {
  chat.sendMessage({ text: input.value });
  // keep focus on the textarea after submitting
  focused.value = true;
};
</script>

<template>
  <div class="grid grid-cols-[1fr_4fr] min-h-screen">
    <div class="p-8 h-screen flex flex-col">
      <form @submit.prevent="handleSubmit" class="flex-1 min-h-0 flex flex-col">
        <textarea
          ref="inputEl"
          v-model="input"
          class="w-full h-full flex-1 resize-none text-4xl font-bold outline-none bg-transparent"
          @blur="focused = true"
          @keydown.meta.enter.prevent="handleSubmit"
          @keydown.ctrl.enter.prevent="handleSubmit"
        ></textarea>
      </form>
    </div>
    <div class="p-8 h-screen overflow-auto">
      <div v-for="m in chat.messages.filter((m) => m.role !== 'user')">
        <div v-for="part in m.parts">
          <pre>{{ part.type }}</pre>
          <div
            v-if="part.type === 'text'"
            class="prose text-4xl font-bold whitespace-pre-wrap"
            v-html="part.text"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
