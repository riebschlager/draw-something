# Draw Something: Dynamic Sketch Animations

A high-performance HTML5 Canvas animation system and API server that visualizes vector-based drawing data from the Google "Quick, Draw!" dataset. This project renders hundreds of drawing categories with real-time, configurable animations and a modern, interactive UI.

![Dynamic Sketch Animations](https://raw.githubusercontent.com/googlecreativelab/quickdraw-dataset/master/docs/images/dataset_samples.png)
*Note: This project uses the Quick, Draw! NDJSON dataset format.*

## 🚀 Features

- **Real-time Animations**: Watch sketches come to life point-by-point, just as they were originally drawn by users.
- **3D Depth & Camera System**: Dynamic Z-axis drift animations simulate 3D space, while your mouse movements influence the camera's perspective and orientation.
- **Custom Animated Cursor**: Experience the interface with a custom cursor that represents a live, drawing-in-progress of the currently selected category.
- **Glassmorphic Prompt UI**: An elegant text input featuring autocomplete suggestions for easily discovering and filtering the massive library of 340+ drawing categories.
- **Slot Machine Randomizer**: Click the random icon to trigger a slot-machine-style animation that lands on an unexpected drawing category.
- **Interactive Control Panel**:
    - **Animation Dynamics**: Adjust speed, spawn rate, fade duration, and 3D drift settings.
    - **Visual Customization**: Control global stroke thickness and bounds for random sizing.
    - **Persistent Settings**: All UI preferences are transparently saved to local storage and restored automatically.
- **Grid Mode**: Toggle an organized layout to display multiple drawings in a clean, structured matrix.
- **High Performance**: Optimized for smooth rendering using `requestAnimationFrame` and a lightweight Python backend for rapid NDJSON data access.

## 🛠 Tech Stack

- **Frontend**: 
    - **Canvas API**: For high-performance rendering.
    - **Vanilla JavaScript**: Core animation logic and state management.
    - **CSS3**: Modern, glassmorphic UI design with vibrant palettes.
- **Backend**:
    - **Python 3**: Custom `http.server` implementation.
    - **Custom API**: Endpoints for category discovery and high-speed random drawing retrieval from multi-gigabyte NDJSON files.

## 🏁 Getting Started

### Prerequisites

- Python 3.x installed on your machine.
- A `data/` directory containing `.ndjson` files (compatible with the [Google Quick, Draw! dataset](https://github.com/googlecreativelab/quickdraw-dataset)).

### Installation & Running

1. **Clone the repository**:
   ```bash
   git clone https://github.com/riebschlager/draw-something.git
   cd draw-something
   ```

2. **Populate the data**:
   Place your `.ndjson` files into the `./data` directory.

3. **Launch the server**:
   ```bash
   python3 server.py
   ```

4. **Open the browser**:
   Navigate to `http://localhost:8000`.

## ⚙️ Configuration

Use the **Settings (⚙️)** panel to fine-tune the experience:

| Feature | Description |
| :--- | :--- |
| **Category Prompt** | Autocomplete text input to search 340+ categories, or use the Random icon for a slot-machine selection. |
| **Drawing Speed** | How quickly each individual stroke is rendered. |
| **Fade Speed** | Controls how fast drawings disappear after completion. |
| **Drawings/Sec** | The rate at which new sketches appear on screen. |
| **Min/Max Size** | The range of scale applied to each drawing for variety. |
| **Stroke Thickness** | Global setting for the line weight of all sketches. |
| **Z-Axis Drift** | Control the speed at which drawings fly forward or backward through 3D space. |
| **Grid Mode** | Forces drawings into a flat grid layout rather than a randomized 3D canvas. |

## 📊 Data Source

This project is designed to work with the **Quick, Draw! Dataset**, a collection of 50 million drawings across 345 categories, contributed by players of the game Quick, Draw!. The drawings are captured as timestamped vectors, tagged with metadata.

For more information, visit the [dataset documentation](https://github.com/googlecreativelab/quickdraw-dataset).

---

*Built with ❤️ for generative art enthusiasts.*
