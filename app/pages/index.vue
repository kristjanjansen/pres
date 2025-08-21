<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";

const input = ref("");
const chat = new Chat({});

import initialMd from "./index.md?raw";

const contents = ref<Content[]>([]);
const itemRefs = useTemplateRefsList<HTMLElement>();
const textareaRef = ref<HTMLTextAreaElement | null>(null);
useFocus(textareaRef, { initialValue: true });

const initialParsed = parseMd(initialMd as unknown as string);
if (initialParsed.length) contents.value = initialParsed;

const handleSubmit = () => {
  const raw = input.value || "";
  const title = (raw.split(/\r?\n/)[0] || "").trim();
  contents.value.push({ title, items: [], status: "submitted" });
  chat.sendMessage({ text: raw });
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
      last.items = parsed[0]?.items ?? [];
      last.image = parsed[0]?.image;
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
        :class="[
          'section h-full snap-start snap-always shrink-0 flex flex-col gap-8',
          content.image ? 'p-0' : 'p-16',
          !content.image &&
          content.items.length === 0 &&
          content.status === 'ready'
            ? 'bg-black text-white'
            : '',
        ]"
      >
        <template v-if="content.image">
          <div class="relative w-full h-full overflow-hidden">
            <img
              :src="content.image"
              alt=""
              class="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </template>
        <template v-else>
          <div
            class="font-bold"
            :class="[
              content.items?.length === 0 && content.status === 'ready'
                ? 'text-9xl'
                : 'text-6xl',
              { 'animate-pulse': content.status !== 'ready' },
            ]"
          >
            {{ content.title }}
          </div>
          <div
            class="grid gap-16"
            :style="{
              gridTemplateColumns: `repeat(${getCols(
                content.items.length
              )}, minmax(0, 1fr))`,
            }"
          >
            <div
              v-for="(item, j) in content.items"
              :key="j"
              :class="[
                'text-4xl font-semibold text-balance leading-[1.4]',
                getMark(j),
              ]"
              v-html="item.content"
            ></div>
          </div>
        </template>
      </div>
    </div>
    <textarea
      ref="textareaRef"
      v-model="input"
      class="text-4xl font-bold outline-none bg-black text-white py-8 px-16"
      @keydown.enter.exact.prevent="handleSubmit"
    ></textarea>
  </div>
</template>
