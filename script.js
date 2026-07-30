const places = {
  cerro: {
    kicker: "Punto 1",
    title: "Cerro El Picacho",
    description:
      "Espacio natural ideal para caminatas, contemplacion del paisaje y actividades de autocuidado relacionadas con zonas verdes.",
    type: "Naturaleza y movimiento",
    activity: "Caminata saludable",
    query: "Cerro El Picacho, Medellin, Colombia"
  },
  palo: {
    kicker: "Punto 2",
    title: "Parque El Palo",
    description:
      "Lugar comunitario con teatro al aire libre que puede fortalecer encuentros culturales, actividades recreativas y experiencias de bienestar barrial.",
    type: "Cultura y comunidad",
    activity: "Encuentro cultural",
    query: "Parque El Palo Picachito, Medellin, Colombia"
  },
  comunidad: {
    kicker: "Punto 3",
    title: "Actividades comunitarias",
    description:
      "Agenda organizada para difundir talleres, horarios, clases y espacios saludables que hoy se conocen principalmente por voz a voz.",
    type: "Participacion local",
    activity: "Talleres y autocuidado",
    query: "Picachito, Medellin, Colombia"
  }
};

let selectedPlaceKey = "cerro";
let currentOrigin = "";

const pins = document.querySelectorAll(".map-pin");
const placeKicker = document.querySelector("#place-kicker");
const placeTitle = document.querySelector("#place-title");
const placeDescription = document.querySelector("#place-description");
const placeType = document.querySelector("#place-type");
const placeActivity = document.querySelector("#place-activity");
const placeQuery = document.querySelector("#place-query");
const routeForm = document.querySelector("#route-form");
const originInput = document.querySelector("#origin");
const travelMode = document.querySelector("#travel-mode");
const locationButton = document.querySelector("#location-button");
const openPlaceButton = document.querySelector("#open-place-button");
const completeRouteButton = document.querySelector("#complete-route-button");
const routeResult = document.querySelector("#route-result");
const surveyForm = document.querySelector("#survey-form");
const surveyResult = document.querySelector("#survey-result");
const suggestionForm = document.querySelector("#suggestion-form");
const suggestionResult = document.querySelector("#suggestion-result");
const supportForm = document.querySelector("#support-form");
const supportResult = document.querySelector("#support-result");

function updatePlace(placeKey) {
  const place = places[placeKey];
  selectedPlaceKey = placeKey;

  pins.forEach((pin) => {
    pin.classList.toggle("active", pin.dataset.place === placeKey);
  });

  placeKicker.textContent = place.kicker;
  placeTitle.textContent = place.title;
  placeDescription.textContent = place.description;
  placeType.textContent = place.type;
  placeActivity.textContent = place.activity;
  placeQuery.textContent = place.query;
}

function mapsUrl(destination, origin = "", mode = "walking") {
  const params = new URLSearchParams({
    api: "1",
    destination,
    travelmode: mode
  });

  if (origin.trim()) {
    params.set("origin", origin.trim());
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function openMaps(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

pins.forEach((pin) => {
  pin.addEventListener("click", () => updatePlace(pin.dataset.place));
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    routeResult.textContent = "Tu navegador no permite obtener ubicacion.";
    return;
  }

  routeResult.textContent = "Buscando tu ubicacion...";
  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentOrigin = `${position.coords.latitude},${position.coords.longitude}`;
      originInput.value = "Mi ubicacion actual";
      routeResult.textContent = "Ubicacion lista. Ya puedes abrir la ruta.";
    },
    () => {
      routeResult.textContent = "No se pudo obtener la ubicacion. Escribe un punto de salida.";
    },
    { enableHighAccuracy: true, timeout: 9000 }
  );
});

routeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const place = places[selectedPlaceKey];
  const typedOrigin = originInput.value === "Mi ubicacion actual" ? currentOrigin : originInput.value;

  AppStorage.addRouteRequest({
    place: place.title,
    origin: typedOrigin || "Sin origen",
    mode: travelMode.value
  });

  openMaps(mapsUrl(place.query, typedOrigin, travelMode.value));
  routeResult.textContent = `Ruta abierta hacia ${place.title}.`;
});

openPlaceButton.addEventListener("click", () => {
  const place = places[selectedPlaceKey];
  const params = new URLSearchParams({ api: "1", query: place.query });
  AppStorage.addRouteRequest({
    place: place.title,
    origin: "Vista directa del punto",
    mode: "mapa"
  });
  openMaps(`https://www.google.com/maps/search/?${params.toString()}`);
});

completeRouteButton.addEventListener("click", () => {
  const params = new URLSearchParams({
    api: "1",
    origin: places.cerro.query,
    destination: places.comunidad.query,
    waypoints: places.palo.query,
    travelmode: "walking"
  });

  AppStorage.addRouteRequest({
    place: "Ruta completa Picachito",
    origin: "Cerro El Picacho",
    mode: "walking"
  });
  openMaps(`https://www.google.com/maps/dir/?${params.toString()}`);
});

surveyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = formValues(surveyForm);

  AppStorage.addSurvey({
    profile: values.profile,
    clarity: Number(values.clarity),
    usefulness: Number(values.usefulness),
    comment: values.comment.trim() || "Sin comentario"
  });

  surveyForm.reset();
  surveyResult.textContent = "Encuesta enviada. Ya aparece en monitoreo.";
});

suggestionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = formValues(suggestionForm);

  AppStorage.addSuggestion({
    name: values.name.trim() || "Anonimo",
    type: values.type,
    message: values.message.trim()
  });

  suggestionForm.reset();
  suggestionResult.textContent = "Sugerencia enviada correctamente.";
});

supportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = formValues(supportForm);

  AppStorage.addSupport({
    contact: values.contact.trim() || "Sin contacto",
    type: values.type,
    message: values.message.trim()
  });

  supportForm.reset();
  supportResult.textContent = "Solicitud registrada para seguimiento.";
});

AppStorage.trackVisit();
