<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("future of schools with AI");
const chat = new Chat({});

type Content = { title: string; body: string };
const contents = ref<Content[]>([]);

const lastTitle = ref("");

const handleSubmit = () => {
  lastTitle.value = input.value;
  chat.sendMessage({ text: input.value });
  input.value = "";
};

watch(
  () => chat.status,
  (s) => {
    if (s === "ready") {
      const m =
        [...chat.messages].reverse().find((mm: any) => mm.role !== "user") ||
        null;
      const body = m
        ? (m.parts || [])
            .filter((p: any) => p?.type === "text")
            .map((p: any) => p.text)
            .join("\n")
            .toString()
        : "";
      if (body)
        contents.value.push({
          title: lastTitle.value,
          body: body.trim(),
        });
    }
  }
);
</script>

<template>
  <div class="min-h-screen">
    <div class="p-24 h-screen overflow-auto">
      <div v-if="contents.length" class="flex flex-col gap-16">
        <div v-for="content in contents" class="space-y-6">
          <div class="text-6xl font-[900] leading-tight">
            {{ content.title }}
          </div>
          <div class="grid grid-cols-2 gap-20">
            <div
              v-for="text in content.body.split('\n')"
              v-html="text"
              class="text-4xl font-[900] text-balance leading-[1.4]"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <textarea
    v-model="input"
    class="fixed right-0 bottom-0 left-0 text-5xl font-bold outline-none bg-black text-white p-12"
    @keydown.enter.exact.prevent="handleSubmit"
  ></textarea>
</template>
