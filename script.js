function calculate(type) {
    // Get values from inputs
    let P = parseFloat(document.getElementById('initial').value) || 0;
    let A = parseFloat(document.getElementById('annual').value) || 0;
    let S = parseFloat(document.getElementById('salvage').value) || 0;
    let i = (parseFloat(document.getElementById('rate').value) || 0) / 100;
    let n = parseInt(document.getElementById('years').value) || 0;

    if (i === 0 || n <= 0) {
        alert("Please enter valid Interest Rate and Years (n > 0).");
        return;
    }

    // Mathematical Calculations
    let factor = Math.pow(1 + i, n);
    let PW = P + A * ((factor - 1) / (i * factor)) + (S / factor);
    let FW = PW * factor;
    let AW = PW * (i * factor) / (factor - 1);

    let resultValue = 0;
    if (type === 'PW') resultValue = PW;
    else if (type === 'FW') resultValue = FW;
    else if (type === 'AW') resultValue = AW;

    // Update UI Elements
    let outVal = document.getElementById('outputValue');
    let statText = document.getElementById('statusText');

    outVal.innerText = type + " = $" + resultValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});

    // Reset classes
    statText.className = "status-alert";

    // Feasibility Check & Display Message
    if (resultValue >= 0) {
        statText.innerHTML = "Positive (+ve) <br> Your project is feasible, you can go with it!";
        statText.classList.add("success");
    } else {
        statText.innerHTML = "Negative (-ve) <br> Project is not feasible, better to reject it.";
        statText.classList.add("danger");
    }

    // Update Diagram
    drawCashFlow(P, A, S, n);
}

function drawCashFlow(P, A, S, n) {
    const canvas = document.getElementById('cfCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const width = canvas.width;
    const height = canvas.height;
    const baseline = height / 2;
    const padding = 30;
    const spacing = (width - 2 * padding) / n;

    // Find max value to scale arrows dynamically
    let maxVal = Math.max(Math.abs(P), Math.abs(A), Math.abs(A + S));
    if (maxVal === 0) maxVal = 1; 
    const maxHeight = (height / 2) - 30; 

    // Draw Timeline axis
    ctx.beginPath();
    ctx.moveTo(padding - 10, baseline);
    ctx.lineTo(width - padding + 10, baseline);
    ctx.strokeStyle = '#94a3b8'; // subtle gray axis
    ctx.lineWidth = 2;
    ctx.stroke();

    function drawArrow(x, val, year) {
        if (val === 0) return;
        
        let arrowLength = (Math.abs(val) / maxVal) * maxHeight;
        if(arrowLength < 15) arrowLength = 15; // min length for visibility
        
        let isPositive = val > 0;
        let endY = isPositive ? baseline - arrowLength : baseline + arrowLength;

        // Arrow line
        ctx.beginPath();
        ctx.moveTo(x, baseline);
        ctx.lineTo(x, endY);
        ctx.strokeStyle = isPositive ? '#10b981' : '#ef4444'; // Expert Green/Red
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Arrow head
        ctx.beginPath();
        ctx.moveTo(x, endY);
        ctx.lineTo(x - 5, isPositive ? endY + 6 : endY - 6);
        ctx.lineTo(x + 5, isPositive ? endY + 6 : endY - 6);
        ctx.fillStyle = isPositive ? '#10b981' : '#ef4444';
        ctx.fill();

        // Draw year marker
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 11px Inter, Arial';
        ctx.fillText(year, x - 4, baseline + (isPositive ? 16 : -10));
    }

    // Draw arrows
    drawArrow(padding, P, 0); // Initial Cost at year 0
    for (let t = 1; t < n; t++) {
        drawArrow(padding + t * spacing, A, t); // Annual flows
    }
    drawArrow(padding + n * spacing, A + S, n); // Final year (Annual + Salvage)
}

// Draw initial state on page load
window.onload = function() {
    drawCashFlow(-50000, 15000, 5000, 5);
};