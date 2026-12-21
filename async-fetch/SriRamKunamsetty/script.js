const form = document.getElementById("search-form");
const input = document.getElementById("username-input");
const button = document.getElementById("search-button");

const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const errorMessageEl = document.getElementById("error-message");
const cardEl = document.getElementById("profile-card");

const avatarEl = document.getElementById("avatar");
const displayNameEl = document.getElementById("display-name");
const handleEl = document.getElementById("handle");
const bioEl = document.getElementById("bio");
const reposCountEl = document.getElementById("repos-count");
const followersCountEl = document.getElementById("followers-count");
const profileLinkEl = document.getElementById("profile-link");

function showLoading(isLoading) {
  loadingEl.classList.toggle("hidden", !isLoading);
  button.disabled = isLoading;
  button.textContent = isLoading ? "Searching..." : "Search";
}

function showError(message) {
  cardEl.classList.add("hidden");
  errorMessageEl.textContent = message;
  errorEl.classList.remove("hidden");
}

function clearError() {
  errorMessageEl.textContent = "";
  errorEl.classList.add("hidden");
}

function renderProfile(user) {
  avatarEl.src = user.avatar_url;
  avatarEl.alt = `${user.login}'s GitHub avatar`;

  displayNameEl.textContent = user.name || user.login;
  handleEl.textContent = `@${user.login}`;

  if (user.bio) {
    bioEl.textContent = user.bio;
    bioEl.classList.remove("empty");
  } else {
    bioEl.textContent = "No bio available.";
    bioEl.classList.add("empty");
  }

  reposCountEl.textContent = String(user.public_repos ?? 0);
  followersCountEl.textContent = String(user.followers ?? 0);
  profileLinkEl.href = user.html_url;

  clearError();
  cardEl.classList.remove("hidden");
}

async function fetchGitHubUser(username) {
  const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`User "${username}" was not found on GitHub.`);
    }
    if (response.status === 403) {
      throw new Error("GitHub API rate limit reached. Please wait a bit and try again.");
    }
    throw new Error(`Unable to load profile (HTTP ${response.status}).`);
  }

  return response.json();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = input.value.trim();

  if (!username) {
    showError("Please enter a GitHub username before searching.");
    return;
  }

  clearError();
  cardEl.classList.add("hidden");
  showLoading(true);

  try {
    const user = await fetchGitHubUser(username);
    renderProfile(user);
  } catch (error) {
    const message =
      error instanceof TypeError
        ? "Network error. Check your internet connection and try again."
        : error.message;
    showError(message);
  } finally {
    showLoading(false);
  }
});
