const uploadForm = document.getElementById("uploadForm");
const videoPlayer = document.getElementById("videoPlayer");
const videoContainer = document.getElementById("videoContainer");
const gallery = document.getElementById("gallery");
const sortBy = document.getElementById("sortBy");
const searchInput = document.getElementById("searchInput");
const filterFormat = document.getElementById("filterFormat");
searchInput.addEventListener("input", renderGallery);
filterFormat.addEventListener("change", renderGallery);


let videos = [];

let db;
const request = indexedDB.open("FilmGallery", 1);

request.onupgradeneeded = function (event) {
  db = event.target.result;
  const store = db.createObjectStore("videos", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = function (event) {
  db = event.target.result;
  loadVideosFromDB();
};

request.onerror = function () {
  console.error("Erreur d'ouverture IndexedDB");
};


const reader = new FileReader();
reader.onload = function () {
  const videoData = {
    title,
    format,
    url: reader.result // base64
  };

  const tx = db.transaction("videos", "readwrite");
  tx.objectStore("videos").add(videoData);
  tx.oncomplete = loadVideosFromDB;
};
reader.readAsDataURL(file);


sortBy.addEventListener("change", renderGallery);

function renderGallery() {
  gallery.innerHTML = "";

  let filteredVideos = [...videos];

  // Filtrage par mot-clé
  const keyword = searchInput.value.toLowerCase();
  if (keyword) {
    filteredVideos = filteredVideos.filter(video =>
      video.title.toLowerCase().includes(keyword)
    );
  }

  // Filtrage par format
  const formatFilter = filterFormat.value;
  if (formatFilter !== "all") {
    filteredVideos = filteredVideos.filter(video => video.format === formatFilter);
  }

  // Tri
  if (sortBy.value === "title") {
    filteredVideos.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy.value === "format") {
    filteredVideos.sort((a, b) => a.format.localeCompare(b.format));
  }

  // Affichage
  filteredVideos.forEach(video => {
    const item = document.createElement("div");
    item.className = "gallery-item";

    const vid = document.createElement("video");
    vid.src = video.url;
    vid.controls = true;

    const info = document.createElement("p");
    info.textContent = `${video.title} (${video.format})`;

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️ Modifier";
    editBtn.onclick = () => editTitle(video.id);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑️ Supprimer";
    deleteBtn.onclick = () => deleteVideo(video.id);

    item.appendChild(vid);
    item.appendChild(info);
    item.appendChild(editBtn);
    item.appendChild(deleteBtn);
    gallery.appendChild(item);
  });
}
}

  sortedVideos.forEach(video => {
    const item = document.createElement("div");
    item.className = "gallery-item";

    const vid = document.createElement("video");
    vid.src = video.url;
    vid.controls = true;

    const info = document.createElement("p");
    info.textContent = `${video.title} (${video.format})`;

    item.appendChild(vid);
    item.appendChild(info);
    gallery.appendChild(item);
  });
}
function loadVideosFromDB() {
  const tx = db.transaction("videos", "readonly");
  const store = tx.objectStore("videos");
  const request = store.getAll();

  request.onsuccess = function () {
    videos = request.result;
    renderGallery();
  };
}
function deleteVideo(id) {
  const tx = db.transaction("videos", "readwrite");
  tx.objectStore("videos").delete(id);
  tx.oncomplete = loadVideosFromDB;
}

function editTitle(id) {
  const newTitle = prompt("Nouveau titre du film :");
  if (!newTitle) return;

  const tx = db.transaction("videos", "readwrite");
  const store = tx.objectStore("videos");
  const getReq = store.get(id);

  getReq.onsuccess = function () {
    const video = getReq.result;
    video.title = newTitle;
    store.put(video);
    tx.oncomplete = loadVideosFromDB;
  };
}
uploadForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const fileInput = document.getElementById("videoFile");
  const format = document.getElementById("format").value;
  const file = fileInput.files[0];

  if (file) {
    const title = file.name;
    const reader = new FileReader();

    reader.onload = function () {
      const videoURL = reader.result; // base64

      // Lecture immédiate
      videoPlayer.src = videoURL;
      videoContainer.style.aspectRatio = format === "landscape" ? "16 / 9" : "9 / 16";
      videoPlayer.load();
      videoPlayer.play();

      // Sauvegarde dans IndexedDB
      const videoData = {
        title,
        format,
        url: videoURL
      };

      const tx = db.transaction("videos", "readwrite");
      tx.objectStore("videos").add(videoData);
      tx.oncomplete = loadVideosFromDB;
    };

    reader.readAsDataURL(file);
  }
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
    .then(() => console.log("✅ Service Worker enregistré"))
    .catch(error => console.error("❌ Service Worker erreur :", error));
}
