import cv2
import numpy as np
from PIL import Image

def preprocess_image(image_path):
    img = cv2.imread(image_path)
    if img is None:
        img = np.array(Image.open(image_path).convert('RGB'))
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    gray      = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    denoised  = cv2.fastNlMeansDenoising(gray, h=10)
    _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    kernel    = np.ones((1, 1), np.uint8)
    return cv2.dilate(thresh, kernel, iterations=1)

def pil_preprocess(image_path):
    return Image.fromarray(preprocess_image(image_path))
