const status = document.querySelector("#status");

const health = await fetch("/api/health").then((r) => r.json());
if (health.ready) {
  status.textContent = "Ready";
  status.className = "status ok";
} else {
  status.textContent = health.reason;
  status.className = "status bad";
}
