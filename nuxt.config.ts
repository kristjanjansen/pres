// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  runtimeConfig: {
    openaiApiKey: "",
  },

  modules: ["@nuxtjs/tailwindcss", "@vueuse/nuxt", "@nuxt/fonts"],

  fonts: {
    defaults: {
      weights: [400, 500, 600, 700, 800, 900],
    },
  },
});
