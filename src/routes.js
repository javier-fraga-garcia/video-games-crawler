import { createCheerioRouter, Dataset } from "crawlee";

const router = createCheerioRouter();

router.addDefaultHandler(async ({ request, log, enqueueLinks }) => {
  log.info(`Getting links for ${request.loadedUrl}`);
  await enqueueLinks({
    label: "category",
    selector: ".eshop-carousel-2 li div div:first-of-type a",
  });
});

router.addHandler(
  "category",
  async ({ request, $, log, enqueueLinks, crawler }) => {
    log.info(`Visiting page ${request.loadedUrl}`);
    await enqueueLinks({
      label: "detail",
      selector: ".results li a",
    });
    const match = request.url.match(/p=(\d+)/);
    const currentPage = match ? parseInt(match[1], 10) : 1;
    const hasNextButton = $(".pagination button:last-of-type")
      .text()
      .includes("Siguiente");
    if (hasNextButton) {
      const next = match
        ? request.url.replace(/p=(\d+)/, `p=${currentPage + 1}`)
        : `${request.url}&p=${currentPage + 1}`;
      await crawler.requestQueue.addRequest({ label: "category", url: next });
    }
  }
);

router.addHandler("detail", async ({ request, $, log }) => {
  log.info(`Getting data for ${request.loadedUrl}`);
  const title = $(".gamepage-header-info h1").text()?.trim().toLowerCase();
  const price = $(".plm-price__main").text()?.trim();
  const releaseDate = $(".gamepage-header-meta-wrapper span:last-of-type")
    .text()
    ?.trim()
    .toLowerCase()
    .replace("fecha de lanzamiento: ", "");
  const description = $("section#Informaci_n .row.row-content").text()?.trim();
  const genre = $("#gameDetails .game_info_container p:last-of-type")
    .first()
    .text()
    ?.trim();
  log.info(`Scraped data for ${title}`);
  Dataset.pushData({
    url: request.loadedUrl,
    title,
    price,
    releaseDate,
    description,
    genre,
  });
});

export default router;
