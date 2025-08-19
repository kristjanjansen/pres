<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("future of schools with AI");
const chat = new Chat({});

import initialMd from "./index.md?raw";

const contents = ref<Content[]>([]);
const itemRefs = useTemplateRefsList<HTMLElement>();

const initialParsed = parseMd(initialMd as unknown as string);
if (initialParsed.length) contents.value = initialParsed;

const handleSubmit = () => {
  const title = input.value;
  contents.value.push({ title, rows: [], status: "submitted" });
  chat.sendMessage({ text: title });
  input.value = "";

  nextTick(() => {
    const el = itemRefs.value[itemRefs.value.length - 1];
    if (el)
      el.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });
  });
};

const lastAgentMessage = computed(() => {
  const msgs = (chat.messages as any[]) || [];
  if (!msgs.length) return null as any | null;
  const lastUserIdx = msgs.map((m: any) => m?.role).lastIndexOf("user");
  const assistant = msgs
    .slice(lastUserIdx + 1)
    .reverse()
    .find((mm: any) => mm?.role === "assistant");
  return assistant ?? null;
});

watch(
  lastAgentMessage,
  (m) => {
    const last = contents.value[contents.value.length - 1];
    if (!last || !m) return;
    const body = (m.parts || [])
      .filter((p: any) => p?.type === "text")
      .map((p: any) => p.text)
      .join("\n")
      .toString();
    if (body) {
      const parsed = parseMd(body as string);
      last.rows = parsed[0]?.rows ?? [];
      last.status = "ready";
    }
  },
  { immediate: true, deep: true }
);
</script>

<template>
  <div class="flex flex-col h-screen antialiased">
    <div class="overflow-y-auto snap-y snap-mandatory scroll-smooth flex-1">
      <div
        v-for="(content, i) in contents"
        :key="i"
        ref="itemRefs"
        class="section h-full snap-start snap-always shrink-0 p-16 flex flex-col gap-8"
      >
        <div
          class="text-6xl font-bold"
          :class="{ 'animate-pulse': content.status !== 'ready' }"
        >
          {{ content.title }}
        </div>
        <div class="grid grid-cols-3 gap-16">
          <div
            v-for="(text, j) in content.rows.slice(0, 3)"
            :key="j"
            class="text-4xl font-medium text-balance leading-[1.4] [&_mark]:bg-yellow-300 [&_mark]:rounded [&_mark]:px-1"
            v-html="text"
          ></div>
        </div>
      </div>
    </div>
    <textarea
      v-model="input"
      class="text-4xl font-bold outline-none bg-black text-white py-8 px-16"
      @keydown.enter.exact.prevent="handleSubmit"
    ></textarea>
  </div>
</template>
