function uploadAndDescribe() {
  const fileInput = document.getElementById("imageInput");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please upload an image.");
    return;
  }

  const formData = new FormData();
  formData.append("image", file);

  // Display loading message
  const descriptionElement = document.getElementById("description");
  descriptionElement.textContent = "⏳ Generating caption...";

  fetch("/caption", {
    method: "POST",
    body: formData,
  })
    .then(res => {
      console.log("📩 Response received:", res);
      if (!res.ok) throw new Error("Server error: " + res.status);
      return res.json();
    })
    .then(data => {
      console.log("📝 Caption data:", data);
      const description = data.caption || "No caption generated.";
      descriptionElement.textContent = description;
      speakDescription(description);
    })
    .catch(err => {
      descriptionElement.textContent = "❌ Error generating caption.";
      console.error("❌ Fetch error:", err);
    });
}

function speakDescription(text = null) {
  const content = text || document.getElementById("description").textContent;
  if (!content) return;

  const utterance = new SpeechSynthesisUtterance(content);
  utterance.lang = "en-US";
  utterance.rate = 1;
  utterance.pitch = 1;
  speechSynthesis.cancel(); // stop any previous utterance
  speechSynthesis.speak(utterance);
}

document.getElementById("imageInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    const preview = document.getElementById("preview");
    preview.src = event.target.result;
    preview.style.display = "block";
  };
  reader.readAsDataURL(file);
});

