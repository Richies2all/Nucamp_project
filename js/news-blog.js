import "dotenv";
const apiKey = process.env.NEWS_API_KEY; 


const countrySelect = document.querySelector("#country");
const categorySelect = document.querySelector("#category");
const loadButton = document.querySelector("#loadNews");
const newsDiv = document.querySelector("#news");
const statusDiv = document.querySelector("#status");

// Fetch news from NewsAPI

async function fetchNews() {

    const country = countrySelect.value;
    const category = categorySelect.value;

    const params = new URLSearchParams({
        country: country,
        category: category,
        apiKey: apiKey
    });

    const url =
        `https://newsapi.org/v2/top-headlines?${params}`;

    try {
        statusDiv.textContent = "Loading news...";
        loadButton.disabled = true;
        newsDiv.replaceChildren();

        const response = await fetch(url);
        const data = await response.json();

        console.log("NewsAPI response:", data);

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to retrieve news"
            );
        }

        displayNews(data.articles || [], category);

        statusDiv.textContent = data.articles?.length
            ? `${data.articles.length} articles found.`
            : "No articles found.";

    } catch (error) {

        console.error("Error fetching news:", error);

        statusDiv.textContent = "Error loading news: " + error.message;

    } finally {
        loadButton.disabled = false;
    }
}

// Display news articles

function displayNews(articles, category) {
    newsDiv.replaceChildren();
    if (articles.length === 0) {
        newsDiv.textContent =
            "No news articles available.";
        return;
    }

    articles.forEach(article => {
        const articleDiv = document.createElement("article");
        articleDiv.className = "article-card";

        // News source

        const source = document.createElement("h3");
        source.textContent = article.source?.name || "Unknown source";
        articleDiv.appendChild(source);

        // Category

        const categoryLabel = document.createElement("p");

        categoryLabel.textContent =`Category: ${category}`;
        articleDiv.appendChild(categoryLabel);

        // Headline

        const title = document.createElement("h4");
        const titleLink = document.createElement("a");

        titleLink.href = article.url || "#";
        titleLink.textContent = article.title || "Untitled";
        titleLink.target = "_blank";
        titleLink.rel = "noopener noreferrer";

        title.appendChild(titleLink);
        articleDiv.appendChild(title);

        // Image

        if (article.urlToImage) {

            const image = document.createElement("img");

            image.src = article.urlToImage;
            image.alt = article.title || "News image";
            image.width = 200;
            image.loading = "lazy";

            articleDiv.appendChild(image);

        }

        // Author

        const author = document.createElement("p");

        author.textContent = `Author: ${article.author || "Unknown author"}`;

        articleDiv.appendChild(author);

        // Date of publication

         const publishedAt = document.createElement('div'); 
         const date = new Date(article.publishedAt).toISOString().slice(0, 10);
         publishedAt.textContent = "Date of publication: " + date; 
         articleDiv.appendChild(publishedAt);

        // Description

        const description = document.createElement("p");

        description.textContent = article.description || "No description available.";

        articleDiv.appendChild(description);
        newsDiv.appendChild(articleDiv);

    });

}

// Load button event listener

loadButton.addEventListener("click", fetchNews);

// Automatically load news when page opens

fetchNews();
