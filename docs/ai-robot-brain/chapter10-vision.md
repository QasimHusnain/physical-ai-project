---
sidebar_position: 10
title: "Chapter 10: Computer Vision for Robotics"
---

# Chapter 10: Computer Vision for Robotics

## Learning Objectives
- [ ] Process camera images in ROS 2
- [ ] Detect objects using YOLO
- [ ] Perform semantic segmentation
- [ ] Estimate depth from images
- [ ] Build a vision-based object tracker (Mini Project)

---

## 10.1 Camera Image Processing

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import cv2

class ImageProcessor(Node):
    def __init__(self):
        super().__init__('image_processor')
        self.bridge = CvBridge()
        
        self.subscription = self.create_subscription(
            Image, '/camera/image_raw', self.image_callback, 10)
        
    def image_callback(self, msg):
        # Convert ROS Image to OpenCV
        cv_image = self.bridge.imgmsg_to_cv2(msg, 'bgr8')
        
        # Process image
        gray = cv2.cvtColor(cv_image, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        
        # Display
        cv2.imshow('Edges', edges)
        cv2.waitKey(1)

def main():
    rclpy.init()
    node = ImageProcessor()
    rclpy.spin(node)
```

---

## 10.2 Object Detection with YOLO

```python
from ultralytics import YOLO
import cv2

class ObjectDetector(Node):
    def __init__(self):
        super().__init__('object_detector')
        self.model = YOLO('yolov8n.pt')  # Load model
        self.bridge = CvBridge()
        
        self.subscription = self.create_subscription(
            Image, '/camera/image_raw', self.detect_callback, 10)
        
    def detect_callback(self, msg):
        cv_image = self.bridge.imgmsg_to_cv2(msg, 'bgr8')
        
        # Run detection
        results = self.model(cv_image)
        
        # Process results
        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls = int(box.cls[0])
                conf = float(box.conf[0])
                x1, y1, x2, y2 = box.xyxy[0]
                
                self.get_logger().info(
                    f'Detected: {self.model.names[cls]} ({conf:.2f})')
                
                # Draw box
                cv2.rectangle(cv_image, (int(x1), int(y1)), 
                            (int(x2), int(y2)), (0, 255, 0), 2)
        
        cv2.imshow('Detection', cv_image)
        cv2.waitKey(1)
```

---

## 10.3 Depth Estimation

```python
import torch
from transformers import DPTForDepthEstimation, DPTImageProcessor

class DepthEstimator(Node):
    def __init__(self):
        super().__init__('depth_estimator')
        
        # Load model
        self.processor = DPTImageProcessor.from_pretrained("Intel/dpt-large")
        self.model = DPTForDepthEstimation.from_pretrained("Intel/dpt-large")
        
    def estimate_depth(self, image):
        inputs = self.processor(images=image, return_tensors="pt")
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            predicted_depth = outputs.predicted_depth
        
        # Normalize for visualization
        depth = predicted_depth.squeeze().cpu().numpy()
        depth = (depth - depth.min()) / (depth.max() - depth.min()) * 255
        
        return depth.astype('uint8')
```

---

## 10.4 Mini Project: Object Tracker

Track detected objects across frames!

```python
class ObjectTracker(Node):
    def __init__(self):
        super().__init__('object_tracker')
        self.model = YOLO('yolov8n.pt')
        self.tracker = cv2.TrackerKCF_create()
        self.tracking = False
        self.bbox = None
        
    def track_callback(self, msg):
        cv_image = self.bridge.imgmsg_to_cv2(msg, 'bgr8')
        
        if not self.tracking:
            # Detect object
            results = self.model(cv_image)
            if len(results[0].boxes) > 0:
                box = results[0].boxes[0].xyxy[0]
                self.bbox = (int(box[0]), int(box[1]), 
                           int(box[2]-box[0]), int(box[3]-box[1]))
                self.tracker.init(cv_image, self.bbox)
                self.tracking = True
        else:
            # Update tracker
            success, self.bbox = self.tracker.update(cv_image)
            if success:
                x, y, w, h = [int(v) for v in self.bbox]
                cv2.rectangle(cv_image, (x, y), (x+w, y+h), (0, 255, 0), 2)
        
        cv2.imshow('Tracking', cv_image)
        cv2.waitKey(1)
```

---

## Summary

✅ **Image processing**: OpenCV in ROS 2
✅ **Object detection**: YOLO for real-time detection
✅ **Depth estimation**: Monocular depth from images
✅ **Object tracking**: Follow objects across frames

---

## Next: Chapter 11 - SLAM & Navigation
