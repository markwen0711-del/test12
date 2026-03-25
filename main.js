document.addEventListener("DOMContentLoaded", () => {
    // Canvas Setup
    const canvas = document.getElementById("paint-canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    
    // Tools & State
    let isDrawing = false;
    let currentColor = "#000000";
    let brushSize = 5;
    let currentMode = "brush"; // "brush" or "eraser"
    
    // UI Elements
    const colorPicker = document.getElementById("color-picker");
    const hexValue = document.getElementById("hex-value");
    const colorSwatches = document.querySelectorAll(".color-swatch");
    
    const btnBrush = document.getElementById("btn-brush");
    const btnEraser = document.getElementById("btn-eraser");
    
    const sizeSlider = document.getElementById("size-slider");
    const sizeValue = document.getElementById("size-value");
    
    const btnClear = document.getElementById("btn-clear");
    const btnSave = document.getElementById("btn-save");
    
    // Initialize Canvas Size to fill most of the container
    const initCanvas = () => {
        const container = canvas.parentElement;
        canvas.width = Math.max(container.clientWidth - 48, 800); // minimum 800 width
        canvas.height = Math.max(container.clientHeight - 48, 600); // minimum 600 height
        
        // Fill canvas with white initially
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height); 
        
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
    };
    
    // Resize observer to handle window resizing
    window.addEventListener("resize", () => {
        // Only resize if current canvas is smaller than container
        const container = canvas.parentElement;
        if(canvas.width < container.clientWidth - 48 || canvas.height < container.clientHeight - 48) {
            // NOTE: Resizing clears the canvas. For a production app, we would save the state and restore it.
            // initCanvas();
        }
    });

    initCanvas();
    
    let lastX = 0;
    let lastY = 0;
    
    // Drawing Logic
    const startDrawing = (e) => {
        isDrawing = true;
        const { x, y } = getMousePos(e);
        lastX = x;
        lastY = y;
        
        // Allows drawing a single dot on click
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(lastX, lastY);
        setStyle();
        ctx.stroke();
    };
    
    const setStyle = () => {
        if (currentMode === "eraser") {
            ctx.strokeStyle = "#ffffff"; // White to erase
        } else {
            ctx.strokeStyle = currentColor;
        }
        ctx.lineWidth = brushSize;
    };

    const draw = (e) => {
        if (!isDrawing) return;
        const { x, y } = getMousePos(e);
        
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        setStyle();
        ctx.stroke();
        
        lastX = x;
        lastY = y;
    };
    
    const stopDrawing = () => {
        isDrawing = false;
        ctx.beginPath();
    };
    
    // Get correct mouse/touch position
    const getMousePos = (e) => {
        const rect = canvas.getBoundingClientRect();
        // Handle touch events or mouse events
        let clientX = e.clientX;
        let clientY = e.clientY;
        
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }
        
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };
    
    // Event Listeners for Canvas
    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stopDrawing);
    canvas.addEventListener("mouseout", stopDrawing);
    
    // Touch support (mobile/tablets)
    canvas.addEventListener("touchstart", (e) => { e.preventDefault(); startDrawing(e); }, { passive: false });
    canvas.addEventListener("touchmove", (e) => { e.preventDefault(); draw(e); }, { passive: false });
    canvas.addEventListener("touchend", stopDrawing);
    
    // Tool selection
    btnBrush.addEventListener("click", () => {
        currentMode = "brush";
        btnBrush.classList.add("active");
        btnEraser.classList.remove("active");
        canvas.style.cursor = "crosshair";
    });
    
    btnEraser.addEventListener("click", () => {
        currentMode = "eraser";
        btnEraser.classList.add("active");
        btnBrush.classList.remove("active");
        canvas.style.cursor = "cell";
    });
    
    // Color updating
    const selectColor = (color) => {
        currentColor = color;
        colorPicker.value = color;
        hexValue.textContent = color;
        
        if (currentMode === "eraser") {
            // Auto switch to brush if color picked
            currentMode = "brush";
            btnBrush.classList.add("active");
            btnEraser.classList.remove("active");
            canvas.style.cursor = "crosshair";
        }
        
        // Update active class on swatches
        colorSwatches.forEach(swatch => {
            if(swatch.dataset.color.toLowerCase() === color.toLowerCase()) {
                swatch.classList.add("active");
            } else {
                swatch.classList.remove("active");
            }
        });
    };
    
    colorPicker.addEventListener("input", (e) => {
        selectColor(e.target.value);
    });
    
    colorSwatches.forEach(swatch => {
        swatch.addEventListener("click", (e) => {
            selectColor(e.target.dataset.color);
        });
    });
    
    // Size updating
    sizeSlider.addEventListener("input", (e) => {
        brushSize = e.target.value;
        sizeValue.textContent = `${brushSize}px`;
    });
    
    // Actions
    btnClear.addEventListener("click", () => {
        // Ensure no active paths are lingering
        ctx.beginPath();
        // Clear the entire canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Refill with white background
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    });
    
    btnSave.addEventListener("click", () => {
        // Create temporary link element to trigger download
        const link = document.createElement("a");
        link.download = `paint-${new Date().getTime()}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
    
    // Initialize default active swatch
    selectColor("#000000");
});
