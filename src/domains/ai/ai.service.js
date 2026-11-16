import BaseService from "../../common/base_classes/base-service.js";
import axios from "axios";
import logger from "../../utils/logger.util.js";

class AiService extends BaseService {
  constructor() {
    super();
  }

  async searchArticle(customQuery = null) {
    const apiKey =
      process.env.GOOGLE_API_KEY ||
      "AIzaSyDmyFs7X7a55UymSNxM7_eUfNmeqmM1XN8";
    const searchEngineId =
      process.env.GOOGLE_SEARCH_ENGINE_ID ||
      "000888210889775888983:pqb3ch1ewhg";
    const query = customQuery || "artikel balita sehat";
    const countryCode = "ID";

    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${searchEngineId}&q=${encodeURIComponent(query)}&cr=${countryCode}`;

    try {
      const response = await axios.get(url, { timeout: 10000 });
      const items = response.data?.items || [];

      return items.map((item) => ({
        title: item.title,
        link: item.link,
        snippet: item.snippet,
      }));
    } catch (err) {
      logger.error("Error fetching Google Custom Search articles:", err.message);

      // Fallback: search local articles from database
      const localArticles = await this.db.artikel.findMany({
        take: 5,
        orderBy: { id: "desc" },
      });

      return localArticles.map((a) => ({
        title: a.judul,
        link: `/api/artikel/${a.id}`,
        snippet: a.content.substring(0, 150) + "...",
      }));
    }
  }
}

export default new AiService();
