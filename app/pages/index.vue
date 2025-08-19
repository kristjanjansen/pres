<script setup lang="ts">
import { Chat } from "@ai-sdk/vue";
const input = ref("future of schools with AI");
const chat = new Chat({});

import initialMd from "./index.md?raw";

type Content = { title: string; body: string };
const contents = ref<Content[]>([]);

// Parse sections where each starts with an HTML comment whose content is the title:
// <!-- Title -->\nBody until next comment or EOF
function parseCommentSections(md: string): Content[] {
  if (!md) return [];
  const re = /<!--\s*([\s\S]*?)\s*-->\s*([\s\S]*?)(?=(?:<!--|$))/g;
  return Array.from(md.matchAll(re))
    .map((match) => {
      const title = (match[1] ?? "").trim();
      const body = (match[2] ?? "").trim();
      return { title, body } as Content;
    })
    .filter((s) => s.title || s.body);
}

// Initialize from comment-delimited markdown
const initialParsed = parseCommentSections(initialMd as unknown as string);
if (initialParsed.length) contents.value = initialParsed;

// Normalize multiple line breaks to a single one and split into lines
function splitContent(body: string): string[] {
  return (body || "").replace(/\n{2,}/g, "\n").split("\n");
}

const handleSubmit = () => {
  // Start a new streaming item immediately
  const title = input.value;
  contents.value.push({ title, body: "" });
  chat.sendMessage({ text: title });
  input.value = "";
};

// Stream updates: as messages/parts change, keep the last content's body in sync
watchEffect(() => {
  const last = contents.value[contents.value.length - 1];
  if (!last) return;

  // Only update when a response is in progress or finished
  if (["submitted", "streaming", "ready"].includes(chat.status)) {
    const m =
      [...chat.messages].reverse().find((mm: any) => mm.role === "assistant") ||
      null;
    const body = m
      ? (m.parts || [])
          .filter((p: any) => p?.type === "text")
          .map((p: any) => p.text)
          .join("\n")
          .toString()
      : "";
    if (body) last.body = body.trim();
  }
});
</script>

<template>
  <div class="min-h-screen">
    <div class="p-24 h-screen overflow-auto">
      <div v-if="contents.length" class="flex flex-col gap-16">
        <div v-for="content in contents">
          <div class="text-6xl font-[900] leading-tight">
            {{ content.title }}
          </div>
          <div class="grid grid-cols-2 gap-20">
            <div
              v-for="text in splitContent(content.body)"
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
