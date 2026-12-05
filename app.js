const imageUrl = (id, width = 700) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

const demoListings = [
  { id: "coffee-table", title: "Oak coffee table", price: 8500, category: "Home & living", location: "Nairobi", seller: "Amina", condition: "Pre-loved", image: imageUrl("photo-1555041469-a586c61ea9bc"), description: "A clean-lined coffee table with warm timber tones. Sample listing for the Gekomba prototype." },
  { id: "phone", title: "Smartphone, 128GB", price: 18500, category: "Phones & tech", location: "Mombasa", seller: "Brian", condition: "Pre-loved", image: imageUrl("photo-1511707171634-5f897ff02aa9"), description: "A sample phone listing used to demonstrate search and local discovery." },
  { id: "headphones", title: "Wireless headphones", price: 4200, category: "Phones & tech", location: "Nairobi", seller: "Miriam", condition: "Like new", image: imageUrl("photo-1505740420928-5e560c06d30e"), description: "A demo listing with an illustrative price and seller name." },
  { id: "sneakers", title: "Everyday sneakers", price: 3600, category: "Fashion", location: "Kisumu", seller: "Kevin", condition: "Pre-loved", image: imageUrl("photo-1542291026-7eec264c27ff"), description: "A bright pair for everyday wear. This item is sample content only." },
  { id: "camera", title: "Mirrorless camera", price: 42500, category: "Phones & tech", location: "Nairobi", seller: "Wanjiku", condition: "Pre-loved", image: imageUrl("photo-1516035069371-29a1b244cc32"), description: "Illustrative camera listing for exploring Gekomba's demo marketplace." },
  { id: "bike", title: "City commuter bicycle", price: 12900, category: "Sports & outdoors", location: "Nakuru", seller: "Peter", condition: "Pre-loved", image: imageUrl("photo-1485965120184-e220f721d03e"), description: "A sample bicycle listing. No purchase or seller contact is available." },
  { id: "chair", title: "Accent lounge chair", price: 11200, category: "Home & living", location: "Eldoret", seller: "Njeri", condition: "Pre-loved", image: imageUrl("photo-1503602642458-232111445657"), description: "A sample home listing to show how items can be browsed by location." },
  { id: "watch", title: "Classic wristwatch", price: 5500, category: "Fashion", location: "Mombasa", seller: "Omar", condition: "Like new", image: imageUrl("photo-1524592094714-0f0654e20314"), description: "A demonstration listing with fictional seller and pricing details." },
  { id: "lamp", title: "Desk lamp", price: 2400, category: "Home & living", location: "Kisumu", seller: "Faith", condition: "Pre-loved", image: imageUrl("photo-1507473885765-e6ed057f782c"), description: "A demo item for the local home and living category." },
  { id: "football", title: "Match-day football", price: 1800, category: "Sports & outdoors", location: "Nairobi", seller: "Sam", condition: "New", image: imageUrl("photo-1614632537423-1e6c2e7e0b0c"), description: "Sample listing for sports and outdoor goods." },
  { id: "stroller", title: "Compact travel stroller", price: 7900, category: "Kids & family", location: "Nakuru", seller: "Joy", condition: "Pre-loved", image: imageUrl("photo-1591348278863-a8fb3887e2aa"), description: "A sample family listing. The seller and details are illustrative." },
  { id: "kikoy", title: "Colourful woven throw", price: 2800, category: "Home & living", location: "Mombasa", seller: "Zawadi", condition: "New", image: imageUrl("photo-1600210492486-724fe5c67fb0"), description: "A bright textile shown as illustrative content, not a real seller listing." },
];

const storageKeys = { saved: "gekomba-saved-v1", added: "gekomba-added-v1" };
const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search-input");
const locationSelect = document.querySelector("#location-select");
const sortSelect = document.querySelector("#sort-select");
const savedFilter = document.querySelector("#saved-filter");
const savedCount = document.querySelector("#saved-count");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const activeFilters = document.querySelector("#active-filters");
const filterSummary = document.querySelector("#filter-summary");
const toast = document.querySelector("#toast");
const listingDialog = document.querySelector("#listing-dialog");
const detailDialog = document.querySelector("#detail-dialog");

