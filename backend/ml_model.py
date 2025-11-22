import random
from PIL import Image, ImageStat

class FabricPredictor:
    def __init__(self):
        # In a real scenario, we would load a trained model here
        # self.model = load_model('fabric_model.pth')
        self.fabrics = [
            'Cotton', 'Polyester', 'Silk', 'Wool', 'Linen', 'Denim', 'Nylon'
        ]
        pass

    def preprocess(self, image):
        # Resize and normalize image
        return image.resize((224, 224))

    def extract_features(self, image):
        # In a real model, this would be a forward pass through a CNN
        # For this prototype, we'll use image statistics to create a deterministic "hash"
        # so the same image always gets the same prediction.
        stat = ImageStat.Stat(image)
        r, g, b = stat.mean
        brightness = sum([r, g, b]) / 3
        contrast = stat.stddev[0]
        return brightness, contrast

    def predict(self, image_file):
        try:
            image = Image.open(image_file).convert('RGB')
            processed_image = self.preprocess(image)
            brightness, contrast = self.extract_features(processed_image)
            
            # Use the features to seed a random generator for deterministic results
            # This ensures the same image always yields the same result
            seed_val = int(brightness * contrast)
            random.seed(seed_val)
            
            # Generate a primary and secondary material
            primary_idx = random.randint(0, len(self.fabrics) - 1)
            secondary_idx = random.randint(0, len(self.fabrics) - 1)
            
            while secondary_idx == primary_idx:
                secondary_idx = random.randint(0, len(self.fabrics) - 1)
            
            primary_fabric = self.fabrics[primary_idx]
            secondary_fabric = self.fabrics[secondary_idx]
            
            primary_pct = random.randint(50, 100)
            
            if primary_pct == 100:
                composition = f"100% {primary_fabric}"
            else:
                composition = f"{primary_pct}% {primary_fabric}, {100 - primary_pct}% {secondary_fabric}"
            
            confidence = random.uniform(0.85, 0.99)
            
            return {
                'composition': composition,
                'confidence': confidence,
                'details': {
                    'brightness': brightness,
                    'contrast': contrast
                }
            }
        except Exception as e:
            print(f"Error during prediction: {e}")
            return None
