const API_URL = "http://localhost:5000/api/cards";

const elements = {
  name: document.getElementById("name"),
  age: document.getElementById("age"),
  hobby: document.getElementById("hobby"),
  adjective: document.getElementById("adjective"),
  pluralNoun: document.getElementById("pluralNoun"),
  tone: document.getElementById("tone"),
  customMessage: document.getElementById("customMessage"),
  imageUrl: document.getElementById("imageUrl"),
  previewMessage: document.getElementById("previewMessage"),
  previewImage: document.getElementById("previewImage"),
  sName: document.getElementById("sName"),
  sAge: document.getElementById("sAge"),
  sHobby: document.getElementById("sHobby"),
  sAdjective: document.getElementById("sAdjective"),
  sPluralNoun: document.getElementById("sPluralNoun"),
  sTone: document.getElementById("sTone"),
  savedList: document.getElementById("savedList"),
  savedCount: document.getElementById("savedCount"),
  generateBtn: document.getElementById("generateBtn"),
  clearBtn: document.getElementById("clearBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  copyBtn: document.getElementById("copyBtn"),
};

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getFormData() {
  return {
    name: elements.name.value.trim(),
    age: elements.age.value.trim(),
    hobby: elements.hobby.value.trim(),
    adjective: elements.adjective.value.trim(),
    pluralNoun: elements.pluralNoun.value.trim(),
    tone: elements.tone.value,
    customMessage: elements.customMessage.value.trim(),
    imageUrl: elements.imageUrl.value.trim(),
  };
}

function buildMessage(data) {
  if (data.tone === "formal") {
    return `Dear <span class="highlight">${escapeHtml(data.name)}</span>, on the occasion of turning <span class="highlight">${escapeHtml(data.age)}</span>, we acknowledge your dedication to <span class="highlight">${escapeHtml(data.hobby)}</span> and your <span class="highlight">${escapeHtml(data.adjective)}</span> attitude. May your future be filled with fewer <span class="highlight">${escapeHtml(data.pluralNoun)}</span>. ${escapeHtml(data.customMessage || "Wishing you a wonderful day!")}`;
  }

  if (data.tone === "friendly") {
    return `Hey <span class="highlight">${escapeHtml(data.name)}</span>! You are now <span class="highlight">${escapeHtml(data.age)}</span>, still amazing at <span class="highlight">${escapeHtml(data.hobby)}</span>, and still wonderfully <span class="highlight">${escapeHtml(data.adjective)}</span>. Hope your year is full of joy and not too many <span class="highlight">${escapeHtml(data.pluralNoun)}</span>. ${escapeHtml(data.customMessage || "Have a great year ahead!")}`;
  }

  return `Dear <span class="highlight">${escapeHtml(data.name)}</span>, we proudly acknowledge you turning <span class="highlight">${escapeHtml(data.age)}</span>. Your commitment to <span class="highlight">${escapeHtml(data.hobby)}</span> and your <span class="highlight">${escapeHtml(data.adjective)}</span> energy have not gone unnoticed. Please avoid unnecessary <span class="highlight">${escapeHtml(data.pluralNoun)}</span>. ${escapeHtml(data.customMessage || "Let's celebrate in style!")}`;
}

function updatePreview() {
  const data = getFormData();

  elements.previewMessage.innerHTML = buildMessage({
    ...data,
    name: data.name || "Someone",
    age: data.age || "unknown age",
    hobby: data.hobby || "interesting things",
    adjective: data.adjective || "mysterious",
    pluralNoun: data.pluralNoun || "memories",
  });

  elements.previewImage.src =
    data.imageUrl || "https://via.placeholder.com/300x300?text=Preview";

  elements.sName.textContent = data.name || "-";
  elements.sAge.textContent = data.age || "-";
  elements.sHobby.textContent = data.hobby || "-";
  elements.sAdjective.textContent = data.adjective || "-";
  elements.sPluralNoun.textContent = data.pluralNoun || "-";
  elements.sTone.textContent = data.tone || "-";
}

elements.previewImage.addEventListener("error", () => {
  elements.previewImage.src = "https://via.placeholder.com/300x300?text=Image+Not+Found";
});

function validateForm(data) {
  if (!data.name || !data.age || !data.hobby || !data.adjective || !data.pluralNoun) {
    alert("Please fill all required fields");
    return false;
  }
  return true;
}

async function fetchCards() {
  try {
    const response = await fetch(API_URL);
    const cards = await response.json();
    renderSavedCards(cards);
  } catch (error) {
    console.error("Error fetching cards:", error);
  }
}

function renderSavedCards(cards) {
  elements.savedList.innerHTML = "";
  elements.savedCount.textContent = cards.length;

  if (cards.length === 0) {
    elements.savedList.innerHTML =
      '<div class="saved-card"><p>No saved cards yet.</p></div>';
    return;
  }

  cards.forEach((card) => {
    const cardElement = document.createElement("div");
    cardElement.className = "saved-card";
    cardElement.innerHTML = `
      <p>${buildMessage(card)}</p>
      <div class="saved-actions">
        <button class="btn-small" onclick="copySavedCard(${card.id})">Copy</button>
        <button class="btn-small" onclick="deleteSavedCard(${card.id})">Delete</button>
      </div>
    `;
    elements.savedList.appendChild(cardElement);
  });
}

async function generateCard(e) {
  e.preventDefault();

  const data = getFormData();

  if (!validateForm(data)) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to save card");
      return;
    }

    alert("Card saved successfully");
    fetchCards();
  } catch (error) {
    console.error("Error saving card:", error);
    alert("Server connection error");
  }
}

async function deleteSavedCard(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to delete card");
      return;
    }

    fetchCards();
  } catch (error) {
    console.error("Error deleting card:", error);
  }
}

async function clearAllCards() {
  try {
    const response = await fetch(API_URL, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to clear cards");
      return;
    }

    fetchCards();
  } catch (error) {
    console.error("Error clearing cards:", error);
  }
}

function clearForm() {
  elements.name.value = "";
  elements.age.value = "";
  elements.hobby.value = "";
  elements.adjective.value = "";
  elements.pluralNoun.value = "";
  elements.tone.value = "funny";
  elements.customMessage.value = "";
  elements.imageUrl.value = "";
  updatePreview();
}

function stripHtml(html) {
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.textContent || temp.innerText || "";
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    alert("Copied successfully!");
  } catch (error) {
    alert("Copy failed");
  }
}

function copyCurrentCard() {
  copyText(stripHtml(elements.previewMessage.innerHTML));
}

window.copySavedCard = async function (id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const card = await response.json();
    copyText(stripHtml(buildMessage(card)));
  } catch (error) {
    console.error("Error copying card:", error);
  }
};

window.deleteSavedCard = deleteSavedCard;

[
  elements.name,
  elements.age,
  elements.hobby,
  elements.adjective,
  elements.pluralNoun,
  elements.tone,
  elements.customMessage,
  elements.imageUrl,
].forEach((input) => input.addEventListener("input", updatePreview));

elements.generateBtn.addEventListener("click", generateCard);
elements.clearBtn.addEventListener("click", clearForm);
elements.clearAllBtn.addEventListener("click", clearAllCards);
elements.copyBtn.addEventListener("click", copyCurrentCard);

updatePreview();
fetchCards();