let activeCategory = "all";
let savedOnly = false;
let toastTimer;
let savedIds = readArray(storageKeys.saved);
let addedListings = readArray(storageKeys.added);

function readArray(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast("This browser couldn't save your changes. Your demo still works for this visit.");
  }
}

function getListings() {
  return [...addedListings, ...demoListings];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatPrice(price) {
  return `KSh ${Number(price).toLocaleString("en-KE")}`;
}

function getVisibleListings() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const location = locationSelect.value;
  let matches = getListings().filter((listing) => {
    const matchesText = !query ||
      `${listing.title} ${listing.category} ${listing.location} ${listing.description || ""}`.toLocaleLowerCase().includes(query);
    const matchesLocation = location === "all" || listing.location === location;
    const matchesCategory = activeCategory === "all" || listing.category === activeCategory;
    const matchesSaved = !savedOnly || savedIds.includes(listing.id);
    return matchesText && matchesLocation && matchesCategory && matchesSaved;
  });

  if (sortSelect.value === "price-low") matches.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-high") matches.sort((a, b) => b.price - a.price);
  return matches;
}

function cardTemplate(listing) {
  const saved = savedIds.includes(listing.id);
  return `
    <article class="product-card">
      <div class="product-card__image">
        <button class="product-card__view" type="button" data-open="${escapeHtml(listing.id)}" aria-label="View ${escapeHtml(listing.title)} details">
          <img src="${escapeHtml(listing.image)}" alt="" loading="lazy">
        </button>
        <span class="product-card__tag">${listing.isUserAdded ? "Your demo" : "Demo find"}</span>
        <button class="favorite-button" type="button" data-save="${escapeHtml(listing.id)}" aria-label="${saved ? "Remove from" : "Add to"} saved listings" aria-pressed="${saved}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.75h11v15l-5.5-3.5-5.5 3.5z"/></svg>
        </button>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta"><span>${escapeHtml(listing.category)}</span><span class="product-card__location">${escapeHtml(listing.location)}</span></div>
        <h3 title="${escapeHtml(listing.title)}">${escapeHtml(listing.title)}</h3>
        <div class="product-card__price">${formatPrice(listing.price)}</div>
        <div class="product-card__seller"><span class="seller-dot" aria-hidden="true">${escapeHtml(listing.seller.slice(0, 1).toUpperCase())}</span><span>${escapeHtml(listing.seller)} · ${escapeHtml(listing.condition || "Demo listing")}</span></div>
      </div>
    </article>`;
}

