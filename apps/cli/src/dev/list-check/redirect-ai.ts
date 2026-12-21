/** Loaded before the CLI: sends what is for Ollama to the fake AI, so a real one is not touched. */
const realFetch = globalThis.fetch;
const target = process.env.W2D_TEST_AI ?? "http://127.0.0.1:1";

globalThis.fetch = (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  return realFetch(url.replace("http://localhost:11434", target), init);
};
