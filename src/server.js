import "dotenv/config";
import ExpressApplication from "./app.js";

const PORT = process.env.PORT || 4000;
const app = new ExpressApplication(PORT);
app.start();
