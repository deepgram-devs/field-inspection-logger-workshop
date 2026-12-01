# Node 22 plus git, so the app, the tests and npm run step all work without installing anything else.
# The project folder is not copied in. compose.yaml mounts it at /app instead, so your edits show up live.
FROM node:22-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends git ca-certificates \
  && rm -rf /var/lib/apt/lists/*
# The mounted folder belongs to your own user, not the container's, and git refuses such a folder unless told
# it is safe. This trusts /app only, so git commands such as git diff work in the container.
RUN git config --system --add safe.directory /app
# Keeps npm from printing upgrade notices in the middle of the workshop output.
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]
