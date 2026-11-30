const generateButton = document.querySelector("#new-quote");
const currentQuote = document.querySelector("#current-quote");
const historyList = document.querySelector("#history-list");
const historyCount = document.querySelector("#history-count");
const statusEl = document.querySelector("#status");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

function renderCurrentQuote(item) {
  currentQuote.replaceChildren();
  const mark = document.createElement("div");
  mark.className = "quote-mark";
  mark.textContent = "“";
  const quote = document.createElement("p");
  quote.className = "quote-text";
  quote.textContent = item.quote;
  const author = document.createElement("p");
  author.className = "quote-author";
  author.textContent = `— ${item.author}`;
  currentQuote.append(mark, quote, author);
}

async function loadHistory() {
  try {
    const response = await fetch("/api/history");
    if (!response.ok) throw new Error("Unable to load quote history.");
    renderHistory(await response.json());
  } catch (error) {
    historyList.innerHTML = '<div class="empty-state">Could not load history. Refresh the page to try again.</div>';
  }
}

function renderHistory(items) {
  historyCount.textContent = items.length;
  if (!items.length) {
    historyList.innerHTML = '<div class="empty-state">Your saved quotes will appear here after you generate one.</div>';
    return;
  }
  historyList.replaceChildren();
  items.forEach(item => {
    const card = document.createElement("article");
    card.className = "history-item";
    const quote = document.createElement("p");
    quote.className = "history-quote";
    quote.textContent = `“${item.quote}”`;
    const author = document.createElement("div");
    author.className = "history-author";
    author.textContent = `— ${item.author}`;
    const date = document.createElement("time");
    date.className = "history-date";
    date.textContent = formatDate(item.saved_at);
    card.append(quote, author, date);
    historyList.append(card);
  });
}

generateButton.addEventListener("click", async () => {
  generateButton.disabled = true;
  generateButton.innerHTML = '<span class="button-icon">↻</span> Getting a quote…';
  setStatus("");
  try {
    const response = await fetch("/api/quote", { method: "POST" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not fetch a quote.");
    renderCurrentQuote(result);
    await loadHistory();
    setStatus("New quote fetched and saved to your history.");
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = '<span class="button-icon">↻</span> Generate New Quote';
  }
});

loadHistory();
