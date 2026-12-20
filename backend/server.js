import app from "./src/app.js";
import { env } from "./src/config/env.js";

app.listen(env.port, () => {
  console.log(
    `Server berjalan di http://localhost:${env.port} (${env.nodeEnv})`,
  );
});
