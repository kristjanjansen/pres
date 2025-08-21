<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";

const input = ref("");
const chat = new Chat({});

import initialMd from "./index.md?raw";

const contents = ref<Content[]>([]);
const itemRefs = useTemplateRefsList<HTMLElement>();
const textareaRef = ref<HTMLTextAreaElement | null>(null);
useFocus(textareaRef, { initialValue: true });
let ignoreNextAssistant = false;

const initialParsed = processInput(initialMd as unknown as string);
if (initialParsed.length) contents.value = initialParsed;

// onMounted(() => {
//   const prefix =
//     "CONTEXT: Use the following markdown as presentation context. Do not answer. Wait for subsequent prompts.";
//   chat.sendMessage({ text: `${prefix}\n\n${initialMd}` });
//   ignoreNextAssistant = true;
// });

const handleSubmit = () => {
  const raw = input.value || "";
  // Strip leading spaces/tabs/newlines until first non-whitespace char
  const cleaned = raw.replace(/^\s+/, "");
  const title = (cleaned.split(/\r?\n/)[0] || "").trim();
  contents.value.push({ title, items: [], status: "submitted" });
  chat.sendMessage({ text: cleaned });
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
    if (ignoreNextAssistant) {
      ignoreNextAssistant = false;
      return;
    }
    const last = contents.value[contents.value.length - 1];
    if (!last || !m) return;
    const body = (m.parts || [])
      .filter((p: any) => p?.type === "text")
      .map((p: any) => p.text)
      .join("\n")
      .toString();
    if (body) {
      const parsed = processInput(body as string);
      const items = parsed[0]?.items ?? [];
      const image = parsed[0]?.image;

      // Fill the first section with up to 3 items
      last.items = items.slice(0, 3);
      last.image = image;
      last.status = "ready";

      // Base title without trailing number suffix (e.g., "Title 2" -> "Title")
      const baseTitle = (last.title || "").replace(/\s+\d+$/, "");

      // Helper to create or update a section by exact title
      const upsertSection = (title: string, sliceStart: number) => {
        const idx = contents.value.findIndex((c) => c.title === title);
        const slice = items.slice(sliceStart, sliceStart + 3);
        if (!slice.length) return;
        if (idx === -1) {
          contents.value.push({ title, items: slice, status: "ready" });
        } else {
          const sec = contents.value[idx]!;
          sec.items = slice;
          sec.status = "ready";
        }
      };

      // If more than 3 items, populate/create "<title> 2"
      if (items.length > 3) {
        upsertSection(`${baseTitle} 2`, 3);
      }

      // If more than 6 items, populate/create "<title> 3"
      if (items.length > 6) {
        upsertSection(`${baseTitle} 3`, 6);
      }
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
          'section h-full snap-start snap-always shrink-0 flex flex-col gap-16',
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
              class="absolute inset-0 w-full h-full object-cover border-2 border-black"
            />
          </div>
        </template>
        <template v-else>
          <div
            class="font-bold text-balance pr-[20vw]"
            :class="[
              content.items?.length === 0 && content.status === 'ready'
                ? 'text-9xl'
                : 'text-7xl',
              { 'animate-pulse': content.status !== 'ready' },
            ]"
            v-html="content.title"
          />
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
                'text-5xl font-semibold text-balance leading-[1.4]',
                getMark(i * content.items.length + j),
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
      class="[field-sizing:content] text-5xl font-bold outline-none bg-black text-white py-10 px-16 w-full max-h-screen overflow-auto transition-all"
      rows="1"
      @keydown.enter.exact.prevent="handleSubmit"
    ></textarea>
  </div>
</template>

<style>
strike {
  @apply opacity-25;
}
</style>
