const entriesCount = document.querySelector("#entries-count");
const exitsCount = document.querySelector("#exits-count");
const activeCount = document.querySelector("#active-count");
const routesCount = document.querySelector("#routes-count");
const surveyAverage = document.querySelector("#survey-average");
const surveysTable = document.querySelector("#surveys-table");
const routesTable = document.querySelector("#routes-table");
const suggestionsTable = document.querySelector("#suggestions-table");
const supportTable = document.querySelector("#support-table");
const refreshButton = document.querySelector("#refresh-button");
const resetButton = document.querySelector("#reset-button");

function td(value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  return cell;
}

function emptyRow(table, colspan, message) {
  const row = document.createElement("tr");
  const cell = td(message);
  cell.colSpan = colspan;
  cell.className = "empty-cell";
  row.append(cell);
  table.replaceChildren(row);
}

function fillTable(table, rows, columns, emptyMessage) {
  if (!rows.length) {
    emptyRow(table, columns.length, emptyMessage);
    return;
  }

  const fragment = document.createDocumentFragment();
  rows.forEach((item) => {
    const row = document.createElement("tr");
    columns.forEach((column) => row.append(td(item[column] ?? "")));
    fragment.append(row);
  });

  table.replaceChildren(fragment);
}

function renderDashboard() {
  const data = AppStorage.read();

  entriesCount.textContent = data.metrics.entries;
  exitsCount.textContent = data.metrics.exits;
  activeCount.textContent = data.metrics.active;
  routesCount.textContent = data.routeRequests.length;

  const totalRating = data.surveys.reduce((sum, survey) => {
    return sum + Number(survey.clarity) + Number(survey.usefulness);
  }, 0);
  const average = data.surveys.length ? totalRating / (data.surveys.length * 2) : 0;
  surveyAverage.textContent = `Promedio: ${average.toFixed(1)}/5`;

  fillTable(
    surveysTable,
    data.surveys,
    ["date", "profile", "clarity", "usefulness", "comment"],
    "Aun no hay encuestas registradas."
  );
  fillTable(
    routesTable,
    data.routeRequests,
    ["date", "place", "origin", "mode"],
    "Aun no se han abierto rutas."
  );
  fillTable(
    suggestionsTable,
    data.suggestions,
    ["date", "name", "type", "message"],
    "Aun no hay sugerencias."
  );
  fillTable(
    supportTable,
    data.support,
    ["date", "contact", "type", "message"],
    "Aun no hay solicitudes."
  );
}

refreshButton.addEventListener("click", renderDashboard);

resetButton.addEventListener("click", () => {
  const confirmed = window.confirm("¿Seguro que quieres borrar todos los datos guardados?");
  if (!confirmed) {
    return;
  }

  AppStorage.reset();
  renderDashboard();
});

renderDashboard();
window.setInterval(renderDashboard, 5000);
