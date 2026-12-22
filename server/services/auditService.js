import axios from "axios";
import * as cheerio from "cheerio";
import http from "node:http";
import https from "node:https";
import { beforeRedirect, safeLookup, validateUrl } from "../utils/validateUrl.js";

const httpAgent = new http.Agent({ lookup: safeLookup });
const httpsAgent = new https.Agent({ lookup: safeLookup });

export const analyzeWebsite = async (url) => {
    // Validate URL
    validateUrl(url);

    const startTime = Date.now();

    try {
        const response = await axios.get(url, {
            timeout: 10000,
            maxRedirects: 5,
            maxContentLength: 5 * 1024 * 1024, // 5 MB is plenty for an HTML page
            httpAgent,
            httpsAgent,
            beforeRedirect,
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml",
                "Accept-Language": "en-US,en;q=0.9",
            },
        });

        const endTime = Date.now();

        // Check whether response is HTML
        const contentType = response.headers["content-type"] || "";

        if (!contentType.includes("text/html")) {
            throw new Error("URL does not point to an HTML page.");
        }

        const page = parseHtml(response.data);

        return {
            success: true,
            url,
            status: response.status,
            responseTime: endTime - startTime,
            ...page,
        };
    } catch (error) {
        if (error.response) {
            throw new Error(
                `Website returned HTTP ${error.response.status}`
            );
        }

        if (error.code === "ECONNABORTED") {
            throw new Error("Request timed out.");
        }

        if (error.code === "ENOTFOUND") {
            throw new Error("Website could not be found.");
        }

        if (error.code === "ECONNREFUSED") {
            throw new Error("Connection refused by the server.");
        }

        throw new Error(error.message || "Unable to fetch website.");
    }
};

/** Extracts the SEO signals from an HTML document. Pure function, so it can be unit-tested. */
export function parseHtml(html) {
    const $ = cheerio.load(html);

    // Extract title
    const title = $("title").text().trim() || "Not Available";

    // Extract meta description
    const metaDescription =
        $('meta[name="description"]').attr("content")?.trim() ||
        "Not Available";

    // Count H1 tags
    const h1Count = $("h1").length;

    // Count images without alt attribute
    const totalImages = $("img").length;
    
    const missingAltImages = $("img")
        // alt="" is valid for decorative images; only a missing attribute counts
        .filter((_, img) => $(img).attr("alt") === undefined)
        .length;

    // Calculate approximate word count (visible text only)
    $("script, style, noscript, template").remove();
    const bodyText = $("body")
        .text()
        .replace(/\s+/g, " ")
        .trim();

    const wordCount = bodyText ? bodyText.split(" ").length : 0;

    return { title, metaDescription, h1Count, totalImages, missingAltImages, wordCount };
}
