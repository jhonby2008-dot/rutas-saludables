const STORAGE_KEY = "picachitoWellnessData";

const emptyData = {
  metrics: {
    entries: 0,
    exits: 0,
    active: 0
  },
  sessions: {},
  routeRequests: [],
  surveys: [],
  suggestions: [],
  support: []
};

function readData() {
  try {
    return {
      ...JSON.parse(JSON.stringify(emptyData)),
      ...JSON.parse(localStorage.getItem(STORAGE_KEY))
    };
  } catch {
    return JSON.parse(JSON.stringify(emptyData));
  }
}

function writeData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function nowLabel() {
  return new Date().toLocaleString("es-CO", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function refreshActive(data) {
  const currentTime = Date.now();
  const activeSessions = Object.entries(data.sessions).filter(([, session]) => {
    return currentTime - session.lastSeen < 45000 && !session.closed;
  });

  data.sessions = Object.fromEntries(activeSessions);
  data.metrics.active = activeSessions.length;
  return data;
}

function pushItem(collection, item) {
  const data = readData();
  data[collection].unshift({
    id: createId(collection),
    date: nowLabel(),
    ...item
  });
  writeData(data);
}

const AppStorage = {
  read() {
    const data = refreshActive(readData());
    writeData(data);
    return data;
  },

  reset() {
    writeData(JSON.parse(JSON.stringify(emptyData)));
  },

  trackVisit() {
    const sessionKey = "picachitoSessionId";
    let sessionId = sessionStorage.getItem(sessionKey);
    const data = readData();

    if (!sessionId) {
      sessionId = createId("session");
      sessionStorage.setItem(sessionKey, sessionId);
      data.metrics.entries += 1;
    } else if (!data.sessions[sessionId] || data.sessions[sessionId].closed) {
      data.metrics.entries += 1;
    }

    data.sessions[sessionId] = {
      lastSeen: Date.now(),
      closed: false
    };

    refreshActive(data);
    writeData(data);

    const heartbeat = window.setInterval(() => {
      const currentData = readData();
      if (currentData.sessions[sessionId]) {
        currentData.sessions[sessionId].lastSeen = Date.now();
        currentData.sessions[sessionId].closed = false;
        refreshActive(currentData);
        writeData(currentData);
      }
    }, 15000);

    const registerExit = () => {
      const currentData = readData();
      if (currentData.sessions[sessionId] && !currentData.sessions[sessionId].closed) {
        currentData.sessions[sessionId].closed = true;
        currentData.metrics.exits += 1;
        currentData.metrics.active = Math.max(0, currentData.metrics.active - 1);
        writeData(currentData);
      }
      window.clearInterval(heartbeat);
    };

    window.addEventListener("pagehide", registerExit, { once: true });
  },

  addRouteRequest(item) {
    pushItem("routeRequests", item);
  },

  addSurvey(item) {
    pushItem("surveys", item);
  },

  addSuggestion(item) {
    pushItem("suggestions", item);
  },

  addSupport(item) {
    pushItem("support", item);
  }
};
