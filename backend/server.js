require("./src/config/env"); // validates required env vars, fails fast
const app = require("./src/app");
const { port, nodeEnv } = require("./src/config/env");
const logger = require("./src/utils/logger");

app.listen(port, () => {
  logger.info(`Server listening on port ${port} [${nodeEnv}]`);
});
