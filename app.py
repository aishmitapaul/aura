from flask import Flask, render_template, request, jsonify
from transformers import BlipProcessor, BlipForConditionalGeneration
from PIL import Image
import torch
import os

app = Flask(__name__)
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

print("\u23f3 Loading BLIP model...")
processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
model.eval()
print("✅ Model loaded.")

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/caption", methods=["POST"])
def caption_image():
    try:
        if "image" not in request.files:
            return jsonify({"error": "No image uploaded"}), 400

        image = request.files["image"]
        path = os.path.join(UPLOAD_FOLDER, image.filename)
        image.save(path)

        raw_image = Image.open(path).convert("RGB")
        inputs = processor(raw_image, return_tensors="pt")
        inputs = {k: v.to(dtype=torch.float32) for k, v in inputs.items()}

        with torch.no_grad():
            output = model.generate(**inputs)

        caption = processor.decode(output[0], skip_special_tokens=True)
        print(f"📝 Caption: {caption}")

        return jsonify({"caption": caption})

    except Exception as e:
        print("❌ Error generating caption:", e)
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)


