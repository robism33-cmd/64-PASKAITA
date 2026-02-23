const apiComments = "http://localhost:3003/comments";

const addBtn = document.getElementById("addcommentBtn");
const nameInput = document.getElementById("nameSurname");
const avatarUrlInput = document.getElementById("avatarUrl");
const avatarPreview = document.getElementById("avatarPreview");
const commentInput = document.getElementById("commentText");
const commentsList = document.getElementById("commentsList");

document.addEventListener("DOMContentLoaded", loadComments);

// Avatar preview
avatarUrlInput.addEventListener("input", () => {
  avatarPreview.src =
    avatarUrlInput.value.trim() || "https://i.pravatar.cc/80?img=12";
});

// Pridėti komentarą
addBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const text = commentInput.value.trim();
  const avatar = avatarUrlInput.value.trim() || avatarPreview.src;

  if (!name || !text) {
    alert("Įvesk vardą pavardę ir komentarą.");
    return;
  }

  const newComment = {
    name,
    avatar,
    text,
    createdAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(apiComments, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newComment),
    });
    if (!res.ok) throw new Error("POST nepavyko");

    commentInput.value = "";
    await loadComments();
  } catch (e) {
    alert("Nepavyko įrašyti. Ar paleistas json-server?");
    console.error(e);
  }
});

// Užkrauti komentarus
async function loadComments() {
  try {
    const res = await fetch(apiComments);
    if (!res.ok) throw new Error("GET nepavyko");

    const data = await res.json();
    commentsList.innerHTML = "";

    data
      .slice()
      .reverse()
      .forEach((c) => {
        commentsList.appendChild(renderComment(c));
      });
  } catch (e) {
    commentsList.innerHTML =
      "<p>Nepavyko užkrauti komentarų. Ar paleistas json-server?</p>";
    console.error(e);
  }
}

function renderComment(c) {
  const wrap = document.createElement("div");
  wrap.className = "comment";
  wrap.dataset.id = c.id;

  wrap.innerHTML = `
    <div class="head">
      <img class="avatar" src="${escapeHtml(c.avatar)}" alt="avatar" />
      <div class="meta">
        <div class="name">${escapeHtml(c.name)}</div>
        <div class="date">${new Date(c.createdAt).toLocaleString("lt-LT")}</div>
      </div>

      <div class="actions">
        <button class="btn btn-edit">Redaguoti</button>
        <button class="btn btn-delete">Ištrinti</button>
      </div>
    </div>

    <div class="text">${escapeHtml(c.text)}</div>
  `;

  // DELETE
  wrap.querySelector(".btn-delete").addEventListener("click", async () => {
    await deleteComment(c.id);
  });

  // EDIT
  wrap.querySelector(".btn-edit").addEventListener("click", () => {
    startEdit(wrap, c);
  });

  return wrap;
}

function startEdit(wrap, c) {
  const textDiv = wrap.querySelector(".text");
  const actions = wrap.querySelector(".actions");

  // Jeigu jau edit mode — nieko nedarom
  if (wrap.querySelector(".edit-area")) return;

  const textarea = document.createElement("textarea");
  textarea.className = "edit-area";
  textarea.value = c.text;

  // Pakeičiam text į textarea
  textDiv.replaceWith(textarea);

  // Pakeičiam mygtukus į Save/Cancel
  actions.innerHTML = `
    <button class="btn btn-save">Išsaugoti</button>
    <button class="btn btn-cancel">Atšaukti</button>
  `;

  actions.querySelector(".btn-cancel").addEventListener("click", () => {
    // grąžinam atgal tekstą
    const back = document.createElement("div");
    back.className = "text";
    back.textContent = c.text;

    textarea.replaceWith(back);

    // grąžinam mygtukus
    actions.innerHTML = `
      <button class="btn btn-edit">Redaguoti</button>
      <button class="btn btn-delete">Ištrinti</button>
    `;

    actions.querySelector(".btn-delete").addEventListener("click", async () => {
      await deleteComment(c.id);
    });

    actions.querySelector(".btn-edit").addEventListener("click", () => {
      startEdit(wrap, c);
    });
  });

  actions.querySelector(".btn-save").addEventListener("click", async () => {
    const newText = textarea.value.trim();
    if (!newText) {
      alert("Komentaras negali būti tuščias.");
      return;
    }

    await updateComment(c.id, newText);
  });
}

async function updateComment(id, newText) {
  try {
    const res = await fetch(`${apiComments}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newText }),
    });

    if (!res.ok) throw new Error("PATCH nepavyko");
    await loadComments();
  } catch (e) {
    alert("Nepavyko išsaugoti pakeitimų.");
    console.error(e);
  }
}

async function deleteComment(id) {
  if (!confirm("Ar tikrai ištrinti šį įrašą?")) return;

  try {
    const res = await fetch(`${apiComments}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("DELETE nepavyko");
    await loadComments();
  } catch (e) {
    alert("Nepavyko ištrinti.");
    console.error(e);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
