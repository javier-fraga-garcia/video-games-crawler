import { CheerioCrawler, log } from "crawlee";
import router from "./routes.js";

const startUrls = [process.env["START_URL"]];

log.info("Starting Crawler");
const crawler = new CheerioCrawler({
  requestHandler: router,
  maxRequestsPerCrawl: 15,
  maxConcurrency: 1,
  minConcurrency: 1,
  maxRequestsPerMinute: 20,
});

await crawler.run(startUrls);
