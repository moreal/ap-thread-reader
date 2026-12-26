import { createStartHandler, defaultStreamHandler } from "@tanstack/solid-start/server";

const handler = createStartHandler(defaultStreamHandler);

export default {
  fetch: handler,
};
