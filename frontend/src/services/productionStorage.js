const DATABASE_NAME = "eggCellOffline";
const STORE_NAME = "productionCaptures";
const DATABASE_VERSION = 1;

function openDatabase() {
  return new Promise(function (resolve, reject) {
    if (typeof window.indexedDB === "undefined") {
      reject(new Error("Este navegador no tiene IndexedDB disponible."));
      return;
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = function () {
      const database = request.result;

      if (database.objectStoreNames.contains(STORE_NAME) === false) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    };

    request.onsuccess = function () {
      resolve(request.result);
    };

    request.onerror = function () {
      reject(new Error("No se pudo abrir el almacenamiento local."));
    };
  });
}

export function getProductionCaptures() {
  return openDatabase().then(function (database) {
    return new Promise(function (resolve, reject) {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();
      let captures = [];

      request.onsuccess = function () {
        captures = request.result.reverse();
      };

      transaction.oncomplete = function () {
        database.close();
        resolve(captures);
      };

      transaction.onerror = function () {
        database.close();
        reject(new Error("No se pudieron consultar las capturas guardadas."));
      };
    });
  });
}

export function saveProductionCapture(capture) {
  return openDatabase().then(function (database) {
    return new Promise(function (resolve, reject) {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const request = transaction.objectStore(STORE_NAME).add(capture);
      let captureId = null;

      request.onsuccess = function () {
        captureId = request.result;
      };

      transaction.oncomplete = function () {
        database.close();
        resolve({ ...capture, id: captureId });
      };

      transaction.onerror = function () {
        database.close();
        reject(new Error("No se pudo guardar la captura en este dispositivo."));
      };
    });
  });
}
