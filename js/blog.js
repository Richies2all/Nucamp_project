const postForm = document.querySelector("#postForm");
const postsContainer = document.querySelector("#posts");

// Store posts in this browser so they remain after refreshing the page.
let posts = JSON.parse(localStorage.getItem("activityBlogPosts") || "[]");

function savePosts() {
  localStorage.setItem("activityBlogPosts", JSON.stringify(posts));
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderPosts() {
  postsContainer.replaceChildren();

  if (posts.length === 0) {
    postsContainer.append(
      createTextElement("p", "empty-state", "No posts yet. Share the first one!")
    );
    return;
  }

  // Copy and reverse the array so newest posts appear first.
  [...posts].reverse().forEach((post) => {
    const article = document.createElement("article");
    article.className = "post";

    article.append(
      createTextElement("h3", "", post.title),
      createTextElement(
        "div",
        "post-meta",
        `By ${post.author} · ${new Date(post.createdAt).toLocaleString()}`
      ),
      createTextElement("p", "post-content", post.content)
    );

    const replySection = document.createElement("div");
    replySection.className = "reply-section";
    replySection.append(createTextElement("h4", "", "Replies"));

    if (!post.replies || post.replies.length === 0) {
      replySection.append(
        createTextElement("p", "post-meta", "No replies yet.")
      );
    } else {
      post.replies.forEach((reply) => {
        const replyElement = document.createElement("div");
        replyElement.className = "reply";

        replyElement.append(
          createTextElement("strong", "", reply.author),
          createTextElement(
            "div",
            "post-meta",
            new Date(reply.createdAt).toLocaleString()
          ),
          createTextElement("p", "reply-content", reply.content)
        );

        replySection.append(replyElement);
      });
    }

    const toggleReplyButton = document.createElement("button");
    toggleReplyButton.type = "button";
    toggleReplyButton.textContent = "Reply";

    const replyForm = document.createElement("form");
    replyForm.className = "reply-form";
    replyForm.hidden = true;

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Your name";

    const nameInput = document.createElement("input");
    nameInput.name = "replyAuthor";
    nameInput.maxLength = 60;
    nameInput.required = true;
    nameLabel.append(nameInput);

    const replyLabel = document.createElement("label");
    replyLabel.textContent = "Write a reply";

    const replyInput = document.createElement("textarea");
    replyInput.name = "replyContent";
    replyInput.maxLength = 2000;
    replyInput.required = true;
    replyLabel.append(replyInput);

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Post reply";

    replyForm.append(nameLabel, replyLabel, submitButton);

    toggleReplyButton.addEventListener("click", () => {
      replyForm.hidden = !replyForm.hidden;

      if (!replyForm.hidden) {
        nameInput.focus();
      }

      toggleReplyButton.textContent = replyForm.hidden
        ? "Reply"
        : "Cancel reply";
    });

    replyForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const author = nameInput.value.trim();
      const content = replyInput.value.trim();

      if (!author || !content) return;

      const originalPost = posts.find((item) => item.id === post.id);
      if (!originalPost) return;

      // Support posts saved before the replies property was added.
      if (!Array.isArray(originalPost.replies)) {
        originalPost.replies = [];
      }

      originalPost.replies.push({
        author,
        content,
        createdAt: new Date().toISOString()
      });

      savePosts();
      renderPosts();
    });

    replySection.append(toggleReplyButton, replyForm);
    article.append(replySection);

    // This was missing: add the completed post to the page.
    postsContainer.append(article);
  });
}

postForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(postForm);
  const author = formData.get("author").trim();
  const title = formData.get("title").trim();
  const content = formData.get("content").trim();

  if (!author || !title || !content) return;

  posts.push({
    id: crypto.randomUUID(),
    author,
    title,
    content,
    createdAt: new Date().toISOString(),
    replies: []
  });

  savePosts();
  postForm.reset();
  renderPosts();
});

renderPosts();