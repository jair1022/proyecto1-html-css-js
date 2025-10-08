const API_URL = "https://todoapitest.juansegaliz.com/todos";

const form = document.getElementById("todo-form");
const list = document.getElementById("todo-list");
const msg = document.getElementById("messages");
const idField = document.getElementById("id");
const title = document.getElementById("title");
const desc = document.getElementById("description");
const priority = document.getElementById("priority");
const dueAt = document.getElementById("dueAt");
const searchId = document.getElementById("searchId");

function showMsg(type, text) {
  msg.innerHTML = `<div class="msg-${type}">${text}</div>`;
  setTimeout(() => (msg.innerHTML = ""), 3000);
}

function renderRows(todos) {
  list.innerHTML = "";
  if (!todos.length) {
    list.innerHTML = "<tr><td colspan='6'>Sin registros</td></tr>";
    return;
  }
  todos.forEach((t) => {
    list.innerHTML += `
      <tr>
        <td>${t.id ?? ""}</td>
        <td>${t.title ?? ""}</td>
        <td>${t.description ?? ""}</td>
        <td>${t.priority ?? ""}</td>
        <td>${t.dueAt ? new Date(t.dueAt).toLocaleString() : ""}</td>
        <td>
          <button onclick="editItem(${t.id})">Editar</button>
          <button onclick="deleteItem(${t.id})">Eliminar</button>
        </td>
      </tr>`;
  });
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${res.status}`);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  return res.json();
}

async function loadAll() {
  try {
    const data = await fetchJSON(API_URL);
    const todos = Array.isArray(data)
      ? data
      : Array.isArray(data.data)
      ? data.data
      : [];
    renderRows(todos);
  } catch {
    showMsg("error", "Error al cargar la lista");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = priority.value.trim().toLowerCase();
  const num = p === "alta" ? 1 : p === "media" ? 2 : p === "baja" ? 3 : parseInt(p) || 1;

  const payload = {
    title: title.value.trim(),
    description: desc.value.trim(),
    priority: num,
    dueAt: dueAt.value ? new Date(dueAt.value).toISOString() : null,
  };

  if (!payload.title) return showMsg("warn", "El título es obligatorio");

  try {
    if (idField.value) {
      await fetchJSON(`${API_URL}/${idField.value}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showMsg("ok", "Actualizado correctamente");
    } else {
      await fetchJSON(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showMsg("ok", "Creado correctamente");
    }
    form.reset();
    idField.value = "";
    loadAll();
  } catch {
    showMsg("error", "Error al guardar");
  }
});

window.editItem = async function (id) {
  try {
    const data = await fetchJSON(`${API_URL}/${id}`);
    const todo = data?.data || data;
    if (!todo || !todo.id) return showMsg("warn", "No se pudo cargar el item");

    idField.value = todo.id;
    title.value = todo.title ?? "";
    desc.value = todo.description ?? "";
    priority.value = todo.priority ?? "";
    dueAt.value = todo.dueAt
      ? new Date(todo.dueAt).toISOString().slice(0, 16)
      : "";
    window.scrollTo(0, 0);
  } catch {
    showMsg("error", "Error al cargar item");
  }
};

window.deleteItem = async function (id) {
  if (!confirm("¿Eliminar este registro?")) return;
  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    showMsg("ok", "Eliminado");
    loadAll();
  } catch {
    showMsg("error", "Error al eliminar");
  }
};

document.getElementById("btn-search").addEventListener("click", async () => {
  const id = searchId.value.trim();
  if (!id) return showMsg("warn", "Escribe un ID");
  try {
    const data = await fetchJSON(`${API_URL}/${id}`);
    const todo = data?.data || data;
    if (todo && todo.id) {
      renderRows([todo]);
      showMsg("ok", "Resultado encontrado");
    } else {
      renderRows([]);
      showMsg("warn", "No encontrado");
    }
  } catch {
    renderRows([]);
    showMsg("error", "Error buscando");
  }
});

document.getElementById("btn-all").addEventListener("click", loadAll);

loadAll();