function render() {
  const visible = getVisibleListings();
  grid.innerHTML = visible.map(cardTemplate).join("");
  grid.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
  resultsCount.textContent = `${visible.length} ${visible.length === 1 ? "sample find" : "sample finds"}`;
  savedCount.textContent = String(savedIds.length);
  savedFilter.setAttribute("aria-pressed", String(savedOnly));

  const filters = [];
  if (activeCategory !== "all") filters.push(activeCategory);
  if (locationSelect.value !== "all") filters.push(locationSelect.value);
  if (searchInput.value.trim()) filters.push(`“${searchInput.value.trim()}”`);
  if (savedOnly) filters.push("saved");
  activeFilters.hidden = filters.length === 0;
  filterSummary.textContent = filters.length ? `Showing ${filters.join(" · ")}` : "";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("toast--visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("toast--visible"), 3000);
}

function resetFilters() {
  searchInput.value = "";
  locationSelect.value = "all";
  activeCategory = "all";
  savedOnly = false;
  document.querySelectorAll(".category-chip").forEach((chip) => {
    const isActive = chip.dataset.category === "all";
    chip.classList.toggle("category-chip--active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
  render();
}

function openListingDialog() {
  document.querySelector("#form-message").textContent = "";
  listingDialog.showModal();
  listingDialog.querySelector('input[name="title"]').focus();
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
}

function openDetails(id) {
  const listing = getListings().find((item) => item.id === id);
  if (!listing) return;
  document.querySelector("#detail-content").innerHTML = `
    <div class="detail-content__image"><img src="${escapeHtml(listing.image)}" alt="${escapeHtml(listing.title)}"></div>
    <div class="detail-content__copy">
      <span class="section-kicker">DEMO LISTING · ${escapeHtml(listing.category)}</span>
      <h2 id="detail-title">${escapeHtml(listing.title)}</h2>
      <div class="detail-content__price">${formatPrice(listing.price)}</div>
      <div class="detail-content__location">${escapeHtml(listing.location)} · ${escapeHtml(listing.condition || "Demo listing")}</div>
      <p class="detail-content__description">${escapeHtml(listing.description || "A sample listing created in this browser.")}</p>
      <div class="detail-content__notice">This is sample content, not a real offer. Seller contact and purchase are not connected in this prototype.</div>
    </div>`;
  detailDialog.showModal();
}

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  savedOnly = false;
  render();
  document.querySelector("#discover").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", () => { savedOnly = false; render(); });
locationSelect.addEventListener("change", () => { savedOnly = false; render(); });
sortSelect.addEventListener("change", render);

document.querySelector("#category-rail").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  savedOnly = false;
  document.querySelectorAll(".category-chip").forEach((item) => {
    const isActive = item === chip;
    item.classList.toggle("category-chip--active", isActive);
    item.setAttribute("aria-pressed", String(isActive));
  });
  render();
  document.querySelector("#discover").scrollIntoView({ behavior: "smooth", block: "start" });
});

savedFilter.addEventListener("click", () => {
  savedOnly = !savedOnly;
  render();
  document.querySelector("#discover").scrollIntoView({ behavior: "smooth", block: "start" });
});

grid.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) {
    const id = saveButton.dataset.save;
    savedIds = savedIds.includes(id) ? savedIds.filter((savedId) => savedId !== id) : [...savedIds, id];
    saveArray(storageKeys.saved, savedIds);
    render();
    showToast(savedIds.includes(id) ? "Saved to this browser." : "Removed from saved listings.");
    return;
  }
  const openTarget = event.target.closest("[data-open]");
  if (openTarget) openDetails(openTarget.dataset.open);
});

document.querySelector("#clear-filters").addEventListener("click", resetFilters);
document.querySelector("#empty-clear").addEventListener("click", resetFilters);
document.querySelector("#show-all").addEventListener("click", resetFilters);
document.querySelector("#open-listing").addEventListener("click", openListingDialog);
document.querySelector("#open-listing-bottom").addEventListener("click", openListingDialog);
document.querySelector("#close-dialog").addEventListener("click", () => closeDialog(listingDialog));
document.querySelector("#close-detail").addEventListener("click", () => closeDialog(detailDialog));

listingDialog.addEventListener("click", (event) => {
  if (event.target === listingDialog) closeDialog(listingDialog);
});
detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) closeDialog(detailDialog);
});

document.querySelector("#listing-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const category = String(formData.get("category"));
  const fallbackImage = demoListings.find((listing) => listing.category === category)?.image || demoListings[0].image;
  const listing = {
    id: `user-${Date.now()}`,
    title: String(formData.get("title")).trim(),
    price: Number(formData.get("price")),
    category,
    location: String(formData.get("location")),
    seller: "You",
    condition: "Demo listing",
    image: fallbackImage,
    description: String(formData.get("description")).trim() || "A demo listing created in this browser.",
    isUserAdded: true,
  };
  if (!listing.title || !Number.isFinite(listing.price) || listing.price <= 0) return;
  addedListings = [listing, ...addedListings];
  saveArray(storageKeys.added, addedListings);
  form.reset();
  closeDialog(listingDialog);
  resetFilters();
  showToast("Demo listing added in this browser. It isn't published online.");
  document.querySelector("#discover").scrollIntoView({ behavior: "smooth" });
});

render();
