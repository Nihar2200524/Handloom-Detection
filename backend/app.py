from flask import Flask, request, jsonify
from flask_cors import CORS
import time
from ml_model import FabricPredictor

app = Flask(__name__)
CORS(app)

# Initialize the predictor
predictor = FabricPredictor()

@app.route('/')
def home():
    return "Backend is running! Use /predict endpoint."

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    # Simulate processing time slightly for realism
    time.sleep(0.5)
    
    prediction = predictor.predict(file)
    
    if prediction:
        return jsonify(prediction)
    else:
        return jsonify({'error': 'Prediction failed'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
